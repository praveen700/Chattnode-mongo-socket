
const express = require("express");
module.exports = (app) => {
    const { createNotification, getNotifications, markAsRead } = require("../controller/notificationController");

    const router = express.Router();

    router.post("/send-notification", createNotification);
    router.get("/notification/:userId", getNotifications);
    router.put("/notification/status/:id", markAsRead);

    app.use("/api", router);
};