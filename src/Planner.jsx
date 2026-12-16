// Pantalla principal: une el chat, el plan y el historial.
import { useEffect, useState } from 'react';
import { generatePlan } from './domain/planner.js';
import ChatBot from './components/ChatBot.jsx';
import Summary from './components/Summary.jsx';
import WeeklyMenu from './components/WeeklyMenu.jsx';
import CostAnalysis from './components/CostAnalysis.jsx';
import History from './components/History.jsx';

const TABS = { resumen: 'Resumen', menu: 'Menú semanal', costos: 'Costos' };

export default function Planner({ repository }) {
  const [catalog, setCatalog] = useState(null);
  const [plans, setPlans] = useState([]);
  const [plan, setPlan] = useState(null);
  const [view, setView] = useState('chat');
  const [error, setError] = useState('');
  const [chatKey, setChatKey] = useState(0);

  const fail = () => setError('No se pudo acceder a tus datos. Revisa tu conexión e inténtalo de nuevo.');
  const refresh = () => repository.listPlans().then(setPlans);

  useEffect(() => {
    repository.getCatalog().then(setCatalog).catch(fail);
    refresh().catch(fail);
  }, [repository]);

  async function create(profile) {
    setError('');
    let created;
    try {
      created = generatePlan(profile, catalog);
    } catch (e) {
      setError(e.message);
      return;
    }
    // El plan se muestra aunque falle el guardado.
    setPlan(created);
    setView('resumen');
    try {
      setPlan(await repository.savePlan(created));
      await refresh();
    } catch {
      setError('Tu plan se generó, pero no se pudo guardar.');
    }
  }

  function restart() {
    setError('');
    setChatKey((k) => k + 1);
    setView('chat');
  }

  async function remove(action) {
    try {
      await action();
      await refresh();
      setPlan(null);
    } catch {
      fail();
    }
  }

  if (!catalog) return <p className="card">{error || 'Cargando…'}</p>;

  return (
    <>
      <nav>
        <button type="button" onClick={restart}>Nuevo plan</button>
        {plan && Object.entries(TABS).map(([key, label]) => (
          <button type="button" key={key} aria-current={view === key} onClick={() => setView(key)}>{label}</button>
        ))}
        <button type="button" aria-current={view === 'historial'} onClick={() => setView('historial')}>Mis planes</button>
      </nav>

      {error && <p className="error" role="alert">{error}</p>}
      {plan && view in TABS && plan.warnings.map((w) => <p className="warning" key={w}>{w}</p>)}

      {view === 'chat' && <ChatBot key={chatKey} onComplete={create} />}
      {view === 'resumen' && plan && <Summary plan={plan} />}
      {view === 'menu' && plan && <WeeklyMenu plan={plan} catalog={catalog} />}
      {view === 'costos' && plan && <CostAnalysis plan={plan} catalog={catalog} />}
      {view === 'historial' && (
        <History
          plans={plans}
          onOpen={(p) => { setPlan(p); setView('resumen'); }}
          onDelete={(id) => remove(() => repository.deletePlan(id))}
          onDeleteAll={() => window.confirm('¿Borrar todos tus planes?') && remove(() => repository.deleteAll())}
        />
      )}
    </>
  );
}
