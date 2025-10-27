import express, { Request, Response } from 'express';
import * as genres from '../controller/genres';
import * as ratings from '../controller/ratings';
import * as movies from '../controller/movies';
import { Database, OPEN_READONLY } from 'sqlite3';
import 'dotenv/config';

const moviesDB = new Database(process.env.MOVIES_DB_PATH || './movies_api/db/movies.db', OPEN_READONLY, (err: Error | null) => {
    if (err) {
        console.error('Error opening movies database:', err.message);
    } else {
        console.log('Movies database opened successfully');
    }
});
const ratingsDB = new Database(process.env.RATINGS_DB_PATH || './movies_api/db/ratings.db', OPEN_READONLY, (err: Error | null) => {
    if (err) {
        console.error('Error opening ratings database:', err.message);
    } else {
        console.log('Ratings database opened successfully');
    }
});

export const router = express.Router();

// Health check
router.get('/', (req: Request, res: Response) => {
    res.send('Welcome to the movie API!');
});

router.get('/heartbeat', (req: Request, res: Response) => {
    res.send('Have fun with the project!');
});

// Genres
router.get('/genres/all', (req: Request, res: Response) => {
    genres.getGenreList(moviesDB, req, res);
});

// Ratings
router.get('/ratings/:movieId', (req: Request, res: Response) => {
    ratings.getRating(ratingsDB, req, res);
});

// Movies - specific routes first
router.get('/movies/all', (req: Request, res: Response) => {
    movies.getAllMovies(moviesDB, req, res);
});

router.get('/movies/year/:year', (req: Request, res: Response) => {
    movies.getMoviesByYear(moviesDB, req, res);
});

router.get('/movies/genre/:genre', (req: Request, res: Response) => {
    movies.getMoviesByGenre(moviesDB, req, res);
});

// Generic movie route - handles both numeric movieId and IMDB ID (tt...)
router.get('/movies/:movieId', (req: Request, res: Response) => {
    movies.getMovie(moviesDB, ratingsDB, req, res);
});