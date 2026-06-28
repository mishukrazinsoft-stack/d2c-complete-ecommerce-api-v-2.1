# D2C Complete eCommerce REST API

A complete Node.js, Express and MongoDB REST API for a D2C / marketplace-style eCommerce backend.

This project includes authentication, catalog management, product variants, stock movement, cart, checkout, orders, payments, reviews, returns, refunds, invoices, notifications, seller wallet and Postman API testing support.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Requirements](#requirements)
- [Environment Setup](#environment-setup)
- [Run Locally](#run-locally)
- [Run with Docker](#run-with-docker)
- [Database Seeder](#database-seeder)
- [Demo Login Credentials](#demo-login-credentials)
- [Postman API Testing](#postman-api-testing)
- [API Base URL](#api-base-url)
- [Main API Modules](#main-api-modules)
- [Customer Journey Flow](#customer-journey-flow)
- [Useful Scripts](#useful-scripts)
- [Troubleshooting](#troubleshooting)
- [Production Notes](#production-notes)

---

## Features

### Core System

- Admin, seller and customer authentication
- JWT-based protected APIs
- Role-based access for admin, seller and user
- MongoDB/Mongoose database layer
- Express REST API structure
- Central error handling
- CORS support
- Docker and Docker Compose support
- Mongo Express database UI
- Postman collection and environment

### eCommerce Modules

- Brand management
- Category management
- Item management
- Product management
- Product Variant / SKU management
- Color and size management
- Inventory and stock management
- Stock movement ledger
- Shipping zones and shipping methods
- Coupon system
- Customer address book
- Cart system
- Checkout flow
- Order management
- Order status history
- Payment transaction records
- Wishlist
- Product review and rating
- Return request
- Refund management
- Invoice records
- Notifications
- Audit logs
- Seller wallet
- Seller payout request
- Media upload metadata
- Client/contact lead module
- Chat/OpenAI route placeholder

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express.js | API framework |
| MongoDB | Database |
| Mongoose | ODM |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Multer | File upload |
| Docker | Containerization |
| Docker Compose | Multi-service local environment |
| Postman | API testing |

---

## Project Structure

```txt
.
├── app.js
├── package.json
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── .env.docker.example
├── .npmrc
├── Controllers/
├── Models/
├── routes/
├── middleware/
├── helper/
├── utils/
├── services/
├── config/
├── scripts/
│   ├── check-syntax.js
│   └── seed.js
├── postman/
│   ├── D2C.complete-ecommerce-api.postman_collection.json
│   └── D2C.complete-ecommerce-local.postman_environment.json
├── uploads/
├── db/
├── FIX_REPORT.md
├── COMPLETE_ECOMMERCE_REPORT.md
├── SEEDER_README.md
├── README_RUN.md
└── README_DOCKER.md
```

---

## Requirements

For local run:

- Node.js 18 or newer recommended
- npm
- MongoDB running locally

For Docker run:

- Docker Desktop
- Docker Compose v2

---

## Environment Setup

Create a `.env` file in the project root.

You can copy from `.env.example`:

```bash
cp .env.example .env
```

For Windows CMD:

```bash
copy .env.example .env
```

Example local `.env`:

```env
PORT=4000
DB_CONNECT=mongodb://127.0.0.1:27017/d2c_rest_api

ADMIN_PASSWORD_SECRET=replace_with_strong_admin_secret
USER_PASSWORD_SECRET=replace_with_strong_user_secret
SELLER_PASSWORD_SECRET=replace_with_strong_seller_secret

CORS_ORIGIN=*
OPENAI_API_KEY=
NODE_ENV=development
```

> Important: For local `npm run dev`, `DB_CONNECT` should use `127.0.0.1`. For Docker, it should use the Docker service name `mongo`.

Docker connection string:

```env
DB_CONNECT=mongodb://mongo:27017/d2c_rest_api
```

---

## Run Locally

Make sure MongoDB is already running on your machine.

Then run:

```bash
npm config set registry https://registry.npmjs.org/
npm install
npm run dev
```

API will run at:

```txt
http://localhost:4000/api/
```

---

## Run with Docker

Build and start all services:

```bash
docker compose up --build
```

Services:

| Service | URL / Port |
|---|---|
| API | http://localhost:4000/api/ |
| MongoDB | localhost:27017 |
| Mongo Express | http://localhost:8081 |

Default Mongo Express credentials:

```txt
Username: admin
Password: admin123
```

Stop containers:

```bash
docker compose down
```

Stop containers and remove volumes:

```bash
docker compose down -v
```

---

## Database Seeder

A complete application-level seeder is available at:

```txt
scripts/seed.js
```

It creates demo data for the full eCommerce journey.

### Run Seeder Locally

```bash
npm run seed:fresh
```

Destroy seeded data:

```bash
npm run seed:destroy
```

### Run Seeder with Docker

Start MongoDB first:

```bash
docker compose up -d mongo
```

Run the application seeder:

```bash
docker compose --profile app-seed up --build app-seed
```

Then start the API:

```bash
docker compose up --build
```

> Use `app-seed` for complete eCommerce demo data. The `mongo-seed` profile is only for importing old JSON files from the `/db` folder.

---

## Demo Login Credentials

After running the seeder, use these accounts:

```txt
Admin : admin@d2c.local / Admin@123456
Seller: seller@d2c.local / Seller@123456
User  : customer@d2c.local / User@123456
```

---

## Postman API Testing

Import both files into Postman:

```txt
postman/D2C.complete-ecommerce-api.postman_collection.json
postman/D2C.complete-ecommerce-local.postman_environment.json
```

Then select the environment from the top-right dropdown:

```txt
D2C Complete Ecommerce Local
```

Make sure the environment variable is set:

```txt
base_url = http://localhost:4000
```

The Postman collection includes auto token saving after login for:

```txt
admin_token
seller_token
user_token
```

Recommended Postman testing order:

```txt
01 - Auth
02 - Catalog Setup
03 - Product Variant and Stock
04 - Shipping and Coupon
05 - Customer Address
06 - Cart
07 - Checkout and Order Journey
08 - Payment
09 - Wishlist and Reviews
10 - Return and Refund
11 - Invoice and Notification
12 - Seller Wallet and Payout
13 - Media Upload
14 - Admin / Operations
15 - Legacy / Existing APIs
```

---

## API Base URL

```txt
http://localhost:4000/api
```

Health/root endpoint:

```http
GET /api/
```

Expected response:

```json
{
  "success": true,
  "message": "Welcome to D2C API"
}
```

---

## Main API Modules

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/admins/signin` | Public |
| POST | `/api/admins/register` | Public |
| GET | `/api/admins/me` | Admin |
| POST | `/api/users/signin` | Public |
| POST | `/api/users/register` | Public |
| GET | `/api/users/me` | User |
| POST | `/api/sellers/signin` | Public |
| POST | `/api/sellers/register` | Public |
| GET | `/api/sellers/me` | Seller |

### Catalog

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/brands` | Public |
| POST | `/api/brands` | Seller |
| GET | `/api/categories` | Public |
| POST | `/api/categories` | Seller |
| GET | `/api/items` | Public |
| POST | `/api/items` | Admin / Seller |
| GET | `/api/products` | Public |
| POST | `/api/products` | Admin / Seller |
| GET | `/api/product-variants` | Public |
| POST | `/api/product-variants` | Admin / Seller |
| PATCH | `/api/product-variants/:id/stock` | Admin / Seller |

### Customer Journey

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/addresses/my` | User |
| POST | `/api/addresses` | User |
| GET | `/api/carts` | User |
| POST | `/api/carts/items` | User |
| PUT | `/api/carts/items/:itemId` | User |
| DELETE | `/api/carts/items/:itemId` | User |
| POST | `/api/carts/coupon` | User |
| POST | `/api/checkout/summary` | User |
| POST | `/api/checkout/place-order` | User |
| GET | `/api/orders/my` | User |
| GET | `/api/orders/:id` | Admin / Seller / User |
| POST | `/api/payments/transactions` | User / Admin |
| POST | `/api/payments/verify` | User / Admin |

### Order Operations

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/orders` | Admin |
| GET | `/api/orders/seller` | Seller |
| PUT | `/api/orders/:id` | Admin / Seller |
| PATCH | `/api/order-status/:orderId` | Admin / Seller |
| GET | `/api/order-status/:orderId` | Admin / Seller / User |

### Shipping and Coupon

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/shipping/zones` | Public |
| POST | `/api/shipping/zones` | Admin |
| GET | `/api/shipping/methods` | Public |
| POST | `/api/shipping/methods` | Admin |
| POST | `/api/coupons/validate` | User |
| POST | `/api/coupons` | Admin / Seller |
| GET | `/api/coupons` | Admin / Seller |

### Reviews and Wishlist

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/wishlists` | User |
| POST | `/api/wishlists` | User |
| DELETE | `/api/wishlists/:itemId` | User |
| POST | `/api/reviews` | User |
| GET | `/api/reviews/product/:productId` | Public |
| PATCH | `/api/reviews/:id/status` | Admin / Seller |

### Return, Refund and Invoice

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/returns` | User |
| GET | `/api/returns/my` | User |
| GET | `/api/returns` | Admin / Seller |
| PATCH | `/api/returns/:id/status` | Admin / Seller |
| POST | `/api/refunds` | User / Admin |
| GET | `/api/refunds` | User / Admin |
| PATCH | `/api/refunds/:id/status` | Admin |
| POST | `/api/invoices/order/:orderId` | Admin |
| GET | `/api/invoices` | Admin / User |

### Admin, Seller and Operations

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/notifications/my` | Admin / Seller / User |
| POST | `/api/notifications` | Admin |
| PATCH | `/api/notifications/:id/read` | Admin / Seller / User |
| GET | `/api/audit-logs` | Admin |
| GET | `/api/seller-wallets/my` | Seller |
| POST | `/api/seller-wallets/payouts` | Seller |
| GET | `/api/seller-wallets/payouts` | Admin / Seller |
| PATCH | `/api/seller-wallets/payouts/:id/status` | Admin |
| POST | `/api/media/upload` | Admin / Seller / User |

---

## Customer Journey Flow

A real customer journey in this API follows this order:

```txt
Register/Login
    ↓
Browse Products
    ↓
Select Product Variant/SKU
    ↓
Add to Cart
    ↓
Apply Coupon
    ↓
Add Shipping Address
    ↓
Checkout Summary
    ↓
Place Order
    ↓
Create / Verify Payment Transaction
    ↓
Update Order Status
    ↓
Generate Invoice
    ↓
Review Product
    ↓
Return / Refund if needed
```

---

## Useful Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with nodemon |
| `npm start` | Start production server |
| `npm run check` | Check JavaScript syntax |
| `npm run seed` | Run seeder without fresh destroy mode |
| `npm run seed:fresh` | Clear demo data and seed fresh data |
| `npm run seed:destroy` | Remove seeded demo data |
| `npm run docker:seed` | Run Docker app-level seeder |

---

## Troubleshooting

### `DB_CONNECT is missing from environment variables`

Create a `.env` file in the project root and add:

```env
DB_CONNECT=mongodb://127.0.0.1:27017/d2c_rest_api
```

Then restart:

```bash
npm run dev
```

### `npm install` timeout or internal registry URL error

Run:

```bash
npm config set registry https://registry.npmjs.org/
npm cache clean --force
```

For Windows CMD:

```cmd
rmdir /s /q node_modules 2>nul
del package-lock.json 2>nul
npm install
```

### Docker Compose duplicate `volumes` error

Use the updated `docker-compose.yml` from this package. It has only one top-level `volumes:` block.

### API starts but database does not connect locally

Check that MongoDB is running locally:

```txt
mongodb://127.0.0.1:27017
```

If using Docker, use:

```txt
mongodb://mongo:27017/d2c_rest_api
```

### `punycode` deprecation warning

This warning comes from a dependency chain and does not stop the API. The app can still run.

---

## Production Notes

Before production deployment:

- Replace all JWT secrets with strong values
- Do not use development `.env` secrets
- Use a secure MongoDB database with authentication enabled
- Restrict `CORS_ORIGIN` to your real frontend domain
- Add request validation using Joi, Zod or express-validator
- Add rate limiting
- Add Helmet security middleware
- Add proper email/SMS provider
- Replace simulated payment flow with a real gateway integration
- Move media storage from local disk to S3, Cloudinary or another storage provider
- Add logging and monitoring
- Review all admin/seller permission rules
- Add automated tests before production use

---

## Notes

This backend now supports the main eCommerce customer journey and marketplace flow, but payment gateway and shipping courier integrations are currently simulation-ready modules. For live business use, connect them to real providers and add provider webhook verification.
