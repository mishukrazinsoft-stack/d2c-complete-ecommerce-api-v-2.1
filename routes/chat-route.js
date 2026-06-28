const express = require("express");
const ChatRoute = express.Router();

const Chat = require("../Controllers/ChatController");

// Routes
// GET() ->fetching data
// Post() -> sending data,
// Put() -> updating data,
// Delete() -> deleting data

ChatRoute.get("/", (req, res) => res.send("this is chat route!"));
// ChatRoute.get('/get-all', (req, res) => res.send('this is client route for all data!'))

ChatRoute.post("/send", Chat.create);
ChatRoute.post("/update/:conversationId", Chat.update);

// Retrieve all messages
//router-exports-form-route-namespaces
module.exports = ChatRoute;
