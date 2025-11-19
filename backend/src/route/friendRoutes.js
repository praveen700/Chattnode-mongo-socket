
const express = require("express");
module.exports = (app) => {
    const { sendFriendRequest, acceptFriendRequest, getFriendsList, getSuggestions } = require("../controller/friendController");

    const router = express.Router();

    router.post("/send-friend-request", sendFriendRequest);
    router.put("/send-friend-request/accept/:id", acceptFriendRequest);
    router.get("/send-friend-request/:userId", getFriendsList);
    router.get("/send-friend-request/suggestions/:userId", getSuggestions);


    app.use("/api", router);
};



