// const Message = require("../model/messageModel");

// exports.sendMessage = async (req, res) => {
//     try {
//         const { receiverId, message } = req.body;
//         const senderId = req.user.userId; // Authenticated user

//         if (!receiverId || !message) {
//             return res.status(400).json({ message: "receiverId and message are required." });
//         }


//         const conversationId = [senderId, receiverId].sort().join("_");
//         const newMessage = new Message({ senderId, receiverId, message, conversationId });
//         await newMessage.save();

//         res.status(200).json(newMessage);
//     } catch (error) {
//         res.status(500).json({ message: error.message });
//     }
// };

// exports.getMessages = async (req, res) => {
//     console.log(req.params, "req")
//     try {
//         const { userId } = req.params; // Chat with this user
//         const currentUser = req.user.userId;

//         const messages = await Message.find({
//             $or: [
//                 { senderId: currentUser, receiverId: userId },
//                 { senderId: userId, receireceiverIdver: currentUser }
//             ]
//         }).sort({ timestamp: 1 });
//         res.json(messages);
//     } catch (error) {
//         res.status(500).json({ message: error.message });
//     }
// };

// // db.messages.find({ senderId: "67e67dd968021e680a3bbcad", receiverId: "67e66726a2d99a828784a3bb" }).pretty()







const Message = require("../model/messageModel");

exports.sendMessage = async (req, res) => {
    try {
        const { receiverId, message } = req.body;
        const senderId = req.user.userId; // Authenticated user

        if (!receiverId || !message) {
            return res.status(400).json({ message: "receiverId and message are required." });
        }

        const conversationId = [senderId, receiverId].sort().join("_");
        const newMessage = new Message({ senderId, receiverId, message, conversationId });

        await newMessage.save();
        return res.status(201).json({ success: true, message: "Message sent successfully.", data: newMessage });
    } catch (error) {
        console.error("Error sending message:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
};

exports.getMessages = async (req, res) => {
    try {
        const { userId } = req.params; // Chat with this user
        const currentUser = req.user.userId;

        if (!userId) {
            return res.status(400).json({ message: "User ID is required." });
        }

        const messages = await Message.find({
            $or: [
                { senderId: currentUser, receiverId: userId },
                { senderId: userId, receiverId: currentUser } // Fixed typo here
            ]
        }).sort({ timestamp: 1 });

        return res.status(200).json({ success: true, data: messages });
    } catch (error) {
        console.error("Error fetching messages:", error);
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
};


