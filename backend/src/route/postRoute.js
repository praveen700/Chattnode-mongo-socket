const express = require("express");
module.exports = (app) => {
    const { createPost, getPosts, likePost, unlikePost } = require("../controller/postController");
    const { protect, roleMiddleware } = require("../controller/authController");

    const router = express.Router();

    router.post("/create-posts", protect, roleMiddleware(["user", "admin"]), createPost);
    router.patch("/posts/:postId/like", protect, roleMiddleware(["user", "admin"]), likePost);
    router.patch("/posts/:postId/unlike", protect, roleMiddleware(["user", "admin"]), unlikePost);
    router.get("/get-posts", protect, roleMiddleware(["user", "admin"]), getPosts);

    app.use("/api", router);
};




