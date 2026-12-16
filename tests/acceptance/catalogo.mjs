// Exporta el catálogo en JSON para que aceptacion.py sepa qué ingredientes están prohibidos por cada alergia.
import { ingredients, ALLERGENS } from '../../src/data/catalog.js';
console.log(JSON.stringify({ ALLERGENS, ing: ingredients.map((i) => ({ name: i.name, allergens: i.allergens, meat: i.meat })) }));
