# Plan de pruebas y control de errores

## Estrategia

- **Unitarias:** cálculos, validación y generador (`tests/domain.test.js`).
- **Integración:** flujo completo en la interfaz con repositorio local (`tests/app.test.jsx`) y reglas de Firestore en emulador (`tests/rules/`).
- **Aceptación:** lista manual de abajo.

## Casos automatizados

- CP-01 IMC y categoría
- CP-02 Fórmula Mifflin-St Jeor
- CP-03 Déficit al perder peso
- CP-04 Mínimo de calorías
- CP-05 Sin déficit con condición médica o bajo peso
- CP-06 Proyección de peso
- CP-07 Datos vacíos, absurdos o de menores
- CP-08 Plan de 7 días y 4 comidas
- CP-09 Exclusión de cada uno de los 7 alérgenos
- CP-10 Menú vegetariano
- CP-11 Todas las restricciones juntas
- CP-12 Presupuesto
- CP-13 Lista de compras coherente con el costo
- CP-14 Perfil inválido
- CP-15 Flujo completo del chat al plan guardado
- CP-16 Guardar, listar y borrar
- CP-17 Cada usuario lee sus planes (emulador)
- CP-18 Otros no pueden leer ni borrar (emulador)
- CP-19 Plan incompleto rechazado (emulador)
- CP-20 Catálogo de solo lectura (emulador)

## Resultados (16/12/2026)

- CP-01 a CP-16: **22 pruebas aprobadas, 0 fallidas** (CP-09 cuenta como 7).
- Cobertura de sentencias: 96 % en `src/domain` y 77 % en el conjunto evaluado. Lo que falta es el repositorio de Firestore, que solo se cubre con el emulador.
- CP-17 a CP-20: **pendientes de ejecutar** con `npm run test:rules` (requiere Java; el emulador no se pudo descargar en el entorno de desarrollo).
- Revisión visual en 1200 px y 390 px: sin desbordamiento horizontal ni errores de consola.
- Verificado a mano contra Firebase real: registro e inicio de sesión, plan guardado en `usuarios/{uid}/planes`, persistencia tras recargar y catálogo cargado (29 ingredientes, 23 recetas). Capturas en `docs/capturas/`.

## Errores encontrados y corregidos

- Con objetivos altos de calorías (alrededor de 3,500) las porciones tenían un tope bajo y el menú quedaba corto. Se amplió el límite de porción de 1.7 a 2.2.
- El chat podía quedar mostrando preguntas anteriores. Se corrigió el desplazamiento.
- Con Firebase activo la página quedaba en blanco («Component auth has not been registered yet») por dos copias de `@firebase/app`. Se corrigió con `resolve.dedupe` en `vite.config.js`.
- El menú vegetariano incluía atún, pescado y camarón, y CP-10 no lo detectaba. Se corrigió la regla (también para catálogos ya cargados en Firestore) y se reforzó la prueba.

## Aceptación

Los puntos «navegador, modo demo» se ejecutaron el 16/12/2026 con `tests/acceptance/aceptacion.py` (instrucciones en el encabezado del script): 14 de 14 comprobaciones correctas. Cada alergia se compara contra un plan de control sin restricciones, para confirmar que el alérgeno sí aparecía antes de excluirlo.

- [x] Registro e inicio de sesión (Firebase real)
- [x] Plan guardado en Firestore y visible en «Mis planes» (Firebase real)
- [x] Catálogo cargado en Firestore (Firebase real)
- [x] Las 7 alergias, por separado: ningún platillo contiene el alérgeno (navegador, modo demo)
- [x] Menú vegetariano sin carne, pescado ni mariscos; lácteos + gluten + huevo + mariscos juntos (navegador, modo demo)
- [x] Borrar un plan, cancelar el borrado total y borrar todos (navegador, modo demo)
- [x] Sin errores de consola y sin desbordamiento horizontal a 390 px (navegador, modo demo)
- [x] Plan generado en vista de celular de 390 px con sesión de Firebase real (`docs/capturas/ui-celular-firebase.png`)
- [ ] Reglas de seguridad probadas en el emulador (CP-17 a CP-20)
- [ ] Plan generado desde un celular físico
- [ ] Un usuario de prueba entiende la app sin ayuda
