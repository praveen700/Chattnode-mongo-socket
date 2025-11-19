module.exports = (app) => {
    const { loginUser, protect, roleMiddleware } = require("../controller/authController");

    const user = require("../controller/userController.js");


    const router = require("express").Router();

    router.post("/login", loginUser);
    router.post("/register-user", user.createUser);
    router.get("/register-user", user.getAllUsers);
    router.get("/register-user/:id", user.getUser);
    router.put("/:userId/follow", protect, user.followUser);
    router.put("/:userId/unfollow", protect, user.unfollowUser);
    // router.delete("/delete/:id", authMiddleware, roleMiddleware(["admin"]), deleteUser); // Only admins can delete users


    app.use("/api", router);
};









