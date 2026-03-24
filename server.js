const WebSocket = require("ws");

const port = process.env.PORT || 10000;
const server = new WebSocket.Server({ port });

let players = {};

server.on("connection", (ws) => {
  const id = Math.random().toString(36).substr(2, 5);

  // Limit to 4 players
  if (Object.keys(players).length >= 4) {
    ws.send(JSON.stringify({ error: "Game full" }));
    ws.close();
    return;
  }

  players[id] = {
    x: 0,
    y: 0,
    frozen: false,
    role: "runner"
  };

  console.log("Player connected:", id);

  ws.on("message", (msg) => {
    try {
      const data = JSON.parse(msg);
      players[id] = { ...players[id], ...data };
    } catch (e) {
      console.log("Invalid message");
    }
  });

  const interval = setInterval(() => {
    ws.send(JSON.stringify(players));
  }, 50);

  ws.on("close", () => {
    console.log("Player disconnected:", id);
    delete players[id];
    clearInterval(interval);
  });
});

console.log("Server running on port", port);