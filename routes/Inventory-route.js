const express = require("express");
const InventoryRouter = express.Router();
const Inventory = require("../Controllers/InventoryController");
const { auth } = require("../middleware/multi-auth-combo");

InventoryRouter.get("/", Inventory.findAll);
InventoryRouter.get("/:productIvId", Inventory.findOne);
InventoryRouter.post("/", auth(["admin", "seller"]), Inventory.create);
InventoryRouter.post("/itration", auth(["admin", "seller"]), Inventory.itration);
InventoryRouter.post("/iteration", auth(["admin", "seller"]), Inventory.itration);
InventoryRouter.put("/:productIvId", auth(["admin", "seller"]), Inventory.update);
InventoryRouter.delete("/:productIvId", auth(["admin", "seller"]), Inventory.delete);

module.exports = InventoryRouter;
