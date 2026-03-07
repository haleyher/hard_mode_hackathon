const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let heartData = {
  user1: 70,
  user2: 75
};

io.on("connection", (socket) => {
  console.log("client connected");

  setInterval(() => {
    heartData.user1 += Math.random()*4 - 2;
    heartData.user2 += Math.random()*4 - 2;

    socket.emit("heartData", heartData);
  }, 500);
});

server.listen(3000, () => {
  console.log("server running on 3000");
});