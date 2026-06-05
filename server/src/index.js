import "dotenv/config";
import http from "http";
import { Server } from "socket.io";
import app from "./server.js";
import connectDB from "./config/db.js";
import { startReminderScheduler } from "./services/reminderScheduler.js";

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

export const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  }
});

app.set("io", io);

io.on("connection", (socket) => {
  socket.on("join:user", (userId) => socket.join(`user:${userId}`));
});

try {
  await connectDB();
  startReminderScheduler(io);

  server.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
  });
} catch (error) {
  console.error(`Startup failed: ${error.message}`);
  console.error("Check that MongoDB is running or update MONGO_URI in server/.env.");
  process.exit(1);
}
