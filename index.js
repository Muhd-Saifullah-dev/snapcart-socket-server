import express from "express";
import http from "http";
import dotenv from "dotenv";
import { Server } from "socket.io";
import axios from "axios";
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
  console.log("socket id", socket.id);

  socket.on("identity",async(userId)=>{
    console.log("front end id ",userId)
    await axios.patch(`${process.env.NEXT_BASE_URL}/api/socket/connect`,{userId,socketId:socket.id})
  })


  socket.on("disconnect", () => {
    console.log("disconnected :: ", socket.id);
  });
});
server.listen(port, () => console.log(`server is running on port : ${port}`));
