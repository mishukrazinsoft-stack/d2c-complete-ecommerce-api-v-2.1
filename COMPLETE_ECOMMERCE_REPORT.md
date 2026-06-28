# Complete eCommerce Service Upgrade

This project has been extended from a starter D2C REST API into a fuller eCommerce backend that supports the real customer journey:

```txt
Browse Product -> Select Variant/SKU -> Add to Cart -> Checkout Summary -> Place Order -> Payment Transaction -> Order Status History -> Invoice -> Review -> Return/Refund
```

## New core modules added

1. Cart module
2. Address book module
3. Checkout module
4. Payment transaction module
5. Order status history module
6. Product variant / SKU module
7. Stock movement ledger module
8. Coupon / promotion module
9. Review module
10. Wishlist module
11. Return request module
12. Refund module
13. Notification module
14. Invoice module
15. Audit log module
16. Seller wallet and payout module
17. Media/file upload module
18. Shipping zone and shipping method module

## New models added

```txt
Address
ProductVariant
Cart
StockMovement
PaymentTransaction
OrderStatusHistory
Coupon
Review
Wishlist
Refund
ReturnRequest
Notification
Invoice
AuditLog
SellerWallet
SellerPayout
MediaFile
ShippingZone
ShippingMethod
```

## Updated existing model

`Order` was upgraded with:

```txt
orderNumber
variant/SKU order items
billingAddress
shippingMethod
status
paymentStatus
couponCode
discountPrice
currency
trackingNumber
courierName
expectedDeliveryDate
cancellation data
```

## Important API endpoints

### Product variants / SKU

```txt
POST   /api/product-variants
GET    /api/product-variants
GET    /api/product-variants/:id
PUT    /api/product-variants/:id
PATCH  /api/product-variants/:id/stock
DELETE /api/product-variants/:id
```

### Cart

```txt
GET    /api/carts
POST   /api/carts/items
PUT    /api/carts/items/:itemId
DELETE /api/carts/items/:itemId
POST   /api/carts/coupon
DELETE /api/carts/coupon
DELETE /api/carts
```

### Checkout

```txt
POST /api/checkout/summary
POST /api/checkout/place-order
```

### Payments

```txt
POST /api/payments/transactions
POST /api/payments/verify
GET  /api/payments/transactions
GET  /api/payments/transactions/:id
```

### Order status history

```txt
GET   /api/order-status/:orderId
PATCH /api/order-status/:orderId
```

### Addresses

```txt
POST   /api/addresses
GET    /api/addresses/my
GET    /api/addresses
GET    /api/addresses/:id
PUT    /api/addresses/:id
DELETE /api/addresses/:id
```

### Coupons

```txt
POST   /api/coupons/validate
POST   /api/coupons
GET    /api/coupons
GET    /api/coupons/:id
PUT    /api/coupons/:id
DELETE /api/coupons/:id
```

### Wishlist

```txt
GET    /api/wishlists
POST   /api/wishlists
DELETE /api/wishlists/:itemId
DELETE /api/wishlists
```

### Reviews

```txt
POST   /api/reviews
GET    /api/reviews/my
GET    /api/reviews/product/:productId
GET    /api/reviews
PATCH  /api/reviews/:id/status
DELETE /api/reviews/:id
```

### Returns and refunds

```txt
POST  /api/returns
GET   /api/returns/my
GET   /api/returns
PATCH /api/returns/:id/status

POST  /api/refunds
GET   /api/refunds
PATCH /api/refunds/:id/status
```

### Invoices

```txt
POST /api/invoices/order/:orderId
GET  /api/invoices
GET  /api/invoices/:id
```

### Notifications

```txt
GET   /api/notifications/my
POST  /api/notifications
PATCH /api/notifications/:id/read
PATCH /api/notifications/read-all
```

### Seller wallet and payout

```txt
GET   /api/seller-wallets/my
GET   /api/seller-wallets
POST  /api/seller-wallets/payouts
GET   /api/seller-wallets/payouts
PATCH /api/seller-wallets/payouts/:id/status
```

### Media upload

```txt
POST /api/media/upload
GET  /api/media
```

Upload field name: `file`.

### Shipping

```txt
GET  /api/shipping/zones
POST /api/shipping/zones
GET  /api/shipping/methods
POST /api/shipping/methods
PUT  /api/shipping/methods/:id
```

### Audit logs

```txt
GET /api/audit-logs
```

## Example customer journey

1. Admin/seller creates a product.
2. Admin/seller creates variants/SKUs with stock.
3. User adds product variant to cart.
4. User applies coupon if available.
5. User creates/selects address.
6. User calls checkout summary.
7. User places order.
8. API creates order, payment transaction, stock movement, invoice, notifications, and audit log.
9. Admin/seller updates order status.
10. User can review delivered products.
11. User can request return/refund.

## Notes

- Payment gateway implementation is gateway-ready but uses a generic transaction/verify API. You still need to connect a real provider such as Stripe, SSLCommerz, bKash, Nagad, PayPal, etc.
- PDF invoice generation is not included; the invoice data model/API is ready for PDF rendering later.
- Upload uses local storage through Multer. For production, move uploads to S3/Cloudinary or another object storage provider.
- Existing old endpoints are preserved to avoid breaking previous frontend/API tests.


## Postman API Test Collection

The Postman collection was updated for the complete eCommerce API.

Files:

- `postman/D2C.complete-ecommerce-api.postman_collection.json`
- `postman/D2C.complete-ecommerce-local.postman_environment.json`
- `D2C.node.app.postman_collection.json` at the project root also points to the updated complete collection.

Recommended test order:

1. Run `01 - Auth` to register/login admin, user, and seller. Tokens are saved automatically.
2. Run `02 - Catalog Setup` to create brand, category, item, and product.
3. Run `03 - Product Variant and Stock` to create SKU/variant and stock ledger.
4. Run `04 - Shipping and Coupon`.
5. Run `05 - Customer Address`.
6. Run `06 - Cart` and `07 - Checkout and Order Journey`.
7. Continue with payment, review, return/refund, invoice, notification, seller wallet, and media folders.
