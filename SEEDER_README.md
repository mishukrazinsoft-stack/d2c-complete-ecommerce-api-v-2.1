# Complete eCommerce Seeder

This project now includes a full application-level seeder for the complete D2C eCommerce API.

## What the seeder creates

The seeder creates demo data for the full customer journey:

- Admin, seller and customer accounts
- Contact/client lead
- Brand, categories, colors and sizes
- Items, inventory and stock
- Products and Product Variant/SKU records
- Stock Movement ledger records
- Shipping zones and shipping methods
- Coupons
- User shipping and billing addresses
- Active customer cart
- Delivered order and pending order
- Payment transactions
- Order status history
- Wishlist
- Product review
- Return request and refund
- Invoice
- Notifications
- Audit logs
- Seller wallet and seller payout
- Media file metadata

## Demo credentials

```txt
Admin : admin@d2c.local / Admin@123456
Seller: seller@d2c.local / Seller@123456
User  : customer@d2c.local / User@123456
```

## Local seeding

Make sure MongoDB is running locally and `.env` has:

```env
DB_CONNECT=mongodb://127.0.0.1:27017/d2c_rest_api
ADMIN_PASSWORD_SECRET=admin_secret_123456_change_me
USER_PASSWORD_SECRET=user_secret_123456_change_me
SELLER_PASSWORD_SECRET=seller_secret_123456_change_me
```

Then run:

```bash
npm install
npm run seed:fresh
```

`seed:fresh` deletes existing demo eCommerce collections first, then creates fresh data.

## Destroy seed data

```bash
npm run seed:destroy
```

## Docker seeding

Start MongoDB first:

```bash
docker compose up -d mongo
```

Run the full application seeder:

```bash
docker compose --profile app-seed up --build app-seed
```

Then start the API:

```bash
docker compose up --build
```

## Notes

- `mongo-seed` is still available for the older JSON files in `/db`.
- For the complete eCommerce demo data, use `app-seed`, not `mongo-seed`.
- The seeder is idempotent when using `npm run seed:fresh` because it clears the relevant collections first.
