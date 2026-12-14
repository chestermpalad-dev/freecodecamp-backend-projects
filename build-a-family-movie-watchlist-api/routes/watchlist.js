
import express from "express";

import { authenticate } from "../middleware/authenticate.js";
import { authorizeModification } from "../middleware/authorize.js";

import {
    getWatchlist,
    addMovie,
    updateMovie,
    deleteMovie
} from "../utils/db.js";

const router = express.Router();

// Protect all watchlist routes
router.use(authenticate);

// GET - Retrieve a user's watchlist
router.get("/:userId", (req, res) => {
    const userId = Number(req.params.userId);

    const watchlist = getWatchlist(userId);

    if (watchlist === null) {
        return res.status(404).json({
            error: "User not found."
        });
    }

    return res.status(200).json(watchlist);
});

// POST - Add a movie
router.post(
    "/:userId/movies",
    authorizeModification,
    (req, res) => {
        const userId = Number(req.params.userId);
        const { title, genre } = req.body || {};

        if (
            typeof title !== "string" ||
            typeof genre !== "string" ||
            !title.trim() ||
            !genre.trim()
        ) {
            return res.status(400).json({
                error: "Title and genre are required."
            });
        }

        const movie = addMovie(userId, {
            title,
            genre
        });

        if (!movie) {
            return res.status(404).json({
                error: "User not found."
            });
        }

        return res.status(201).json(movie);
    }
);

// PUT - Update a movie
router.put(
    "/:userId/movies/:movieId",
    authorizeModification,
    (req, res) => {
        const userId = Number(req.params.userId);
        const movieId = Number(req.params.movieId);

        const body = req.body || {};
        const updates = {};

        if (typeof body.title === "string") {
            updates.title = body.title;
        }

        if (typeof body.genre === "string") {
            updates.genre = body.genre;
        }

        if (typeof body.watched === "boolean") {
            updates.watched = body.watched;
        }

        const movie = updateMovie(
            userId,
            movieId,
            updates
        );

        if (!movie) {
            return res.status(404).json({
                error: "Movie or user not found."
            });
        }

        return res.status(200).json(movie);
    }
);

// DELETE - Remove a movie
router.delete(
    "/:userId/movies/:movieId",
    authorizeModification,
    (req, res) => {
        const userId = Number(req.params.userId);
        const movieId = Number(req.params.movieId);

        const deleted = deleteMovie(userId, movieId);

        if (!deleted) {
            return res.status(404).json({
                error: "Movie or user not found."
            });
        }

        return res.status(200).json({
            message: "Movie removed successfully."
        });
    }
);

export default router;
