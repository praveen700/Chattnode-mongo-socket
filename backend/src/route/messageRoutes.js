
const express = require("express");
module.exports = (app) => {
    const { sendMessage, getMessages } = require("../controller/messageController");
    const { protect } = require("../controller/authController");

    const router = express.Router();

    router.post("/messages", protect, sendMessage);
    router.get("/messages/:userId", protect, getMessages);

    app.use("/api", router);
};




