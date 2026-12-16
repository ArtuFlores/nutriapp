import { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase.js';

const ERRORS = {
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/email-already-in-use': 'Ese correo ya tiene cuenta.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/invalid-email': 'El correo no es válido.',
};

export default function AuthForm() {
  const [isNew, setIsNew] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const action = isNew ? createUserWithEmailAndPassword : signInWithEmailAndPassword;
      await action(auth, email, password);
    } catch (e) {
      setError(ERRORS[e.code] ?? 'No se pudo completar. Revisa tu conexión.');
    }
  }

  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>{isNew ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
      <label>
        Correo
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        Contraseña
        <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit">{isNew ? 'Registrarme' : 'Entrar'}</button>
      <button type="button" className="link" onClick={() => setIsNew(!isNew)}>
        {isNew ? 'Ya tengo cuenta' : 'Crear una cuenta nueva'}
      </button>
    </form>
  );
}
