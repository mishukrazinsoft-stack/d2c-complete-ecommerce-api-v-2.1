const express = require("express");
const router = express.Router();
const Media = require("../Controllers/MediaController");
const { auth } = require("../middleware/multi-auth-combo");

router.post("/upload", auth(["admin", "seller", "user"]), Media.uploadSingle, Media.saveUploaded);
router.get("/", auth(["admin", "seller", "user"]), Media.findAll);

module.exports = router;
