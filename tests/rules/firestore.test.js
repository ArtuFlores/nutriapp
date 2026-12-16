// Pruebas de integración contra el emulador de Firestore (requiere Java).
// Ejecutar: npm run test:rules
import { describe, it, beforeAll, afterAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, deleteDoc, collection, addDoc } from 'firebase/firestore';

const plan = { profile: {}, targets: {}, days: [1, 2, 3, 4, 5, 6, 7], createdAt: '2026-01-01' };
let env;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-nutriapp',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
afterAll(() => env?.cleanup());

const dbOf = (uid) => env.authenticatedContext(uid).firestore();

describe('reglas de seguridad', () => {
  it('CP-17 cada usuario guarda y lee sus planes', async () => {
    const ref = doc(dbOf('ana'), 'usuarios/ana/planes/p1');
    await assertSucceeds(setDoc(ref, plan));
    await assertSucceeds(getDoc(ref));
  });

  it('CP-18 nadie más puede leer ni borrar esos planes', async () => {
    await assertFails(getDoc(doc(dbOf('beto'), 'usuarios/ana/planes/p1')));
    await assertFails(deleteDoc(doc(dbOf('beto'), 'usuarios/ana/planes/p1')));
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'usuarios/ana/planes/p1')));
  });

  it('CP-19 rechaza un plan incompleto', async () => {
    await assertFails(addDoc(collection(dbOf('ana'), 'usuarios/ana/planes'), { days: [] }));
  });

  it('CP-20 el catálogo es de solo lectura', async () => {
    await assertSucceeds(getDoc(doc(dbOf('ana'), 'recetas/d1')));
    await assertFails(setDoc(doc(dbOf('ana'), 'recetas/d1'), { name: 'x' }));
  });
});
