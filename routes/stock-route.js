const express = require("express");
const StockRouter = express.Router();
const Stock = require("../Controllers/StockController");
const { auth } = require("../middleware/multi-auth-combo");

StockRouter.get("/", Stock.findAll);
StockRouter.get("/:stockId", Stock.findOne);
StockRouter.post("/", auth(["admin", "seller"]), Stock.create);
StockRouter.put("/:stockId", auth(["admin", "seller"]), Stock.update);
StockRouter.delete("/:stockId", auth(["admin", "seller"]), Stock.delete);

module.exports = StockRouter;
