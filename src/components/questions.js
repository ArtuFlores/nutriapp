import { ACTIVITY, GOALS } from '../domain/nutrition.js';
import { ALLERGENS } from '../data/catalog.js';

const fromObject = (obj) => Object.entries(obj).map(([value, o]) => ({ value, label: o.label ?? o }));
const YES_NO = [{ value: true, label: 'Sí' }, { value: false, label: 'No' }];

// El guion de NutrIA. Para agregar una pregunta basta con añadirla aquí.
export const QUESTIONS = [
  { field: 'name', text: '¡Hola! Soy NutrIA. ¿Cómo te llamas?' },
  { field: 'age', text: '¿Cuántos años tienes?', numeric: true },
  { field: 'sex', text: '¿Sexo biológico? Se usa para el cálculo de energía.', options: [{ value: 'mujer', label: 'Mujer' }, { value: 'hombre', label: 'Hombre' }] },
  { field: 'weight', text: '¿Cuánto pesas en kilogramos?', numeric: true },
  { field: 'height', text: '¿Cuánto mides en centímetros?', numeric: true },
  { field: 'activity', text: '¿Qué tanta actividad física haces?', options: fromObject(ACTIVITY) },
  { field: 'goal', text: '¿Cuál es tu objetivo?', options: fromObject(GOALS) },
  { field: 'medical', text: '¿Tienes alguna condición médica, embarazo o lactancia?', options: YES_NO },
  { field: 'vegetarian', text: '¿Quieres un menú vegetariano?', options: YES_NO },
  { field: 'allergies', text: '¿Tienes alguna alergia? Marca las que apliquen.', multi: fromObject(ALLERGENS) },
  { field: 'weeklyBudget', text: '¿Cuál es tu presupuesto semanal para comida, en pesos?', numeric: true },
];
