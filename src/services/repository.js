// Acceso a datos. La interfaz usa estas funciones sin saber dónde se guarda.
import {
  collection, doc, getDocs, addDoc, deleteDoc, query, orderBy, writeBatch,
} from 'firebase/firestore';
import { catalog as localCatalog } from '../data/catalog.js';

/** Modo demo: guarda en localStorage (o en memoria si no está disponible). */
export function createLocalRepository(storage = globalThis.localStorage) {
  const KEY = 'nutriapp.planes';
  let memory = [];

  const read = () => {
    try {
      return JSON.parse(storage.getItem(KEY)) ?? [];
    } catch {
      return memory;
    }
  };
  const write = (plans) => {
    memory = plans;
    try {
      storage.setItem(KEY, JSON.stringify(plans));
    } catch {
      // Almacenamiento bloqueado o lleno: se conserva en memoria.
    }
  };

  return {
    getCatalog: async () => localCatalog,
    listPlans: async () => read(),
    async savePlan(plan) {
      const saved = { ...plan, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
      write([saved, ...read()]);
      return saved;
    },
    deletePlan: async (id) => write(read().filter((p) => p.id !== id)),
    deleteAll: async () => write([]),
  };
}

/** Modo Firebase: cada usuario solo lee y escribe sus propios planes. */
export function createFirestoreRepository(db, uid) {
  const plans = collection(db, 'usuarios', uid, 'planes');
  const toList = (snap) => snap.docs.map((d) => ({ ...d.data(), id: d.id }));

  return {
    async getCatalog() {
      const [ingredients, recipes] = await Promise.all([
        getDocs(collection(db, 'ingredientes')),
        getDocs(collection(db, 'recetas')),
      ]);
      // Si la base aún no se ha sembrado, se usa el catálogo incluido.
      if (ingredients.empty || recipes.empty) return localCatalog;
      return { ingredients: toList(ingredients), recipes: toList(recipes) };
    },
    listPlans: async () => toList(await getDocs(query(plans, orderBy('createdAt', 'desc')))),
    async savePlan(plan) {
      const data = { ...plan, createdAt: new Date().toISOString() };
      delete data.id;
      const ref = await addDoc(plans, data);
      return { ...data, id: ref.id };
    },
    deletePlan: (id) => deleteDoc(doc(plans, id)),
    async deleteAll() {
      const snap = await getDocs(plans);
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    },
  };
}
