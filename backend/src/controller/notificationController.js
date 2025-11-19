const Notification = require("../model/notificationModel");

exports.createNotification = async (req, res) => {
    try {
        const { userId, senderId, type, postId } = req.body;

        const notification = new Notification({ userId, senderId, type, postId });
        await notification.save();

        res.status(200).json(notification);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ userId: req.params.userId }).populate("senderId", "username profilePic");
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        await Notification.findByIdAndUpdate(req.params.id, { seen: true });
        res.json({ message: "Notification marked as read!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
