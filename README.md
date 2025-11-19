# Minimalista HubSpot ETL

Proyecto NestJS 10 diseñado para ejecutar un ETL muy sencillo entre HubSpot y una base de datos PostgreSQL utilizando TypeORM y documentado con Swagger.

## Stack

- Node.js 20
- NestJS 10 + @nestjs/swagger
- TypeORM + PostgreSQL (driver `pg`)
- Axios para integrarse con la API de HubSpot

## Arquitectura de carpetas

```
nest-etl-minimal-example/
├─ src/
│  ├─ api/                # Controladores que exponen endpoints de lectura
│  ├─ crm/                # Entidades ORM y módulo CRM
│  ├─ config/             # Configuración de aplicación y base de datos
│  ├─ etl/                # Módulo/servicio/controlador del ETL
│  ├─ hubspot/            # Integración con la API de HubSpot
│  └─ main.ts             # Punto de arranque de Nest
├─ package.json
├─ tsconfig*.json
├─ nest-cli.json
├─ Dockerfile
├─ docker-compose.yml
└─ .env.example
```

## Variables de entorno

Basado en `.env.example`:

| Variable                    | Descripción                                    |
| --------------------------- | ---------------------------------------------- |
| `PORT`                      | Puerto HTTP de la API Nest (por defecto 3000). |
| `DATABASE_HOST`             | Host del PostgreSQL.                           |
| `DATABASE_PORT`             | Puerto del PostgreSQL.                         |
| `DATABASE_USER`             | Usuario de la base de datos.                   |
| `DATABASE_PASSWORD`         | Contraseña de la base.                         |
| `DATABASE_NAME`             | Nombre de la base.                             |
| `HUBSPOT_PRIVATE_APP_TOKEN` | Token privado de HubSpot para consumir la API. |

## Ejecución local

```
cd nest-etl-minimal-example
npm install
cp .env.example .env # ajustá los valores necesarios
npm run start:dev
```

La aplicación expone Swagger en `http://localhost:PORT/docs`.

## Docker / Docker Compose

```
cd nest-etl-minimal-example
cp .env.example .env # completá las credenciales
docker-compose up --build
```

Esto levantará el servicio `api` y una base de datos PostgreSQL (`db`).

## Disparar el ETL

Todos los endpoints son `POST` y viven bajo `/etl/hubspot`:

- `/etl/hubspot/run-all`: ejecuta contactos, compañías, deals **y asociaciones** en cadena aprovechando el incremental por `lastmodifieddate`.
- `/etl/hubspot/contacts`: sincroniza solo contactos (vía `/search` con filtro `lastmodifieddate`).
- `/etl/hubspot/companies`: sincroniza solo compañías.
- `/etl/hubspot/deals`: sincroniza solo deals.
- `/etl/hubspot/associations`: sincroniza únicamente las asociaciones contacto → compañías/deals consultando la API v4.

Cada respuesta devuelve estadísticas con registros procesados, insertados y actualizados.

## Consultar datos (API pública)

- `GET /contacts`
- `GET /contacts/:id`
- `GET /contacts/:id/associations`
- `GET /companies`
- `GET /companies/:id`
- `GET /deals`
- `GET /deals/:id`

Todos los controladores están documentados en Swagger (`/docs`).

## Swagger

Una vez levantada la app, visitá `http://localhost:PORT/docs` para explorar y probar la API con Swagger UI.
