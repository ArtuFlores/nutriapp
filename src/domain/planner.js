// Generación del menú semanal y análisis de costos.
import { targets } from './nutrition.js';
import { validateProfile } from './validation.js';

export const MEAL_TYPES = ['desayuno', 'comida', 'cena', 'colacion'];
export const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

// Límites para que las porciones sigan siendo razonables.
const MIN_SCALE = 0.6;
const MAX_SCALE = 2.2;

const round = (n) => Math.round(n * 10) / 10;

/** Calcula calorías, macros, costo y alérgenos de una receta a partir de sus ingredientes. */
export function describeRecipe(recipe, ingredientsById) {
  const total = { kcal: 0, protein: 0, carbs: 0, fat: 0, cost: 0 };
  const allergens = new Set();
  let vegetarian = true;

  for (const { id, grams } of recipe.ingredients) {
    const ing = ingredientsById[id];
    if (!ing) throw new Error(`Ingrediente desconocido: ${id}`);
    for (const key of Object.keys(total)) total[key] += (ing[key] * grams) / 100;
    ing.allergens.forEach((a) => allergens.add(a));
    // Vegetariano: sin carne, pescado ni mariscos. Pescado y mariscos se detectan
    // por su alérgeno, así también funciona con catálogos ya cargados en Firestore.
    if (ing.meat || ing.allergens.some((a) => a === 'pescado' || a === 'mariscos')) vegetarian = false;
  }
  return { ...recipe, ...total, allergens: [...allergens], vegetarian };
}

export function allowedRecipes(catalog, profile) {
  const byId = Object.fromEntries(catalog.ingredients.map((i) => [i.id, i]));
  return catalog.recipes
    .map((r) => describeRecipe(r, byId))
    .filter((r) => !r.allergens.some((a) => profile.allergies.includes(a)))
    .filter((r) => !profile.vegetarian || r.vegetarian);
}

function buildDays(pools, kcalTarget) {
  return DAYS.map((day, index) => {
    const base = MEAL_TYPES.map((type) => pools[type][index % pools[type].length]);
    const baseKcal = base.reduce((sum, r) => sum + r.kcal, 0);
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, kcalTarget / baseKcal));
    const meals = base.map((r) => ({
      recipeId: r.id,
      type: r.type,
      name: r.name,
      scale: Math.round(scale * 100) / 100,
      kcal: Math.round(r.kcal * scale),
      protein: round(r.protein * scale),
      carbs: round(r.carbs * scale),
      fat: round(r.fat * scale),
      cost: round(r.cost * scale),
    }));
    return { day, meals };
  });
}

export const weekCost = (days) =>
  round(days.reduce((s, d) => s + d.meals.reduce((t, m) => t + m.cost, 0), 0));

/**
 * Crea un plan de 7 días. Si excede el presupuesto, quita una por una las
 * recetas más caras (dejando al menos 2 por tiempo de comida).
 */
export function generatePlan(profile, catalog) {
  const errors = validateProfile(profile);
  if (errors.length) throw new Error(errors.join(' '));

  const allowed = allowedRecipes(catalog, profile);
  const pools = {};
  for (const type of MEAL_TYPES) {
    pools[type] = allowed.filter((r) => r.type === type);
    if (!pools[type].length) {
      throw new Error(`No hay recetas de ${type} compatibles con tus restricciones.`);
    }
  }

  const goal = targets(profile);
  let days = buildDays(pools, goal.kcal);

  while (weekCost(days) > profile.weeklyBudget) {
    const priciest = MEAL_TYPES.filter((t) => pools[t].length > 2)
      .flatMap((t) => pools[t])
      .sort((a, b) => b.cost - a.cost)[0];
    if (!priciest) break;
    pools[priciest.type] = pools[priciest.type].filter((r) => r.id !== priciest.id);
    days = buildDays(pools, goal.kcal);
  }

  const warnings = [...goal.warnings];
  if (weekCost(days) > profile.weeklyBudget) {
    warnings.push('El plan más económico disponible supera tu presupuesto semanal.');
  }
  const offTarget = days.some((d) => {
    const kcal = d.meals.reduce((s, m) => s + m.kcal, 0);
    return Math.abs(kcal - goal.kcal) > goal.kcal * 0.05;
  });
  if (offTarget) warnings.push('Algunos días se alejan más de 5 % del objetivo de calorías.');

  return { profile, targets: goal, days, warnings };
}

/** Lista de compras semanal: gramos y costo estimado por ingrediente. */
export function shoppingList(plan, catalog) {
  const recipes = Object.fromEntries(catalog.recipes.map((r) => [r.id, r]));
  const ingredients = Object.fromEntries(catalog.ingredients.map((i) => [i.id, i]));
  const grams = {};

  for (const { meals } of plan.days) {
    for (const meal of meals) {
      for (const item of recipes[meal.recipeId]?.ingredients ?? []) {
        grams[item.id] = (grams[item.id] ?? 0) + item.grams * meal.scale;
      }
    }
  }
  return Object.entries(grams)
    .map(([id, g]) => ({
      id,
      name: ingredients[id].name,
      grams: Math.round(g),
      cost: round((ingredients[id].cost * g) / 100),
    }))
    .sort((a, b) => b.cost - a.cost);
}
