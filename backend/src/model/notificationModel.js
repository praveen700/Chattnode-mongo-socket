const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        type: { type: String, enum: ["like", "comment", "follow"], required: true },
        postId: { type: mongoose.Schema.Types.ObjectId, ref: "Post" },
        seen: { type: Boolean, default: false }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Notification", NotificationSchema);



