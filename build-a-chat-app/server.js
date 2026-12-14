
import http from "http";
import fs from "fs";
import { WebSocketServer } from "ws";

const PORT = 3001;

// Create HTTP server
const server = http.createServer((req, res) => {
    if (req.url === "/script.js") {
        fs.readFile("./public/script.js", (err, data) => {
            if (err) {
                res.writeHead(500);
                res.end("Internal Server Error");
                return;
            }

            res.writeHead(200, {
                "Content-Type": "application/javascript"
            });

            res.end(data);
        });

        return;
    }

    fs.readFile("./public/index.html", (err, data) => {
        if (err) {
            res.writeHead(500);
            res.end("Internal Server Error");
            return;
        }

        res.writeHead(200, {
            "Content-Type": "text/html"
        });

        res.end(data);
    });
});

// Create WebSocket server
const wss = new WebSocketServer({ server });

// Broadcast messages to all connected clients
function broadcast(message) {
    const data = JSON.stringify(message);

    wss.clients.forEach((client) => {
        if (client.readyState === 1) {
            client.send(data);
        }
    });
}

// Handle WebSocket connections
wss.on("connection", (socket, req) => {
    const username = new URL(
        req.url,
        "http://localhost"
    ).searchParams.get("username");

    // Notify all clients when a user joins
    broadcast({
        type: "system",
        text: `${username} joined`
    });

    // Handle incoming chat messages
    socket.on("message", (message) => {
        try {
            const { username, text } = JSON.parse(
                message.toString()
            );

            broadcast({
                type: "chat",
                username,
                text
            });
        } catch (error) {
            console.error("Invalid message:", error.message);
        }
    });

    // Notify remaining clients when a user leaves
    socket.on("close", () => {
        broadcast({
            type: "system",
            text: `${username} left`
        });
    });

    socket.on("error", (error) => {
        console.error("WebSocket error:", error.message);
    });
});

// Start the HTTP and WebSocket server
server.listen(PORT, () => {
    console.log(
        "Chat server running at http://localhost:3001"
    );
});
