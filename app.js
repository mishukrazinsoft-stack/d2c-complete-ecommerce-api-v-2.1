const express = require("express");
const path = require("path");
const cors = require("cors");
const dotenv = require("dotenv");
const errorHandler = require("./middleware/errors");
const dbconnection = require("./config/db-config");

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

dbconnection();

app.get("/api/", (req, res) => {
  res.status(200).json({ success: true, message: "Welcome to D2C API" });
});

app.use("/api/admins", require("./routes/admin-route"));
app.use("/api/users", require("./routes/user-route"));
app.use("/api/sellers", require("./routes/seller-route"));
app.use("/api/brands", require("./routes/brand-route"));
app.use("/api/categories", require("./routes/category-route"));
app.use("/api/clients", require("./routes/client-route"));
app.use("/api/items", require("./routes/item-route"));
app.use("/api/products", require("./routes/product-route"));
app.use("/api/inventories", require("./routes/Inventory-route"));
app.use("/api/stocks", require("./routes/stock-route"));
app.use("/api/orders", require("./routes/order-route"));
app.use("/api/colors", require("./routes/color-route"));
app.use("/api/sizes", require("./routes/size-route"));
app.use("/api/chats", require("./routes/chat-route"));
app.use("/api/addresses", require("./routes/address-route"));
app.use("/api/carts", require("./routes/cart-route"));
app.use("/api/checkout", require("./routes/checkout-route"));
app.use("/api/payments", require("./routes/payment-route"));
app.use("/api/product-variants", require("./routes/product-variant-route"));
app.use("/api/stock-movements", require("./routes/stock-movement-route"));
app.use("/api/coupons", require("./routes/coupon-route"));
app.use("/api/reviews", require("./routes/review-route"));
app.use("/api/wishlists", require("./routes/wishlist-route"));
app.use("/api/returns", require("./routes/return-request-route"));
app.use("/api/refunds", require("./routes/refund-route"));
app.use("/api/notifications", require("./routes/notification-route"));
app.use("/api/invoices", require("./routes/invoice-route"));
app.use("/api/audit-logs", require("./routes/audit-log-route"));
app.use("/api/seller-wallets", require("./routes/seller-wallet-route"));
app.use("/api/media", require("./routes/media-route"));
app.use("/api/shipping", require("./routes/shipping-route"));
app.use("/api/order-status", require("./routes/order-status-route"));

app.use((req, res) => {
  res.status(404).json({ success: false, status: 404, message: "Route not found" });
});

app.use(errorHandler);

app.listen(port, () => console.log(`App listening on port ${port}!`));

module.exports = app;
