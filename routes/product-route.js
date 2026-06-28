const express = require("express");
const ProductRouter = express.Router();
const Product = require("../Controllers/ProductController");
const { auth } = require("../middleware/multi-auth-combo");

ProductRouter.get("/", Product.findAll);
ProductRouter.get("/:productId", Product.findOne);
ProductRouter.post("/", auth(["admin", "seller"]), Product.create);
ProductRouter.put("/:productId", auth(["admin", "seller"]), Product.update);
ProductRouter.delete("/:productId", auth(["admin", "seller"]), Product.delete);

module.exports = ProductRouter;
