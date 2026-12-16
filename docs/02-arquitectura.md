# Arquitectura y base de datos

Los diagramas están escritos en Mermaid (se ven directo en GitHub). Copias en imagen: `docs/diagramas/`.

## Arquitectura por capas

La interfaz usa la lógica de dominio y un repositorio. El dominio no conoce React ni Firebase, por eso se prueba de forma aislada. Hay dos repositorios con la misma interfaz: Firestore y local (modo demo).

```mermaid
flowchart TB
  UI[Interfaz: React] --> D[Dominio: nutrition, planner, validation]
  UI --> R[Repositorio]
  R --> F[(Firestore)]
  R --> L[(localStorage)]
  UI --> A[Firebase Authentication]
```

## Casos de uso

```mermaid
flowchart LR
  U((Usuario))
  Adm((Administrador técnico))
  U --> C1([Registrarse e iniciar sesión])
  U --> C2([Responder cuestionario])
  U --> C3([Generar plan])
  U --> C4([Consultar menú y costos])
  U --> C5([Administrar planes guardados])
  C3 -. incluye .-> C6([Validar datos y excluir alérgenos])
  Adm --> C7([Cargar catálogo])
```

## Diagrama de clases (modelo del dominio)

El código usa funciones y objetos; el diagrama describe las entidades.

```mermaid
classDiagram
  direction LR
  class Perfil {
    name
    age
    sex
    weight
    height
    activity
    goal
    medical
    vegetarian
    allergies
    weeklyBudget
  }
  class Plan {
    id
    createdAt
    warnings
  }
  class Objetivo {
    maintenance
    kcal
    protein
    carbs
    fat
  }
  class Dia {
    day
  }
  class Comida {
    type
    scale
    kcal
    cost
  }
  class Receta {
    id
    type
    name
  }
  class Ingrediente {
    id
    name
    kcal
    protein
    carbs
    fat
    cost
    allergens
    meat
  }
  Plan *-- Perfil
  Plan *-- Objetivo
  Plan "1" *-- "7" Dia
  Dia "1" *-- "4" Comida
  Comida --> Receta
  Receta "*" --> "*" Ingrediente : usa gramos
```

## Secuencia: generar un plan

```mermaid
sequenceDiagram
  actor U as Usuario
  participant C as ChatBot
  participant P as Planner
  participant D as Dominio
  participant R as Repositorio
  U->>C: responde preguntas
  C->>P: perfil validado
  P->>D: generatePlan(perfil, catálogo)
  D-->>P: plan y advertencias
  P-->>U: muestra resumen
  P->>R: savePlan(plan)
```

## Modelo entidad-relación (lógico, en 3FN)

```mermaid
erDiagram
  USUARIO ||--o{ PLAN : guarda
  PLAN ||--|{ COMIDA_PLAN : contiene
  RECETA ||--o{ COMIDA_PLAN : "aparece en"
  RECETA ||--|{ RECETA_INGREDIENTE : tiene
  INGREDIENTE ||--o{ RECETA_INGREDIENTE : compone
  INGREDIENTE ||--o{ INGREDIENTE_ALERGENO : declara
  ALERGENO ||--o{ INGREDIENTE_ALERGENO : "aparece en"
  USUARIO {
    string uid PK
  }
  PLAN {
    string id PK
    string uid FK
    date createdAt
  }
  COMIDA_PLAN {
    string plan_id FK
    string receta_id FK
    int dia
    string tipo
    float escala
  }
  RECETA {
    string id PK
    string tipo
    string nombre
  }
  RECETA_INGREDIENTE {
    string receta_id FK
    string ingrediente_id FK
    float gramos
  }
  INGREDIENTE {
    string id PK
    string nombre
    float kcal
    float proteina
    float carbohidratos
    float grasa
    float costo
    bool carne
  }
  ALERGENO {
    string id PK
    string nombre
  }
  INGREDIENTE_ALERGENO {
    string ingrediente_id FK
    string alergeno_id FK
  }
```

Calorías, costo y alérgenos de una receta **no se almacenan**: se calculan desde sus ingredientes. Así un precio se cambia en un solo lugar.

## Implementación en Firestore (NoSQL)

- `ingredientes/{id}`: nombre, valores por 100 g, costo, alérgenos.
- `recetas/{id}`: tipo, nombre y lista de `{id de ingrediente, gramos}`.
- `usuarios/{uid}/planes/{planId}`: perfil, objetivo, 7 días, advertencias y fecha.

Desnormalizaciones intencionales:

- Los ingredientes de una receta y los alérgenos van embebidos, porque siempre se leen juntos.
- El plan guarda una copia de nombre, calorías y costo de cada comida: es un registro histórico. La lista de compras se recalcula con el catálogo actual.

## Escalabilidad

Los planes van en una subcolección por usuario. El catálogo se lee una vez por sesión.

## Evidencia en Firebase

Capturas en `docs/capturas/`: `auth-habilitado.png`, `firestore-ingredientes.png`, `firestore-recetas.png` y `firestore-planes.png`. Las capturas de la interfaz son `ui-escritorio.png` y `ui-celular.png`.
