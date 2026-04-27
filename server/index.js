import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
const server = createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Test Route
app.get("/", (req, res) => {
  res.send("Backend is running...");
});

// Socket Connection
io.on("connection", (socket) => {
  console.log("✅ User connected:", socket.id);

  // Send socket id to frontend
  socket.emit("welcome", socket.id);

  // Join Room
  socket.on("join-room", (room) => {
    socket.join(room);
    console.log(`${socket.id} joined room: ${room}`);
  });

  // Receive Message
  socket.on("message", ({ message, room }) => {
    console.log("📩 Message:", message, "Room:", room);

    const payload = {
      id: socket.id,
      message,
      room,
    };

    // If room exists → send to room only
    if (room && room.trim() !== "") {
      io.to(room).emit("receive-message", payload);
    } 
    // Else send to everyone
    else {
      io.emit("receive-message", payload);
    }
  });

  // Disconnect
  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
  });
});

// Start Server
const PORT = 3000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});