# E-commerce Users API – Assignment 2

Express + PostgreSQL backend exposing `POST /users` (register a new user), with a
real-database integration test and GitHub Actions CI.

## API

`POST /users`

```json
{ "name": "Ali", "email": "ali@example.com", "password": "secret123" }
```

| Status | Meaning |
|--------|---------|
| 201 | User created; returns `id, name, email, created_at` (password is stored as a scrypt hash, never returned) |
| 400 | Missing fields or invalid email |
| 409 | Email already registered |

## Integration test (`tests/users.integration.test.js`)

- Runs against a **real PostgreSQL** database, **no mocking** (Jest + Supertest).
- Sends `POST /users`, checks the response, then queries the `users` table directly to
  verify the row was stored.
- Also covers duplicate email (409) and missing fields (400).
- **Cleanup:** `afterEach` deletes the test user, `afterAll` closes the DB pool.

## Running locally

1. Start PostgreSQL and create a database called `ecommerce_test`.
2. Set connection details if they differ from the defaults
   (`DB_HOST=localhost DB_PORT=5432 DB_USER=postgres DB_PASSWORD=postgres DB_NAME=ecommerce_test`).
3. Run:

```bash
npm install
npm test
```

Quick Postgres with Docker:

```bash
docker run -d --name pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ecommerce_test -p 5432:5432 postgres:16
```

The `users` table is created automatically when tests (or the server) start.

## CI (`.github/workflows/test.yml`)

Runs on **every push**: starts a PostgreSQL 16 service container, runs `npm install`,
then `npm test`.
