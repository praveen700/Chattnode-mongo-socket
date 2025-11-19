const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { Server } = require("socket.io");
const http = require("http");


const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });


app.use(cors({ origin: "*" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const Message = require("./src/model/messageModel"); // Assuming message schema
const Post = require("./src/model/postModel");

// MongoDB Connection
const dbURI = require("./src/model");
mongoose
    .connect(dbURI.url)
    .then(async () => {
        await Post.syncIndexes();
        console.log("Connected to MongoDB");
    })
    .catch(err => {
        console.error("Cannot connect to the database!", err);
        process.exit(1);
    });

// Simple route
app.get("/", (req, res) => {
    res.json({ message: "Welcome to application." });
});

// Routes
require("./src/route/userRoute")(app);
require("./src/route/postRoute")(app);
require("./src/route/commentRoutes")(app);
require("./src/route/notificationRoutes")(app);
require("./src/route/messageRoutes")(app);
require("./src/route/friendRoutes")(app);


// Track online users
const connectedUsers = {};
app.set("io", io);
app.set("connectedUsers", connectedUsers);


io.on("connection", (socket) => {
    console.log("New user connected:", socket.id);
    // Store user connection
    socket.on("join", (userId) => {
        if (userId) {
            connectedUsers[userId] = socket.id;
            console.log(`User ${userId} connected with socket ${socket.id}`);

        }
    });

    // Handle "user typing" event
    socket.on("typing", ({ senderId, receiverId }) => {
        if (connectedUsers[receiverId]) {
            console.log(receiverId, "receiverId")
            io.to(connectedUsers[receiverId]).emit("userTyping", { senderId });
        }
    });

    // Handle "user stopped typing" event
    socket.on("stopTyping", ({ senderId, receiverId }) => {
        if (connectedUsers[receiverId]) {
            io.to(connectedUsers[receiverId]).emit("userStoppedTyping", { senderId });
        }
    });

    // Handle sending messages
    socket.on("sendMessage", async ({ senderId, receiverId, message }) => {


        try {
            if (!senderId || !receiverId || !message) {
                return socket.emit("error", { message: "senderId, receiverId, and message are required." });
            }

            const conversationId = [senderId, receiverId].sort().join("_");
            // Save message to database
            const newMessage = new Message({ senderId, receiverId, message, conversationId });
            await newMessage.save();

            // Send the message to the receiver if online
            if (connectedUsers[receiverId]) {
                io.to(connectedUsers[receiverId]).emit("receiveMessage", newMessage);
            }

            // Send confirmation to sender
            io.to(socket.id).emit("messageSent", newMessage);
        } catch (error) {
            socket.emit("error", { message: error.message });
        }
    });



    // Handle call initiation
    socket.on("startCall", ({ callerId, receiverId, signalData }) => {
        if (connectedUsers[receiverId]) {
            io.to(connectedUsers[receiverId]).emit("incomingCall", { callerId, signalData });
        } else {
            socket.emit("callError", { message: "User is offline" });
        }
    });

    // Handle call acceptance
    socket.on("acceptCall", ({ receiverId, callerId, signal }) => {
        if (connectedUsers[callerId]) {
            io.to(connectedUsers[callerId]).emit("callAccepted", { receiverId, signal });
        }
    });

    // Handle call rejection
    socket.on("rejectCall", ({ callerId }) => {
        if (connectedUsers[callerId]) {
            io.to(connectedUsers[callerId]).emit("callRejected");
        }
    });
    // Handle user disconnect
    socket.on("disconnect", () => {
        for (let userId in connectedUsers) {
            if (connectedUsers[userId] === socket.id) {
                console.log(`User ${userId} disconnected`);
                delete connectedUsers[userId];
                break;
            }
        }
    });
});

// Start server
const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}.`);
});











