# Invoice Express API

API RESTful para la gestión del ciclo de vida de facturas (Borrador -> Definitivo), construida con Node.js, Express, TypeScript y PostgreSQL.

## 🚀 Características

-   **CRUD de Facturas**: Crear, leer, actualizar y eliminar facturas.
-   **Ciclo de Vida**: Gestión de estados `BORRADOR` y `DEFINITIVO`.
-   **Numeración Automática**: Asignación de números secuenciales al publicar (`PATCH /status`).
-   **Seguridad**: Autenticación vía Bearer Token.
-   **Persistencia Dual**:
    -   **In-Memory**: Para desarrollo rápido y tests.
    -   **PostgreSQL**: Para producción.
-   **Migraciones**: Sistema de migraciones custom en TypeScript.

## 🏗 Arquitectura

El proyecto sigue **Clean Architecture** (Arquitectura Limpia) con 3 capas:

1.  **Transport Layer** (`src/transport`): Controladores Express y Routers.
2.  **Domain Layer** (`src/domain`): Entidades (`Invoice`), Casos de Uso (`CreateInvoice`, etc.) y Contratos de Repositorio.
3.  **Persistence Layer** (`src/persistence`): Implementaciones de repositorios (Postgres/Memory) y configuración de DB.

## 🛠 Tech Stack

-   **Runtime**: Node.js
-   **Lenguaje**: TypeScript
-   **Framework**: Express.js
-   **Database**: PostgreSQL
-   **Testing**: Vitest + Supertest
-   **Infraestructura**: Docker Compose

## ⚡️ Getting Started

### Prerrequisitos

-   Node.js (v18+)
-   Docker & Docker Compose

### Instalación

1.  Clonar el repositorio:
    ```bash
    git clone https://github.com/tu-usuario/invoice-express.git
    cd invoice-express
    ```
2.  Instalar dependencias:
    ```bash
    npm install
    ```

### Configuración de Base de Datos

1.  Crear archivo `.env` basado en el ejemplo:
    ```bash
    cp .env.example .env
    ```
    *Asegúrate de que `DATABASE_URL` coincida con tu configuración de Docker.*

2.  Levantar PostgreSQL con Docker:
    ```bash
    docker-compose up -d
    ```

3.  Ejecutar migraciones para crear las tablas:
    ```bash
    npm run db:migrate
    ```

### Ejecución

-   MODO DEV:
    ```bash
    npm run dev
    ```
    El servidor iniciará en `http://localhost:3000`.

### Testing

El proyecto cuenta con una suite de tests de integración completa.

```bash
npm test
```

## 📚 API Documentation

La especificación OpenAPI se encuentra en `docs/openapi.yaml`.

---
Desarrollado con ❤️ por Marco Lopez Farias & Antigravity.
