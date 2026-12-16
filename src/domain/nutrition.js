// Cálculos nutricionales puros (sin React ni Firebase) para poder probarlos.

export const ACTIVITY = {
  sedentario: { label: 'Sedentario', factor: 1.2 },
  ligero: { label: 'Ligero (1-3 días/semana)', factor: 1.375 },
  moderado: { label: 'Moderado (3-5 días/semana)', factor: 1.55 },
  activo: { label: 'Activo (6-7 días/semana)', factor: 1.725 },
};

export const GOALS = {
  perder: { label: 'Perder peso', delta: -500 },
  mantener: { label: 'Mantener peso', delta: 0 },
  ganar: { label: 'Ganar masa muscular', delta: 300 },
};

// Piso de calorías: la app no propone planes por debajo de este valor.
export const MIN_KCAL = { mujer: 1200, hombre: 1500 };

const KCAL_PER_KG = 7700;

export function bmi(weightKg, heightCm) {
  const m = heightCm / 100;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}

export function bmiCategory(value) {
  if (value < 18.5) return 'Bajo peso';
  if (value < 25) return 'Peso normal';
  if (value < 30) return 'Sobrepeso';
  return 'Obesidad';
}

// Tasa metabólica basal (Mifflin-St Jeor).
export function bmr({ sex, weight, height, age }) {
  const base = 10 * weight + 6.25 * height - 5 * age;
  return Math.round(base + (sex === 'hombre' ? 5 : -161));
}

export function tdee(profile) {
  return Math.round(bmr(profile) * ACTIVITY[profile.activity].factor);
}

/** Calorías y macros objetivo, con las advertencias que apliquen. */
export function targets(profile) {
  const warnings = [];
  const maintenance = tdee(profile);
  let { delta } = GOALS[profile.goal];

  if (delta < 0 && profile.medical) {
    delta = 0;
    warnings.push('Indicaste una condición médica, embarazo o lactancia: no se aplica déficit. Consulta a un profesional.');
  }
  if (delta < 0 && bmi(profile.weight, profile.height) < 18.5) {
    delta = 0;
    warnings.push('Tu IMC indica bajo peso: no se propone bajar de peso.');
  }

  const floor = MIN_KCAL[profile.sex];
  let kcal = maintenance + delta;
  if (kcal < floor) {
    kcal = floor;
    warnings.push(`El objetivo se ajustó al mínimo de ${floor} kcal.`);
  }

  // Reparto: 30 % proteína, 45 % carbohidratos, 25 % grasa.
  return {
    maintenance,
    kcal,
    protein: Math.round((kcal * 0.3) / 4),
    carbs: Math.round((kcal * 0.45) / 4),
    fat: Math.round((kcal * 0.25) / 9),
    warnings,
  };
}

/** Proyección lineal y aproximada del peso por semana. */
export function projection(weight, maintenance, kcal, weeks = 12) {
  const weeklyKg = ((kcal - maintenance) * 7) / KCAL_PER_KG;
  return Array.from({ length: weeks }, (_, i) => ({
    week: i + 1,
    weight: Math.round((weight + weeklyKg * (i + 1)) * 10) / 10,
  }));
}
