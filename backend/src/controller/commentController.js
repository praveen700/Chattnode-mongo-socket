const Comment = require("../model/commentModel");
const Post = require("../model/postModel");

exports.addComment = async (req, res) => {
    try {
        const { postId, userId, text } = req.body;

        const comment = new Comment({ postId, userId, text });
        await comment.save();

        await Post.findByIdAndUpdate(postId, { $push: { comments: comment._id } });

        res.status(200).json(comment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getCommentsByPost = async (req, res) => {
    try {
        const comments = await Comment.find({ postId: req.params.postId }).populate("userId", "username profilePic");
        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteComment = async (req, res) => {
    try {
        const { id } = req.params;

        await Comment.findByIdAndDelete(id);
        res.json({ message: "Comment deleted successfully!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
