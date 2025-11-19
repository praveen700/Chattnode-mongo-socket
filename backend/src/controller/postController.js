const Post = require("../model/postModel");
const Friend = require("../model/friendsModel");





exports.createPost = async (req, res) => {
    try {
        const { content, image, userId } = req.body;

        if (!image && !content) {
            return res.status(400).json({ message: "Content or image is required!" });
        }

        // Save the post
        const post = new Post(req.body);
        await post.save();

        // Get accepted friends of the user (bidirectional check)
        const friends = await Friend.find({
            $or: [
                { userId, status: "accepted" },
                { friendId: userId, status: "accepted" },
            ]
        });

        // Get IDs of actual friend users
        const friendIds = friends.map((f) =>
            f.userId.toString() === userId ? f.friendId.toString() : f.userId.toString()
        );

        // Emit socket notification to each connected friend
        const io = req.app.get("io");
        const connectedUsers = req.app.get("connectedUsers");

        if (io && connectedUsers) {
            friendIds.forEach((friendId) => {
                const socketId = connectedUsers[friendId];
                if (socketId) {
                    io.to(socketId).emit("newPostNotification", {
                        message: "Your friend just posted something!",
                        post,
                    });
                }
            });
        }

        // Send the post back as an array with the new post first
        res.status(200).json([post]);
    } catch (error) {
        console.error("Post creation error:", error);
        res.status(500).json({ message: error.message });
    }
};


exports.getPosts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;  // Default to page 1
        const limit = parseInt(req.query.limit) || 10; // Default to 10 posts per page
        const skip = (page - 1) * limit;

        // Fetch paginated posts
        const posts = await Post.find()
            .populate("userId", "username profilePic")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        // Get total number of posts for frontend pagination
        const totalPosts = await Post.countDocuments();

        res.json({
            totalPosts,
            currentPage: page,
            totalPages: Math.ceil(totalPosts / limit),
            posts
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


exports.likePost = async (req, res) => {
    console.log(req.user.userId, "req.user.userId")
    try {
        const { postId } = req.params;
        const userId = req.user.userId;

        if (!userId) return res.status(401).json({ message: "user not found" });
        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ message: "Post not found!" });

        if (post.likes.includes(userId)) {
            return res.status(200).json({ message: "You already liked this post!" });
        }
        post.likes.push(userId);
        await post.save();
        res.json({ message: "Post liked!" });
    } catch (error) {
        console.log(error, "error")
        res.status(500).json({ message: error.message });
    }
};

exports.unlikePost = async (req, res) => {
    try {
        const { postId } = req.params;
        const userId = req.user.userId;
        if (!userId) return res.status(401).json({ message: "user not found" });
        const post = await Post.findById(postId);
        if (!post) return res.status(404).json({ message: "Post not found!" });

        post.likes = post.likes.filter(id => id.toString() !== userId);
        await post.save();
        res.json({ message: "Post unliked!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};








