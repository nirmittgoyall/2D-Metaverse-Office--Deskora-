const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const path = require("path");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Connect Database
connectDB();

// Routes
app.use("/auth", require("./routes/auth.routes"));
app.use("/user", require("./routes/user.routes"));
app.use("/workspace", require("./routes/workspace.routes"));
app.use("/room", require("./routes/room.routes"));
app.use("/office", require("./routes/office.routes"));
app.use("/seat", require("./routes/seat.routes"));
app.use("/player", require("./routes/player.routes"));

app.get("/", (req, res) => {
  res.send("Backend is working 🚀");
});

// 🔥 Serve frontend
app.use(express.static(path.join(__dirname, "../frontend/dist")));

const PORT = process.env.PORT || 5000;

// ... (keep all your requires, connectDB, and routes the same) ...

app.get("/", (req, res) => {
  res.send("Backend is working 🚀");
});

// 🔥 Serve frontend
app.use(express.static(path.join(__dirname, "../frontend/dist")));

// ❌ DELETE OR COMMENT OUT THESE LINES:
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });

// ✅ IT MUST END WITH JUST THIS LINE:
module.exports = app;