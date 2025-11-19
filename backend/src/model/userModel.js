const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username: { type: String, required: [true, "Username is required"], unique: true, trim: true },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        trim: true,
        validate: {
            validator: function (email) {
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
            },
            message: "Invalid email format"
        }
    },
    mobileNumber: {
        type: String,
        required: [true, "Mobile number is required"],
        unique: true,
        trim: true,
        validate: {
            validator: function (number) {
                return /^[6-9]\d{9}$/.test(number); // 
            },
            message: "Invalid mobile number format (must be 10 digits, starting with 6-9)"
        }
    },
    password: { type: String, required: [true, "Password is required"], trim: true },
    profilePic: { type: String, default: "" },
    bio: { type: String, maxlength: 200 },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    posts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Post" }],
    role: { type: String, enum: ["user", "admin"], default: "User" }, // Default is "user"
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("User", userSchema);




