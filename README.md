# Magnercare API

## Description

REST API

## Development with Docker

```bash
cp .env.example .env
docker compose up -d
```

For check status run

```bash
docker compose logs
```

## Development

```bash
cp .env.example .env
```

Change `DATABASE_HOST=db` to `DATABASE_HOST=localhost`

Change `MAIL_HOST=maildev` to `MAIL_HOST=localhost`

Run additional container:

```bash
docker compose up -d db adminer maildev
```

```bash
yarn

yarn migration:run

yarn seed:run

yarn start:dev
```

## Links

- Swagger: <http://localhost:8000/docs>
- Maildev: <http://localhost:1080>

## Automatic update of dependencies

If you want to automatically update dependencies, you can connect [Renovate](https://github.com/marketplace/renovate) for your project.

## Database utils

Generate migration

```bash
yarn migration:generate -- src/database/migrations/CreateNameTable 
```

Run migration

```bash
yarn migration:run
```

Revert migration

```bash
yarn migration:revert
```

Drop all tables in database

```bash
yarn schema:drop
```

Run seed

```bash
yarn seed:run
```

## Tests

```bash
# unit tests
yarn test

# e2e tests
yarn test:e2e
```

## Tests in Docker

```bash
docker compose -f docker-compose.ci.yaml --env-file .env.example -p ci up --build --exit-code-from api && docker compose -p ci rm -svf
```

## Test benchmarking

```bash
docker run --rm jordi/ab -n 100 -c 100 -T application/json -H "Authorization: Bearer USER_TOKEN" -v 2 http://<server_ip>:8000/api/v1/users
```
