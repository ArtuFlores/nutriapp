const TYPE_LABEL = { desayuno: 'Desayuno', comida: 'Comida', cena: 'Cena', colacion: 'Colación' };

export default function WeeklyMenu({ plan, catalog }) {
  const recipes = Object.fromEntries(catalog.recipes.map((r) => [r.id, r]));
  const names = Object.fromEntries(catalog.ingredients.map((i) => [i.id, i.name]));

  return (
    <div className="grid">
      {plan.days.map(({ day, meals }) => (
        <article className="card" key={day}>
          <h3>{day}</h3>
          <p className="hint">{meals.reduce((s, m) => s + m.kcal, 0)} kcal en el día</p>
          {meals.map((meal) => (
            <details key={meal.type}>
              <summary>
                <b>{TYPE_LABEL[meal.type]}:</b> {meal.name}
                <small> · {meal.kcal} kcal · ${meal.cost.toFixed(2)}</small>
              </summary>
              <ul>
                {recipes[meal.recipeId]?.ingredients.map((i) => (
                  <li key={i.id}>{names[i.id]}: {Math.round(i.grams * meal.scale)} g</li>
                ))}
              </ul>
            </details>
          ))}
        </article>
      ))}
    </div>
  );
}
