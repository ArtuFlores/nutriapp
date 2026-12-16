import { bmi, bmiCategory, projection } from '../domain/nutrition.js';

export default function Summary({ plan }) {
  const { profile, targets } = plan;
  const index = bmi(profile.weight, profile.height);
  const weeks = projection(profile.weight, targets.maintenance, targets.kcal);

  return (
    <>
      <div className="stats">
        <div className="card"><span>IMC</span><strong>{index}</strong><small>{bmiCategory(index)}</small></div>
        <div className="card"><span>Calorías al día</span><strong>{targets.kcal}</strong><small>Mantenimiento: {targets.maintenance}</small></div>
        <div className="card"><span>Proteína</span><strong>{targets.protein} g</strong></div>
        <div className="card"><span>Carbohidratos</span><strong>{targets.carbs} g</strong></div>
        <div className="card"><span>Grasa</span><strong>{targets.fat} g</strong></div>
      </div>
      <div className="card">
        <h3>Proyección de peso (12 semanas)</h3>
        <ul className="projection">
          {weeks.map((w) => (
            <li key={w.week}><span>Semana {w.week}</span><strong>{w.weight} kg</strong></li>
          ))}
        </ul>
        <p className="hint">Estimación lineal. El resultado real varía de una persona a otra.</p>
      </div>
    </>
  );
}
