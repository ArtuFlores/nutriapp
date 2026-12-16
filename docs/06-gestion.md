# NutriApp

Aplicación web que genera un plan semanal de alimentación según los datos, objetivo, alergias y presupuesto de cada persona. Un asistente conversacional (NutrIA) hace las preguntas.

**Aplicación publicada:** https://nutriapp-uadeo.web.app

> Proyecto académico. Los valores nutricionales y precios son aproximados. No sustituye a un profesional de la nutrición.

## Funciones

- Cálculo de IMC, gasto energético y macronutrientes.
- Menú de 7 días con 4 tiempos de comida, excluyendo alérgenos.
- Costo semanal y lista de compras.
- Historial de planes por usuario.

## Tecnologías

React, Vite, Firebase (Authentication, Firestore, Hosting) y Vitest.

## Inicio rápido (modo demo, sin Firebase)

```bash
npm install
npm run dev
```

## Comandos

- `npm test`: pruebas unitarias y de flujo.
- `npm run test:rules`: pruebas de reglas en el emulador (requiere Java).
- `npm run build`: versión de producción.

## Estructura

```
src/domain/      Cálculos, validación y generación del plan (sin interfaz)
src/data/        Catálogo de ingredientes y recetas
src/services/    Firebase y repositorio de datos
src/components/  Pantallas
tests/           Pruebas
docs/            Documentación
```

## Documentación

1. [Requerimientos](docs/01-requerimientos.md)
2. [Arquitectura, UML y base de datos](docs/02-arquitectura.md)
3. [Instalación](docs/03-instalacion.md)
4. [Manual de usuario](docs/04-manual-usuario.md)
5. [Plan de pruebas](docs/05-pruebas.md)
6. [Gestión del proyecto](docs/06-gestion.md)