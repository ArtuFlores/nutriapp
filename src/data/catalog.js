// Catálogo inicial. Valores por cada 100 g, APROXIMADOS y de ejemplo:
// kcal, proteína, carbohidratos, grasa y costo en MXN.
// Deben verificarse contra una fuente oficial antes de cualquier uso real.

const ing = (id, name, kcal, protein, carbs, fat, cost, allergens = [], meat = false) =>
  ({ id, name, kcal, protein, carbs, fat, cost, allergens, meat });

export const ALLERGENS = {
  lacteos: 'Lácteos',
  gluten: 'Gluten',
  huevo: 'Huevo',
  pescado: 'Pescado',
  mariscos: 'Mariscos',
  nueces: 'Nueces',
  cacahuate: 'Cacahuate',
};

export const ingredients = [
  ing('tortilla', 'Tortilla de maíz', 218, 5.7, 45, 2.9, 2.5),
  ing('arroz', 'Arroz cocido', 130, 2.7, 28, 0.3, 2),
  ing('frijol', 'Frijol cocido', 132, 8.9, 24, 0.5, 3),
  ing('lenteja', 'Lenteja cocida', 116, 9, 20, 0.4, 3),
  ing('avena', 'Avena (sin gluten certificada)', 389, 16.9, 66, 6.9, 6),
  ing('pan', 'Pan integral', 247, 13, 41, 3.4, 9, ['gluten']),
  ing('papa', 'Papa cocida', 87, 1.9, 20, 0.1, 3),
  ing('camote', 'Camote cocido', 90, 2, 21, 0.1, 4),
  ing('pollo', 'Pechuga de pollo', 165, 31, 0, 3.6, 14, [], true),
  ing('res', 'Carne de res magra', 187, 27, 0, 8, 22, [], true),
  ing('atun', 'Atún en agua', 116, 26, 0, 1, 18, ['pescado'], true),
  ing('pescado', 'Filete de pescado', 128, 26, 0, 2.7, 17, ['pescado'], true),
  ing('camaron', 'Camarón', 99, 24, 0.2, 0.3, 28, ['mariscos'], true),
  ing('huevo', 'Huevo', 143, 13, 0.7, 9.5, 6, ['huevo']),
  ing('tofu', 'Tofu', 144, 17, 3, 9, 14),
  ing('garbanzo', 'Garbanzo cocido', 164, 8.9, 27, 2.6, 5),
  ing('queso', 'Queso panela', 250, 18, 3, 18, 16, ['lacteos']),
  ing('yogur', 'Yogur griego natural', 97, 9, 4, 5, 12, ['lacteos']),
  ing('leche', 'Leche semidescremada', 46, 3.4, 4.8, 1.6, 2.8, ['lacteos']),
  ing('nopal', 'Nopal', 16, 1.3, 3.3, 0.1, 4),
  ing('verdura', 'Verduras mixtas', 35, 2, 7, 0.3, 4),
  ing('jitomate', 'Jitomate', 18, 0.9, 3.9, 0.2, 3),
  ing('aguacate', 'Aguacate', 160, 2, 8.5, 15, 9),
  ing('platano', 'Plátano', 89, 1.1, 23, 0.3, 2.5),
  ing('manzana', 'Manzana', 52, 0.3, 14, 0.2, 5),
  ing('papaya', 'Papaya', 43, 0.5, 11, 0.3, 3),
  ing('nuez', 'Nuez', 654, 15, 14, 65, 35, ['nueces']),
  ing('cacahuate', 'Cacahuate natural', 567, 26, 16, 49, 12, ['cacahuate']),
  ing('aceite', 'Aceite de oliva', 884, 0, 0, 100, 18),
];

const recipe = (id, type, name, parts) => ({
  id,
  type,
  name,
  ingredients: Object.entries(parts).map(([ingredient, grams]) => ({ id: ingredient, grams })),
});

export const recipes = [
  recipe('d1', 'desayuno', 'Huevo a la mexicana con tortillas', { huevo: 100, jitomate: 80, tortilla: 90, aceite: 5 }),
  recipe('d2', 'desayuno', 'Avena con plátano', { avena: 60, platano: 120, leche: 200 }),
  recipe('d3', 'desayuno', 'Molletes integrales', { pan: 80, frijol: 100, queso: 40, jitomate: 60 }),
  recipe('d4', 'desayuno', 'Tacos de frijol con nopales', { tortilla: 90, frijol: 150, nopal: 100, aguacate: 40 }),
  recipe('d5', 'desayuno', 'Avena de agua con manzana y cacahuate', { avena: 70, manzana: 130, cacahuate: 20 }),
  recipe('d6', 'desayuno', 'Tofu a la mexicana', { tofu: 150, jitomate: 80, tortilla: 90, aceite: 5 }),

  recipe('c1', 'comida', 'Pollo con arroz y verduras', { pollo: 150, arroz: 180, verdura: 150, aceite: 8 }),
  recipe('c2', 'comida', 'Bistec con papa y ensalada', { res: 140, papa: 250, verdura: 150, aceite: 8 }),
  recipe('c3', 'comida', 'Lentejas guisadas con arroz', { lenteja: 250, arroz: 120, verdura: 120, aceite: 10 }),
  recipe('c4', 'comida', 'Pescado a la plancha con arroz', { pescado: 160, arroz: 180, verdura: 150, aceite: 10 }),
  recipe('c5', 'comida', 'Camarones a la mexicana', { camaron: 150, arroz: 180, jitomate: 100, aguacate: 50 }),
  recipe('c6', 'comida', 'Garbanzos con verduras y camote', { garbanzo: 220, camote: 180, verdura: 150, aceite: 10 }),

  recipe('n1', 'cena', 'Tostadas de atún', { atun: 100, tortilla: 75, jitomate: 80, aguacate: 50 }),
  recipe('n2', 'cena', 'Tacos de pollo con aguacate', { pollo: 100, tortilla: 90, aguacate: 40, jitomate: 60 }),
  recipe('n3', 'cena', 'Quesadillas con nopales', { tortilla: 90, queso: 70, nopal: 120 }),
  recipe('n4', 'cena', 'Ensalada de garbanzo', { garbanzo: 180, verdura: 120, jitomate: 80, aceite: 10 }),
  recipe('n5', 'cena', 'Papa rellena de frijol', { papa: 250, frijol: 150, aguacate: 40 }),
  recipe('n6', 'cena', 'Sopa de lentejas con verduras', { lenteja: 200, verdura: 150, tortilla: 45, aceite: 7 }),

  recipe('s1', 'colacion', 'Yogur con nuez', { yogur: 170, nuez: 15 }),
  recipe('s2', 'colacion', 'Manzana con cacahuate', { manzana: 150, cacahuate: 25 }),
  recipe('s3', 'colacion', 'Papaya con yogur', { papaya: 200, yogur: 120 }),
  recipe('s4', 'colacion', 'Plátano', { platano: 150 }),
  recipe('s5', 'colacion', 'Verduras frescas con aguacate', { verdura: 200, aguacate: 60 }),
];

export const catalog = { ingredients, recipes };
