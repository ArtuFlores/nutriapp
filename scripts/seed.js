// Carga el catálogo en Firestore.
// Proyecto real: define GOOGLE_APPLICATION_CREDENTIALS con tu llave de servicio (no la subas al repo).
// Emulador: define FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { catalog } from '../src/data/catalog.js';

const projectId = process.env.GCLOUD_PROJECT;
if (!projectId) {
  console.error('Define GCLOUD_PROJECT con el ID de tu proyecto.');
  process.exit(1);
}

initializeApp(process.env.FIRESTORE_EMULATOR_HOST ? { projectId } : { projectId, credential: applicationDefault() });

const db = getFirestore();
const batch = db.batch();
for (const { id, ...data } of catalog.ingredients) batch.set(db.collection('ingredientes').doc(id), data);
for (const { id, ...data } of catalog.recipes) batch.set(db.collection('recetas').doc(id), data);
await batch.commit();
console.log(`Listo: ${catalog.ingredients.length} ingredientes y ${catalog.recipes.length} recetas.`);
