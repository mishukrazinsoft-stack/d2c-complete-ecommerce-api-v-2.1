const express = require("express");
const CategoryRouter = express.Router();
const Category = require("../Controllers/CategoryController");
const { isSeller } = require("../middleware/seller");
const { auth } = require("../middleware/multi-auth-combo");

CategoryRouter.get("/get-all", (req, res) => res.send("this is category route for all data!"));

CategoryRouter.get("/", Category.findAll);
CategoryRouter.get("/seller", isSeller, Category.findBySeller);
CategoryRouter.get("/seller/:id", Category.findBySellerId);
CategoryRouter.get("/brand", Category.findByBrand);
CategoryRouter.get("/brand/:id", Category.findByBrandId);
CategoryRouter.get("/all/brand/:id", Category.catSubCatByBrandId);
CategoryRouter.get("/:categoryId", Category.findOne);

CategoryRouter.post("/", isSeller, Category.create);
CategoryRouter.put("/:categoryId", auth(["admin", "seller"]), Category.update);
CategoryRouter.delete("/:categoryId", auth(["admin", "seller"]), Category.delete);

module.exports = CategoryRouter;
