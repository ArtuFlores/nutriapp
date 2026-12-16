import { describe, it, expect } from 'vitest';
import { bmi, bmiCategory, bmr, targets, projection } from '../src/domain/nutrition.js';
import { validateField } from '../src/domain/validation.js';
import { generatePlan, allowedRecipes, describeRecipe, shoppingList, weekCost, MEAL_TYPES } from '../src/domain/planner.js';
import { catalog, ALLERGENS } from '../src/data/catalog.js';

const profile = {
  name: 'Ana', age: 25, sex: 'mujer', weight: 68, height: 162, activity: 'moderado',
  goal: 'perder', medical: false, vegetarian: false, allergies: [], weeklyBudget: 1500,
};

describe('cálculos', () => {
  it('CP-01 calcula IMC y categoría', () => {
    expect(bmi(70, 175)).toBe(22.9);
    expect(bmiCategory(18.4)).toBe('Bajo peso');
    expect(bmiCategory(25)).toBe('Sobrepeso');
  });

  it('CP-02 usa Mifflin-St Jeor', () => {
    expect(bmr({ sex: 'hombre', weight: 70, height: 175, age: 25 })).toBe(1674);
    expect(bmr({ sex: 'mujer', weight: 70, height: 175, age: 25 })).toBe(1508);
  });

  it('CP-03 aplica déficit de 500 kcal al perder peso', () => {
    const t = targets(profile);
    expect(t.maintenance - t.kcal).toBe(500);
  });

  it('CP-04 nunca baja del mínimo de calorías', () => {
    const t = targets({ ...profile, weight: 45, height: 150, age: 70, activity: 'sedentario' });
    expect(t.kcal).toBeGreaterThanOrEqual(1200);
  });

  it('CP-05 no aplica déficit con condición médica ni con bajo peso', () => {
    for (const change of [{ medical: true }, { weight: 45, height: 170 }]) {
      const t = targets({ ...profile, ...change });
      expect(t.kcal).toBeGreaterThanOrEqual(t.maintenance);
      expect(t.warnings.length).toBeGreaterThan(0);
    }
  });

  it('CP-06 la proyección baja con déficit', () => {
    const weeks = projection(68, 2100, 1600);
    expect(weeks).toHaveLength(12);
    expect(weeks[11].weight).toBeLessThan(68);
  });
});

describe('validación', () => {
  it('CP-07 rechaza datos vacíos, absurdos o de menores', () => {
    expect(validateField('age', '17')).toBeTruthy();
    expect(validateField('weight', '')).toBeTruthy();
    expect(validateField('weight', 'abc')).toBeTruthy();
    expect(validateField('height', '900')).toBeTruthy();
    expect(validateField('name', ' ')).toBeTruthy();
    expect(validateField('age', '25')).toBeNull();
  });
});

describe('plan semanal', () => {
  it('CP-08 genera 7 días con los 4 tiempos de comida', () => {
    const plan = generatePlan(profile, catalog);
    expect(plan.days).toHaveLength(7);
    plan.days.forEach((d) => expect(d.meals.map((m) => m.type)).toEqual(MEAL_TYPES));
  });

  it.each(Object.keys(ALLERGENS))('CP-09 excluye el alérgeno %s', (allergen) => {
    const plan = generatePlan({ ...profile, allergies: [allergen] }, catalog);
    const byId = Object.fromEntries(catalog.ingredients.map((i) => [i.id, i]));
    for (const meal of plan.days.flatMap((d) => d.meals)) {
      const recipe = catalog.recipes.find((r) => r.id === meal.recipeId);
      expect(describeRecipe(recipe, byId).allergens).not.toContain(allergen);
    }
  });

  it('CP-10 el menú vegetariano no incluye carne, pescado ni mariscos', () => {
    const animal = new Set(['pollo', 'res', 'atun', 'pescado', 'camaron']);
    const check = (cat) => {
      const allowed = allowedRecipes(cat, { ...profile, vegetarian: true });
      expect(allowed.length).toBeGreaterThan(0);
      expect(allowed.some((r) => r.ingredients.some((i) => animal.has(i.id)))).toBe(false);
    };
    check(catalog);
    // Catálogo ya cargado en Firestore antes de marcar pescado y mariscos como "meat".
    const fish = new Set(['atun', 'pescado', 'camaron']);
    check({ ...catalog, ingredients: catalog.ingredients.map((i) => (fish.has(i.id) ? { ...i, meat: false } : i)) });
  });

  it('CP-11 con todas las alergias genera plan o explica por qué no', () => {
    const run = () => generatePlan({ ...profile, vegetarian: true, allergies: Object.keys(ALLERGENS) }, catalog);
    try {
      expect(run().days).toHaveLength(7);
    } catch (e) {
      expect(e.message).toMatch(/No hay recetas/);
    }
  });

  it('CP-12 respeta el presupuesto o advierte', () => {
    const low = generatePlan({ ...profile, weeklyBudget: 200 }, catalog);
    expect(low.warnings.join(' ')).toMatch(/presupuesto/);
    const ok = generatePlan(profile, catalog);
    expect(weekCost(ok.days)).toBeLessThanOrEqual(1500);
  });

  it('CP-13 la lista de compras coincide con el costo del plan', () => {
    const plan = generatePlan(profile, catalog);
    const total = shoppingList(plan, catalog).reduce((s, i) => s + i.cost, 0);
    expect(Math.abs(total - weekCost(plan.days))).toBeLessThan(5);
  });

  it('CP-14 rechaza un perfil inválido', () => {
    expect(() => generatePlan({ ...profile, age: 12 }, catalog)).toThrow();
  });
});
