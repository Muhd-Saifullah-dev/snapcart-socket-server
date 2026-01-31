import express from "express";
import http from "http";
import dotenv from "dotenv";
import { Server } from "socket.io";
import axios from "axios";
import { type } from "os";
const app = express();
dotenv.config();
const server = http.createServer(app);
const port = process.env.PORT || 9000;

const io = new Server(server, {
  cors: {
    origin: process.env.NEXT_BASE_URL,
  },
});

app.use(express.json());
io.on("connection", (socket) => {
  socket.on("identity", async (userId) => {
    await axios.patch(`${process.env.NEXT_BASE_URL}/api/socket/connect`, {
      userId,
      socketId: socket.id,
    });
  });

  socket.on("update-location", async ({ userId, latitude, longitude }) => {
    const location = {
      type: "Point",
      coordinates: [longitude, latitude],
    };
    await axios.patch(
      `${process.env.NEXT_BASE_URL}/api/socket/update-location`,
      {
        userId,
        location,
      },
    );
    io.emit("update-delivery-location", { userId, location });
    console.log(
      `userId : ${userId} , latitude : ${latitude} and longitude : ${longitude}`,
    );
  });

  socket.on("join-room", (roomId) => {
    console.log("join room with", roomId);
    socket.join(roomId);
  });

  socket.on("send-message", async (message) => {
    console.log("message", message);
    await axios.post(`${process.env.NEXT_BASE_URL}/api/chat/save`, message);
    io.to(message.roomId).emit("send-message", message);
  });

  socket.on("disconnect", () => {
    console.log("disconnected :: ", socket.id);
  });
});

app.post("/notify", (req, res, next) => {
  const { event, data, socketId } = req.body;
  console.log("event ", event);
  if (socketId) {
    io.to(socketId).emit(event, data);
  } else {
    io.emit(event, data);
  }
  return res.status(200).json({ success: true });
});

server.listen(port, () => console.log(`server is running on port : ${port}`));
