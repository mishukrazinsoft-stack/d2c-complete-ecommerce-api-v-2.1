# D2C REST API Fix Report

## Main fixes applied

- Added CORS and URL-encoded body parsing in `app.js`.
- Loaded `.env` before requiring route/controller files.
- Mounted missing `/api/orders` route.
- Added `/api/colors` and `/api/sizes` routes with missing models.
- Fixed `Models/Order.js` from ES module export to CommonJS.
- Rebuilt `OrderController` so create/update/list/delete APIs no longer crash from undefined variables.
- Fixed user JWT verification to use `USER_PASSWORD_SECRET`.
- Added seller-specific JWT secret support with `SELLER_PASSWORD_SECRET`, falling back to admin secret.
- Fixed user role casing from `User` to `user`.
- Hid passwords from API responses using `select: false` and JSON transforms.
- Updated login controllers to select password only during sign in.
- Added password hashing guard so password is not re-hashed on every save unless changed.
- Fixed seller password update route to require seller authentication.
- Fixed user update route so it only requires user authentication instead of both admin and user tokens.
- Fixed product controller/model mismatch by mapping request fields to `details`, `pCategory`, and `image` correctly.
- Fixed product update ReferenceError for `featureImage`.
- Fixed inventory delete undefined variable bug.
- Fixed inventory combination/SKU generation bugs.
- Fixed category parent category checks and category tree generation.
- Fixed missing `Color` and `Size` models.
- Removed hardcoded OpenAI key from experimental `newChatController` and disabled that unsafe controller.
- Added `scripts/check-syntax.js` and `npm run check`.
- Cleaned many unsafe request body/password logs from auth controllers.

## Run

```bash
npm install
cp example.env .env
npm run dev
```

## Required `.env`

```env
PORT=4000
DB_CONNECT=mongodb://127.0.0.1:27017/d2c_rest_api
ADMIN_PASSWORD_SECRET=replace_with_strong_admin_secret
USER_PASSWORD_SECRET=replace_with_strong_user_secret
SELLER_PASSWORD_SECRET=replace_with_strong_seller_secret
CORS_ORIGIN=*
OPENAI_API_KEY=
```

## Notes

This keeps the original folder structure to avoid breaking the existing project style. For production, the next improvement should be request validation middleware, ownership checks for seller/product/order updates, pagination, and upload handling for images.

## Docker files added

Added Docker support:

- `Dockerfile`
- `.dockerignore`
- `docker-compose.yml`
- `.env.docker.example`
- `README_DOCKER.md`

Services included:

- `api` on port `4000`
- `mongo` on port `27017`
- `mongo-express` on port `8081`
- optional `mongo-seed` profile for importing `/db/*.json`

Run:

```bash
docker compose up --build
```

Optional seed:

```bash
docker compose --profile seed up mongo-seed
```
