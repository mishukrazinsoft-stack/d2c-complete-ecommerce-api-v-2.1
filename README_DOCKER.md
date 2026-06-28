# Docker setup

This project now includes Docker support for the full local stack:

- `api` - Node.js / Express REST API
- `mongo` - MongoDB database
- `mongo-express` - browser UI for MongoDB
- `mongo-seed` - optional JSON seed importer for files inside `/db`

## Run the project

```bash
docker compose up --build
```

API URL:

```txt
http://localhost:4000/api/
```

Mongo Express URL:

```txt
http://localhost:8081
```

Default Mongo Express login:

```txt
username: admin
password: admin123
```

## Use custom secrets

Copy the Docker env example:

```bash
cp .env.docker.example .env
```

Then update the values inside `.env`.

## Seed database from `/db` JSON files

The seed service is optional so it does not overwrite your database every time.

Run seed with:

```bash
docker compose --profile seed up mongo-seed
```

Or run full stack with seeding enabled:

```bash
docker compose --profile seed up --build
```

The seed service imports non-empty JSON files from `/db` into MongoDB using the file name as the collection name.

## Stop containers

```bash
docker compose down
```

## Stop and delete MongoDB volume/data

```bash
docker compose down -v
```


## Complete eCommerce Seeder

A full app-level seeder is included in `scripts/seed.js`.

Local:

```bash
npm run seed:fresh
```

Docker:

```bash
docker compose --profile app-seed up --build app-seed
```

Demo credentials:

```txt
Admin : admin@d2c.local / Admin@123456
Seller: seller@d2c.local / Seller@123456
User  : customer@d2c.local / User@123456
```

See `SEEDER_README.md` for the full seeded module list.
