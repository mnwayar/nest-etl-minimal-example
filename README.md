# Minimalista HubSpot ETL

Lightweight ETL example built with **NestJS 10**, **TypeORM**, and **PostgreSQL**, integrating with **HubSpot CRM** and documented with Swagger.

This project focuses on a minimal and easy-to-follow implementation suitable for demos or proof-of-concept scenarios, while still covering:

- Incremental synchronization via `/search` using `lastmodifieddate`
- Contacts, companies, deals and associations
- Simple API to trigger the ETL manually
- Read-only endpoints to inspect synced data
- Auto-generated API docs with Swagger

## Stack

- Node.js 20
- NestJS 10 + @nestjs/swagger
- TypeORM + PostgreSQL (driver `pg`)
- Axios to talk with the HubSpot API

## Folder structure

```
nest-etl-minimal-example/
├─ src/
│  ├─ api/                # Controllers exposing read-only endpoints
│  ├─ crm/                # ORM entities and CRM module
│  ├─ config/             # App and database configuration
│  ├─ etl/                # ETL module/service/controller
│  ├─ hubspot/            # HubSpot API integration
│  └─ main.ts             # Nest bootstrap file
├─ package.json
├─ tsconfig*.json
├─ nest-cli.json
├─ Dockerfile
├─ docker-compose.yml
└─ .env.example
```

## Environment variables

Based on `.env.example`:

| Variable                    | Description                                            |
| --------------------------- | ------------------------------------------------------ |
| `PORT`                      | Nest API HTTP port (defaults to 3000).                 |
| `DATABASE_HOST`             | PostgreSQL host.                                       |
| `DATABASE_PORT`             | PostgreSQL port.                                       |
| `DATABASE_USER`             | Database username.                                     |
| `DATABASE_PASSWORD`         | Database password.                                     |
| `DATABASE_NAME`             | Database name.                                         |
| `HUBSPOT_PRIVATE_APP_TOKEN` | HubSpot private app token used to call the API.        |

## Local development

```
cd nest-etl-minimal-example
npm install
cp .env.example .env # adjust the values you need
npm run start:dev
```

The app serves Swagger at `http://localhost:PORT/docs`.

## Docker / Docker Compose

```
cd nest-etl-minimal-example
cp .env.example .env # fill in the credentials
docker-compose up --build
```

This spins up the `api` service plus a PostgreSQL database (`db`).

## Run the ETL

All endpoints are `POST` and live under `/etl/hubspot`:

- `/etl/hubspot/run-all`: runs contacts, companies, deals **and associations** sequentially, leveraging the incremental sync by `lastmodifieddate`.
- `/etl/hubspot/contacts`: sync contacts only (via `/search` filtered by `lastmodifieddate`).
- `/etl/hubspot/companies`: sync companies only.
- `/etl/hubspot/deals`: sync deals only.
- `/etl/hubspot/associations`: sync contact → companies/deals associations via the v4 API.

Each response returns stats with processed, inserted, and updated records.

## Public read API

- `GET /contacts`
- `GET /contacts/:id`
- `GET /contacts/:id/associations`
- `GET /companies`
- `GET /companies/:id`
- `GET /deals`
- `GET /deals/:id`

All controllers are documented in Swagger (`/docs`).

## Swagger

Once the app is running, head to `http://localhost:PORT/docs` to explore and test the API using Swagger UI.
