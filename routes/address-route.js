const express = require("express");
const router = express.Router();
const Address = require("../Controllers/AddressController");
const { isUser } = require("../middleware/user");
const { isAdmin } = require("../middleware/auth");
const { auth } = require("../middleware/multi-auth-combo");

router.post("/", isUser, Address.create);
router.get("/my", isUser, Address.myAddresses);
router.get("/", isAdmin, Address.findAll);
router.get("/:id", auth(["admin", "user"]), Address.findOne);
router.put("/:id", auth(["admin", "user"]), Address.update);
router.delete("/:id", auth(["admin", "user"]), Address.delete);

module.exports = router;
