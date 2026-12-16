# Análisis de requerimientos

## Problema

Armar una alimentación acorde a un objetivo toma tiempo, y los planes genéricos no consideran alergias ni el presupuesto en pesos.

## Usuarios

Personas de 18 a 80 años que quieren organizar sus comidas. Administrador técnico que carga el catálogo.

> Estas necesidades son el punto de partida. Conviene validarlas con 3 a 5 usuarios reales y anotar aquí los resultados.

## Requerimientos funcionales

Prioridad: Alta, Media o Baja.

- **RF-01 (Alta):** registrar cuenta, iniciar y cerrar sesión.
- **RF-02 (Alta):** recopilar datos mediante un chat guiado y validar cada respuesta.
- **RF-03 (Alta):** calcular IMC, calorías y macronutrientes.
- **RF-04 (Alta):** generar un menú de 7 días con desayuno, comida, cena y colación.
- **RF-05 (Alta):** excluir recetas con alérgenos declarados.
- **RF-06 (Media):** ofrecer opción vegetariana.
- **RF-07 (Media):** ajustar el menú al presupuesto o advertir si no es posible.
- **RF-08 (Media):** mostrar costo semanal y lista de compras.
- **RF-09 (Media):** guardar, consultar y eliminar planes.
- **RF-10 (Baja):** mostrar una proyección de peso a 12 semanas.
- **RF-11 (Baja):** permitir corregir respuestas anteriores.

## Requerimientos no funcionales

- **RNF-01 Seguridad:** cada usuario accede solo a sus datos (reglas de Firestore).
- **RNF-02 Privacidad:** se pide lo mínimo; de condiciones médicas solo se guarda sí o no; el usuario puede borrar sus planes.
- **RNF-03 Usabilidad:** interfaz responsiva desde 390 px de ancho, en español.
- **RNF-04 Rendimiento:** el plan se genera en menos de 2 segundos.
- **RNF-05 Mantenibilidad:** lógica de negocio separada de la interfaz y de la base de datos.
- **RNF-06 Accesibilidad:** controles utilizables con teclado y con foco visible.
- **RNF-07 Seguridad de uso:** no proponer menos de 1200 kcal (mujer) o 1500 kcal (hombre), ni déficit con bajo peso o condición médica.

## Fuera de alcance

Diagnóstico o tratamiento médico, pagos, pedidos a domicilio y edición del catálogo desde la interfaz.
