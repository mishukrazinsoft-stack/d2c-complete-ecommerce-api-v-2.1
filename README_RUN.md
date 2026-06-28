# D2C Complete eCommerce API - Run Guide

This package includes the full updated project with:

- All previous bug fixes
- Docker Compose fix
- NPM public registry fix
- Local `.env` for development
- `.env.example` and `.env.docker.example`
- Added eCommerce customer journey modules
- Updated Postman collection and environment

## Run locally

Make sure MongoDB is running on your machine at:

```txt
mongodb://127.0.0.1:27017
```

Then run:

```bash
npm config set registry https://registry.npmjs.org/
npm install
npm run dev
```

API base URL:

```txt
http://localhost:4000/api
```

## Run with Docker

```bash
docker compose up --build
```

API:

```txt
http://localhost:4000/api
```

Mongo Express:

```txt
http://localhost:8081
```

Default Mongo Express login from `.env.docker.example`:

```txt
username: admin
password: admin123
```

## Seed database

```bash
docker compose --profile seed up mongo-seed
```

## Postman files

Import these two files into Postman:

```txt
postman/D2C.complete-ecommerce-api.postman_collection.json
postman/D2C.complete-ecommerce-local.postman_environment.json
```

The collection includes the main customer journey:

```txt
Auth -> Catalog -> Variant/SKU -> Stock -> Shipping/Coupon -> Address -> Cart -> Checkout -> Payment -> Order Status -> Invoice -> Review -> Return/Refund
```

## Important notes

- The included `.env` uses dummy development secrets only.
- Replace all secrets before production.
- Payment APIs are transaction/status simulation endpoints, not a real gateway integration.
- Media upload is local-disk based by default. Use S3/Cloudinary for production.


## Complete eCommerce Seeder

A full app-level seeder is included in `scripts/seed.js`.

Local:

```bash
npm run seed:fresh
```

``` for run the application 
npm run dev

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
