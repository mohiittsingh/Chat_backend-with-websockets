import { WebSocketServer, WebSocket } from "ws";

const wss = new WebSocketServer({ port: 8080 });

let usercount = 0;
let allsockets = [];

wss.on("connection", (socket) => {

  usercount++;
  console.log("user connected #" + usercount);

  socket.on("message", (message) => {

    try {

      // console.log("RAW:", message);
      // console.log("STRING:", message.toString());

      let parsed = JSON.parse(message.toString());

      // handle double string parsing (postman issue)
      if (typeof parsed === "string") {
        parsed = JSON.parse(parsed);
      }

      console.log("PARSED:", parsed);

      // JOIN ROOM
      if (parsed.type === "join") {

        const roomId = parsed.payload?.roomId;

        allsockets.push({
          socket: socket,
          room: roomId
        });

        console.log("User joined room:", roomId);
        return;
      }

      // CHAT MESSAGE
      if (parsed.type === "chat") {

        const currentuser = allsockets.find(
          (x) => x.socket === socket
        );

        const usercurrentroom = currentuser?.room;

        console.log(
          "message received:",
          parsed.payload?.message,
          "from user #",
          usercount
        );

        for (let i = 0; i < allsockets.length; i++) {

          const user = allsockets[i];

          if (
            user.room === usercurrentroom &&
            user.socket.readyState === WebSocket.OPEN
          ) {

            user.socket.send(
              JSON.stringify({
                type: "chat",
                message: parsed.payload?.message
              })
            );

          }
        }
      }

    } catch (err) {
      console.log("JSON Parse Error:", err.message);
    }

  });

  socket.on("close", () => {

    allsockets = allsockets.filter(
      (x) => x.socket !== socket
    );

    console.log("user disconnected");

  });

});