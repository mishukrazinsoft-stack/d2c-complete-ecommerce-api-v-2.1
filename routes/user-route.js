const express = require("express");
const UserRoute = express.Router();
const User = require("../Controllers/UserController");
const { isUser } = require("../middleware/user");
const { isAdmin } = require("../middleware/auth");

UserRoute.get("/test", (req, res) => res.send("this is User test route!"));

UserRoute.post("/signin", User.signin);
UserRoute.post("/register", User.register);

UserRoute.get("/me", isUser, User.me);
UserRoute.put("/update", isUser, User.update);
UserRoute.put("/update-password", isUser, User.updatePassword);

UserRoute.get("/get", isAdmin, User.findAll);
UserRoute.put("/:id/role", isAdmin, User.assignRole);

module.exports = UserRoute;
