const express = require("express");
const SizeRouter = express.Router();
const Size = require("../Controllers/SizeController");
const { isAdmin } = require("../middleware/auth");

SizeRouter.get("/", Size.findAll);
SizeRouter.get("/:sizeId", Size.findOne);
SizeRouter.post("/", isAdmin, Size.create);
SizeRouter.put("/:sizeId", isAdmin, Size.update);
SizeRouter.delete("/:sizeId", isAdmin, Size.delete);

module.exports = SizeRouter;
