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
    console.log(
      `userId : ${userId} , latitude : ${latitude} and longitude : ${longitude}`,
    );
  });

  socket.on("disconnect", () => {
    console.log("disconnected :: ", socket.id);
  });
});
server.listen(port, () => console.log(`server is running on port : ${port}`));
