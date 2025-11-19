
const express = require("express");
module.exports = (app) => {
    const { addComment, getCommentsByPost, deleteComment } = require("../controller/commentController");

    const router = express.Router();

    router.post("/add-comments", addComment);
    router.get("/comments/:postId", getCommentsByPost);
    router.delete("comments/:id", deleteComment);

    app.use("/api", router);
};