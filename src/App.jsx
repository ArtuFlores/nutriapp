import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db, firebaseEnabled } from './services/firebase.js';
import { createFirestoreRepository, createLocalRepository } from './services/repository.js';
import AuthForm from './components/AuthForm.jsx';
import Planner from './Planner.jsx';

export default function App() {
  // undefined = todavía no se sabe si hay sesión.
  const [user, setUser] = useState(firebaseEnabled ? undefined : null);

  useEffect(() => (firebaseEnabled ? onAuthStateChanged(auth, setUser) : undefined), []);

  const repository = useMemo(() => {
    if (!firebaseEnabled) return createLocalRepository();
    return user ? createFirestoreRepository(db, user.uid) : null;
  }, [user]);

  return (
    <div className="app">
      <header>
        <h1>NutriApp</h1>
        <p>Plan semanal de alimentación según tus objetivos y tu presupuesto</p>
        {!firebaseEnabled && <span className="badge">Modo demo: datos solo en este navegador</span>}
        {user && <button type="button" className="link" onClick={() => signOut(auth)}>Cerrar sesión ({user.email})</button>}
      </header>
      <main>
        {user === undefined && <p className="card">Cargando…</p>}
        {user === null && firebaseEnabled && <AuthForm />}
        {repository && <Planner key={user?.uid ?? 'demo'} repository={repository} />}
      </main>
      <footer>Herramienta académica e informativa. No sustituye la consulta con un profesional de la nutrición.</footer>
    </div>
  );
}
