import { ACTIVITY, GOALS } from './nutrition.js';

export const LIMITS = {
  age: [18, 80],
  weight: [35, 250],
  height: [130, 220],
  weeklyBudget: [200, 20000],
};

const NAMES = { age: 'La edad', weight: 'El peso', height: 'La estatura', weeklyBudget: 'El presupuesto' };

/** Devuelve un mensaje de error, o null si el dato es válido. */
export function validateField(field, value) {
  if (field === 'name') {
    const name = String(value).trim();
    return name.length >= 2 && name.length <= 40 ? null : 'Escribe un nombre de 2 a 40 caracteres.';
  }
  if (field in LIMITS) {
    const [min, max] = LIMITS[field];
    const n = Number(value);
    if (String(value).trim() === '' || !Number.isFinite(n)) return 'Escribe solo números.';
    return n >= min && n <= max ? null : `${NAMES[field]} debe estar entre ${min} y ${max}.`;
  }
  if (field === 'sex') return ['hombre', 'mujer'].includes(value) ? null : 'Elige una opción.';
  if (field === 'activity') return value in ACTIVITY ? null : 'Elige una opción.';
  if (field === 'goal') return value in GOALS ? null : 'Elige una opción.';
  return null;
}

export function validateProfile(profile) {
  return ['name', 'age', 'sex', 'weight', 'height', 'activity', 'goal', 'weeklyBudget']
    .map((field) => validateField(field, profile[field]))
    .filter(Boolean);
}
