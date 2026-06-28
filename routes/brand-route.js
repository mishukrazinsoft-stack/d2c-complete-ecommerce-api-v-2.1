const express = require("express");
const BrandRouter = express.Router();
const Brand = require("../Controllers/BrandController");
const { isAdmin } = require("../middleware/auth");
const { isSeller } = require("../middleware/seller");
const { auth } = require("../middleware/multi-auth-combo");

BrandRouter.get("/test", (req, res) => res.send("this is brand route!"));

BrandRouter.get("/", Brand.findAll);
BrandRouter.get("/:brandId", Brand.findOne);
BrandRouter.post("/", isSeller, Brand.create);
BrandRouter.put("/:brandId", auth(["admin", "seller"]), Brand.update);
BrandRouter.delete("/:brandId", auth(["admin", "seller"]), Brand.delete);

module.exports = BrandRouter;
