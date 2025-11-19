const Friend = require("../model/friendsModel");

// Send Friend Request
exports.sendFriendRequest = async (req, res) => {
    const { userId, friendId } = req.body;
    try {
        const existingRequest = await Friend.findOne({ userId, friendId });
        if (existingRequest) return res.status(400).json({ message: "Request already sent" });

        const newFriendRequest = new Friend({ userId, friendId });
        await newFriendRequest.save();
        res.status(201).json({ message: "Friend request sent" });
    } catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
};

// Accept Friend Request
exports.acceptFriendRequest = async (req, res) => {
    try {
        await Friend.findByIdAndUpdate(req.params.id, { status: "accepted" });
        res.json({ message: "Friend request accepted" });
    } catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
};

// Get Friend List
exports.getFriendsList = async (req, res) => {
    try {
        const friends = await Friend.find({ userId: req.params.userId, status: "accepted" }).populate("friendId");
        res.json(friends);
    } catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
};

// Get "People You May Know"
exports.getSuggestions = async (req, res) => {
    try {
        const userId = req.params.userId;

        // Get the user's friends
        const friends = await Friend.find({
            $or: [{ userId }, { friendId: userId }],
            status: "accepted",
        });

        const friendIds = friends.map(f =>
            f.userId.toString() === userId ? f.friendId.toString() : f.userId.toString()
        );

        // Find people who are NOT friends and NOT the current user
        const suggestedPeople = await User.find({
            _id: { $nin: [...friendIds, userId] }, // Exclude friends & self
        }).limit(10); // Limit results

        res.json(suggestedPeople);
    } catch (error) {
        res.status(500).json({ error: "Internal server error" });
    }
};






