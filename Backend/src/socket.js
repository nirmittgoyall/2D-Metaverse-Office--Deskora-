import { io } from "socket.io-client";

// Removed the strict transport rule to let Socket.io figure it out automatically
const socket = io("http://localhost:5000"); 

socket.on("connect", () => {
  console.log("✅ Connected to backend! Socket ID:", socket.id);
});

socket.on("connect_error", (err) => {
  console.log("❌ Connection Error:", err.message);
});

export default socket;