const express = require("express");
const ItemRouter = express.Router();
const Item = require("../Controllers/ItemController");
const { auth } = require("../middleware/multi-auth-combo");

ItemRouter.get("/get-all", (req, res) => res.send("this is items route for all data!"));
ItemRouter.get("/category/:id", Item.findByCategoryId);
ItemRouter.get("/", Item.findAll);
ItemRouter.get("/:itemId", Item.findOne);
ItemRouter.post("/", auth(["admin", "seller"]), Item.create);
ItemRouter.put("/:itemId", auth(["admin", "seller"]), Item.update);
ItemRouter.delete("/:itemId", auth(["admin", "seller"]), Item.delete);

module.exports = ItemRouter;
