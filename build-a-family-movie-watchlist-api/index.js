
import express from "express";
import helmet from "helmet";

import authRoutes from "./routes/auth.js";
import watchlistRoutes from "./routes/watchlist.js";

const PORT = Number(process.env.PORT) || 3000;

const app = express();

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
}

// Middleware
app.use(helmet());
app.use(express.json());

// Homepage
app.get("/", (req, res) => {
    res.send("Family Movie Watchlist API");
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/watchlist", watchlistRoutes);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        error: "Route not found."
    });
});

// Handle unexpected errors
app.use((err, req, res, next) => {
    console.error(err.message);

    const status = err.status === 400 ? 400 : 500;

    return res.status(status).json({
        error: status === 400
            ? "Invalid request."
            : "Internal server error."
    });
});

// Start server
const server = app.listen(PORT, "0.0.0.0", (error) => {
    if (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }

    console.log(`Server running on port ${PORT}...`);
});
