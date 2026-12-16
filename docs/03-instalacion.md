# Guía de instalación

## Requisitos

Node.js 24.12 o superior, Git y un navegador. Para los emuladores, Java (JDK 21 o superior).

## Modo demo

```bash
git clone <URL-del-repositorio>
cd nutriapp
npm install
npm run dev
```

Abre la dirección que muestre la terminal. Los datos se guardan solo en ese navegador.

## Con emuladores de Firebase (sin proyecto real)

1. Copia `.env.example` como `.env.local` y pon:
   ```
   VITE_FIREBASE_API_KEY=demo
   VITE_FIREBASE_PROJECT_ID=demo-nutriapp
   VITE_USE_EMULATORS=true
   ```
2. En una terminal: `npm run emulators`
3. En otra (Git Bash):
   ```bash
   export GCLOUD_PROJECT="demo-nutriapp"
   export FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"
   npm run seed
   npm run dev
   ```
   En PowerShell usa `$env:GCLOUD_PROJECT="demo-nutriapp"` y `$env:FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"`.

## Con un proyecto de Firebase

1. En la consola de Firebase crea un proyecto y registra una app web.
2. Activa **Authentication** con correo y contraseña (menú *Seguridad → Authentication*) y crea **Firestore** (menú *Bases de datos y almacenamiento → Firestore*).
3. Copia `.env.example` como `.env.local` y llena los datos de la app web. Ese archivo no se sube a Git.
4. Inicia sesión en la CLI. Si ya tienes otra cuenta de Firebase abierta, agrega la tuya con `npx firebase login:add` y **siempre** indica proyecto y cuenta en cada comando, para no publicar en un proyecto ajeno:
   ```bash
   npx firebase projects:list --account <tu-correo>
   npx firebase deploy --only firestore:rules --project <ID> --account <tu-correo>
   ```
5. Carga el catálogo. Crea una llave de cuenta de servicio (*IAM y administración → Cuentas de servicio → Claves*), guárdala **fuera del repositorio y de carpetas sincronizadas** (por ejemplo `C:\Users\<tu-usuario>\`) y ejecuta en Git Bash:
   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS="C:/Users/<tu-usuario>/llave.json"
   export GCLOUD_PROJECT="<ID>"
   npm run seed
   ```
   Al ver «Listo: 29 ingredientes y 23 recetas»: **borra la llave en Google Cloud** (*Administrar claves → Eliminar*; no borres la cuenta de servicio), elimina el archivo y ejecuta `unset GOOGLE_APPLICATION_CREDENTIALS`.
6. Opcional, publicar la web: `npm run build` y
   ```bash
   npx firebase deploy --only hosting --project <ID> --account <tu-correo>
   ```

## Problemas comunes

- **No aparece el inicio de sesión:** falta `.env.local` o no reiniciaste `npm run dev`.
- **Página en blanco y "Component auth has not been registered yet":** hay dos copias de `@firebase/app`. `vite.config.js` ya incluye `resolve.dedupe`; si persiste, borra `node_modules/.vite` y reinicia.
- **"No se pudo acceder a tus datos":** revisa que las reglas estén publicadas.
- **Aparecen advertencias EBADENGINE al instalar:** tu versión de Node es anterior a la 24.12. Suele funcionar, pero instala Node 24 LTS para evitar sorpresas.
- **Un menú vegetariano muestra pescado:** tienes una versión anterior de `src/domain/planner.js`; actualízala (no hace falta volver a cargar el catálogo).
