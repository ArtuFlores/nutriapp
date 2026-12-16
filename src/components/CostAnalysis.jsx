import { shoppingList, weekCost } from '../domain/planner.js';

const money = (n) => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export default function CostAnalysis({ plan, catalog }) {
  const week = weekCost(plan.days);
  const budget = plan.profile.weeklyBudget;

  return (
    <>
      <div className="stats">
        <div className="card"><span>Costo semanal</span><strong>{money(week)}</strong></div>
        <div className="card"><span>Estimado a 30 días</span><strong>{money((week / 7) * 30)}</strong></div>
        <div className="card">
          <span>{week <= budget ? 'Te sobran' : 'Te faltan'}</span>
          <strong>{money(Math.abs(budget - week))}</strong>
          <small>Presupuesto: {money(budget)}</small>
        </div>
      </div>
      <div className="card">
        <h3>Lista de compras</h3>
        <ul className="list">
          {shoppingList(plan, catalog).map((item) => (
            <li key={item.id}><span>{item.name} · {item.grams} g</span><strong>{money(item.cost)}</strong></li>
          ))}
        </ul>
        <p className="hint">Precios de ejemplo, proporcionales a lo que se usa; no consideran el tamaño de empaque.</p>
      </div>
    </>
  );
}
