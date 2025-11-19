const mongoose = require("mongoose");

const PostSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true  // ✅ Indexing for faster queries
        },
        content: { type: String, required: true },
        image: { type: String, default: "" },
        likes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            index: true  // ✅ Indexing for optimizing like-related queries
        }],
        comments: [
            {
                userId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    index: true  // ✅ Indexing for faster comment lookups
                },
                text: { type: String },
                createdAt: { type: Date, default: Date.now }
            }
        ]
    },
    { timestamps: true }
);

// ✅ Creating Compound Index for frequent queries (e.g., fetching posts of a user sorted by time)
PostSchema.index({ userId: 1, createdAt: -1 });

// ✅ Index for optimizing search in content field (for text-based search)
PostSchema.index({ content: "text" });

module.exports = mongoose.model("Post", PostSchema);




// const mongoose = require("mongoose");

// const PostSchema = new mongoose.Schema(
//     {
//         userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
//         content: { type: String, required: true },
//         image: { type: String, default: "" },
//         likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
//         comments: [
//             {
//                 userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
//                 text: { type: String },
//                 createdAt: { type: Date, default: Date.now }
//             }
//         ]
//     },
//     { timestamps: true }
// );

// module.exports = mongoose.model("Post", PostSchema);
