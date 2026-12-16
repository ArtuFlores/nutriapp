import { GOALS } from '../domain/nutrition.js';

export default function History({ plans, onOpen, onDelete, onDeleteAll }) {
  if (!plans.length) return <p className="card">Todavía no tienes planes guardados.</p>;

  return (
    <div className="card">
      <h3>Mis planes</h3>
      <ul className="list">
        {plans.map((plan) => (
          <li key={plan.id}>
            <span>
              {new Date(plan.createdAt).toLocaleString('es-MX')} · {GOALS[plan.profile.goal].label} · {plan.targets.kcal} kcal
            </span>
            <span>
              <button type="button" onClick={() => onOpen(plan)}>Abrir</button>
              <button type="button" className="danger" onClick={() => onDelete(plan.id)}>Eliminar</button>
            </span>
          </li>
        ))}
      </ul>
      <button type="button" className="link danger-text" onClick={onDeleteAll}>Borrar todos mis datos guardados</button>
    </div>
  );
}
