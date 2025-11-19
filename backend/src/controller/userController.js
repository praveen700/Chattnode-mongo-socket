const mongoose = require("mongoose");
const User = require("../model/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();


exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password"); // Exclude password field for security
        res.status(200).json({ success: true, count: users.length, data: users });
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
};

exports.getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).populate("followers following posts");
        if (!user) return res.status(404).json({ message: "User not found" });

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createUser = async (req, res) => {
    try {

        const existingUser = await User.findOne({
            $or: [
                { email: req.body.email },
                { mobileNumber: req.body.mobileNumber }
            ]
        });

        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }
        const hashedPassword = await bcrypt.hash(req.body.password, 10);

        const user = new User({
            username: req.body.username,
            email: req.body.email,
            mobileNumber: req.body.mobileNumber,
            password: hashedPassword,
            profilePic: req.body.profilePic || "",
            bio: req.body.bio || "",
            followers: req.body.followers || [],
            following: req.body.following || [],
            posts: req.body.posts || [],
            role: req.body.role || "user",
        });

        await user.save();
        const token = jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

        res.status(201).json({ token, user });
    } catch (error) {

        res.status(500).json({ message: error.message });
    }
};


exports.followUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const currentUser = req.user.userId;

        if (currentUser === userId) return res.status(400).json({ message: "You can't follow yourself!" });

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found!" });

        if (user.followers.includes(currentUser)) {
            return res.status(400).json({ message: "Already following!" });
        }

        user.followers.push(currentUser);
        await user.save();

        await User.findByIdAndUpdate(currentUser, { $push: { following: userId } });

        res.json({ message: "User followed!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.unfollowUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const currentUser = req.user.userId;

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found!" });

        user.followers = user.followers.filter(id => id.toString() !== currentUser);
        await user.save();

        await User.findByIdAndUpdate(currentUser, { $pull: { following: userId } });

        res.json({ message: "User unfollowed!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// 



