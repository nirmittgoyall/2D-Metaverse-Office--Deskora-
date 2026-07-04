import { io } from "socket.io-client";

// Connect to the backend
const socket = io("http://localhost:5000");

socket.on("connect", () => {
  console.log("✅ FRONTEND: Connected to backend! Socket ID:", socket.id);
});

socket.on("connect_error", (err) => {
  console.log("❌ FRONTEND: Connection Error:", err.message);
});

export default socket;