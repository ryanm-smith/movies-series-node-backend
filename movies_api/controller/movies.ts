import { Database } from 'sqlite3';
import { Request, Response } from 'express';
import { MovieService } from '../services/movieService';
import { RatingService } from '../services/ratingService';

const movieService = (db: Database) => new MovieService(db);
const ratingService = (db: Database) => new RatingService(db);

export const getAllMovies = async (db: Database, req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string || '1', 10);
    const service = movieService(db);

    const result = await service.getAllMovies(page);

    if (result.data.length === 0) {
      res.status(404).json({ error: 'No movies found' });
      return;
    }

    res.json(result);
  } catch (error) {
    console.error('Error fetching movies:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMovie = async (moviesDb: Database, ratingsDb: Database, req: Request, res: Response): Promise<void> => {
  try {
    const param = req.params.movieId;

    if (!param) {
      res.status(400).json({ error: 'Movie identifier is required' });
      return;
    }

    const service = movieService(moviesDb);
    let movie = null;
    let searchMovieId = null;

    // Check if it's an IMDB ID (starts with "tt") or numeric movieId
    if (param.startsWith('tt')) {
      // It's an IMDB ID
      movie = await service.getMovieByImdbId(param);
      if (movie) {
        searchMovieId = movie.movieId;
      }
    } else {
      // Try as numeric movieId
      const movieId = parseInt(param, 10);

      if (isNaN(movieId)) {
        res.status(400).json({ error: 'Invalid movie identifier. Must be a number or IMDB ID.' });
        return;
      }

      movie = await service.getMovieById(movieId);
      searchMovieId = movieId;
    }

    if (!movie) {
      res.status(404).json({ error: 'Movie not found' });
      return;
    }

    // Format movie details
    const movieDetails = await service.formatMovieDetails(movie);

    // Get ratings from local database using the ratings DB connection
    const ratingServiceInstance = ratingService(ratingsDb);
    const averageRating = await ratingServiceInstance.getAverageRating(movie.movieId);
    movieDetails.averageRating = averageRating;

    // Add ratings to response
    if (averageRating !== null) {
      movieDetails.ratings.push({
        source: 'Local Database',
        value: averageRating,
      });
    }

    res.json(movieDetails);
  } catch (error) {
    console.error('Error fetching movie details:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMoviesByYear = async (db: Database, req: Request, res: Response): Promise<void> => {
  try {
    const yearParam = req.params.year;

    if (!yearParam) {
      res.status(400).json({ error: 'Year is required' });
      return;
    }

    const year = parseInt(yearParam, 10);
    const page = parseInt(req.query.page as string || '1', 10);
    const sortOrder = (req.query.order as string || 'asc').toLowerCase() === 'desc' ? 'desc' : 'asc';

    if (isNaN(year)) {
      res.status(400).json({ error: 'Invalid year. Must be a number.' });
      return;
    }

    const service = movieService(db);
    const result = await service.getMoviesByYear(year, page, 50, sortOrder);

    if (result.data.length === 0) {
      res.status(404).json({ error: `No movies found for year ${year}` });
      return;
    }

    res.json(result);
  } catch (error) {
    console.error('Error fetching movies by year:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMoviesByGenre = async (db: Database, req: Request, res: Response): Promise<void> => {
  try {
    const genre = req.params.genre;
    const page = parseInt(req.query.page as string || '1', 10);

    if (!genre || genre.trim() === '') {
      res.status(400).json({ error: 'Genre is required' });
      return;
    }

    const service = movieService(db);
    const result = await service.getMoviesByGenre(genre, page);

    if (result.data.length === 0) {
      res.status(404).json({ error: `No movies found for genre: ${genre}` });
      return;
    }

    res.json(result);
  } catch (error) {
    console.error('Error fetching movies by genre:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
