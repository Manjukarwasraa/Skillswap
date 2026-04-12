require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const Message = require("./models/Message");

const authRoutes = require("./routes/auth");
const sessionRoutes = require("./routes/sessions");
const reviewRoutes = require("./routes/reviews");
const bookingRoutes = require("./routes/bookings");
const notificationRoutes = require("./routes/notifications");
const messageRoutes = require("./routes/messages");
const resourceRoutes = require("./routes/resources");
const assignmentRoutes = require("./routes/assignments");

const app = express();
const server = http.createServer(app);

const FRONTEND_URL =
  "https://skillswap2-4kvon5wxv-manjukarwasraas-projects.vercel.app";

//  Socket.IO setup (FIXED)
const io = new Server(server, {
  cors: {
    origin: [FRONTEND_URL, "http://localhost:3000"],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

//  Express CORS (FIXED)
app.use(
  cors({
    origin: [FRONTEND_URL, "http://localhost:3000"],
    credentials: true,
  })
);

app.use(express.json());

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/assignments", assignmentRoutes);


const onlineUsers = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("join_room", (data) => {
    const roomId = typeof data === "string" ? data : data.roomId;
    const userName = typeof data === "object" ? data.userName : null;

    socket.join(roomId);

    if (userName) {
      if (!onlineUsers[roomId]) onlineUsers[roomId] = {};
      onlineUsers[roomId][socket.id] = userName;

      io.to(roomId).emit(
        "online_users",
        Object.values(onlineUsers[roomId])
      );
    }
  });

  socket.on("send_message", async (data) => {
    try {
      const msg = await Message.create({
        roomId: data.roomId,
        sender: data.sender,
        text: data.text,
      });

      io.to(data.roomId).emit("receive_message", {
        _id: msg._id,
        roomId: data.roomId,
        sender: data.sender,
        text: data.text,
        time: new Date(msg.createdAt).toLocaleTimeString(),
      });
    } catch (err) {
      console.error("Message error:", err.message);
    }
  });

  socket.on("disconnecting", () => {
    socket.rooms.forEach((roomId) => {
      if (onlineUsers[roomId]) {
        delete onlineUsers[roomId][socket.id];

        io.to(roomId).emit(
          "online_users",
          Object.values(onlineUsers[roomId])
        );
      }
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

app.set("io", io);


connectDB().then(() => {
  server.listen(5000, () => {
    console.log("Server running on port 5000");
  });
});