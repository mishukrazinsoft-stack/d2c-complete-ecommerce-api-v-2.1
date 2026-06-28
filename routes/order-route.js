const express = require("express");
const OrderRouter = express.Router();
const Order = require("../Controllers/OrderController");
const { isUser } = require("../middleware/user");
const { isSeller } = require("../middleware/seller");
const { isAdmin } = require("../middleware/auth");
const { auth } = require("../middleware/multi-auth-combo");

OrderRouter.post("/", isUser, Order.create);
OrderRouter.get("/my", isUser, Order.findMyOrders);
OrderRouter.get("/seller", isSeller, Order.findBySeller);
OrderRouter.get("/seller/:id", isAdmin, Order.findBySellerId);
OrderRouter.get("/brand/:id", auth(["admin", "seller"]), Order.findByBrandId);
OrderRouter.get("/", isAdmin, Order.findAll);
OrderRouter.get("/:id", auth(["admin", "seller", "user"]), Order.findOne);
OrderRouter.put("/:id", auth(["admin", "seller"]), Order.update);
OrderRouter.delete("/:id", isAdmin, Order.delete);

module.exports = OrderRouter;
