const http = require("http");
const { Server } = require("socket.io");
const app = require("./app"); // 👈 Imports your Express app

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// 3. In-Memory Player State
const players = {};

io.on("connection", (socket) => {
  console.log(`🟢 User connected to Socket: ${socket.id}`);

  // 🛑 THE HANDSHAKE: Wait for the frontend to say it is fully loaded
 socket.on("join_game", (userData) => {
  players[socket.id] = {
    id: socket.id,
    name: userData.name || "Anonymous", // 👈 This is the key!
    x: 500, 
    y: 400, 
    direction: "down",
    isMoving: false
  };

  // Broadcast current state to the new player
  socket.emit("currentPlayers", players);
  
  // Tell everyone else about the new player
  socket.broadcast.emit("playerJoined", players[socket.id]);
});

  // Handle player movement
  socket.on("player:move", (movementData) => {
    if (players[socket.id]) {
      players[socket.id].x = movementData.x;
      players[socket.id].y = movementData.y;
      players[socket.id].direction = movementData.direction;
      // 🚀 ADD THIS LINE TO TRACK IF THEY STOPPED
      players[socket.id].isMoving = movementData.isMoving;

      // Broadcast to everyone else
      socket.broadcast.emit("playerMoved", players[socket.id]);
    }
  });

  // ==========================================
  // 📞 WEBRTC SIGNALING LOGIC
  // ==========================================

  // 1. Player A calls Player B
  socket.on("call_user", ({ offer, to }) => {
    console.log(`📞 Call from ${socket.id} to ${to}`);
    socket.to(to).emit("incoming_call", { offer, from: socket.id });
  });

  // 2. Player B answers Player A
  socket.on("answer_call", ({ answer, to }) => {
    console.log(`✅ Call answered by ${socket.id}`);
    socket.to(to).emit("call_accepted", { answer });
  });

  // 3. Exchange Network Coordinates (ICE)
  socket.on("ice_candidate", ({ candidate, to }) => {
    socket.to(to).emit("ice_candidate", { candidate, from: socket.id });
  });

  // 4. Hang up the phone
  socket.on("end_call", ({ to }) => {
    socket.to(to).emit("call_ended");
  });

  // Handle disconnects
  socket.on("disconnect", () => {
    console.log(`🔴 User disconnected: ${socket.id}`);
    delete players[socket.id];
    io.emit("playerLeft", socket.id);
  });
});

const PORT = process.env.PORT || 5000;

// 🚀 THIS is the only .listen() in the whole backend
server.listen(PORT, () => {
  console.log(`🚀 Backend Server + Sockets running on port ${PORT}`);
});