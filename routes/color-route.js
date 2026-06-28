const express = require("express");
const ColorRouter = express.Router();
const Color = require("../Controllers/ColorController");
const { isAdmin } = require("../middleware/auth");

ColorRouter.get("/", Color.findAll);
ColorRouter.get("/:colorId", Color.findOne);
ColorRouter.post("/", isAdmin, Color.create);
ColorRouter.put("/:colorId", isAdmin, Color.update);
ColorRouter.delete("/:colorId", isAdmin, Color.delete);

module.exports = ColorRouter;
