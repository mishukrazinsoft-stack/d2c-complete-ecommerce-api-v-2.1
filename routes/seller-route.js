const express = require("express");
const SellerRoute = express.Router();
const Seller = require("../Controllers/SellerController");
const { isSeller } = require("../middleware/seller");
const { isAdmin } = require("../middleware/auth");
const { auth } = require("../middleware/multi-auth-combo");

SellerRoute.get("/test", (req, res) => res.send("this is seller test route!"));

SellerRoute.post("/signin", Seller.signin);
SellerRoute.post("/register", Seller.register);

SellerRoute.get("/me", isSeller, Seller.me);
SellerRoute.get("/me/with-multi-auth", auth(["seller"]), Seller.me);
SellerRoute.put("/", isSeller, Seller.update);
SellerRoute.put("/update-password", isSeller, Seller.updatePassword);

SellerRoute.get("/", isAdmin, Seller.findAll);

module.exports = SellerRoute;
