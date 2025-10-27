'use strict';

import { Database } from 'sqlite3';
import { Request, Response } from 'express';
import { RatingService } from '../services/ratingService';

export const getRating = (db: Database, req: Request, res: Response): void => {
  const movieIdParam = req.params.movieId;

  if (!movieIdParam) {
    res.status(400).json({ error: 'Movie ID is required' });
    return;
  }

  const movieId = parseInt(movieIdParam, 10);

  if (isNaN(movieId)) {
    res.status(400).json({ error: 'Invalid movie ID. Must be a number.' });
    return;
  }

  const service = new RatingService(db);

  service.getRatingsForMovie(movieId)
    .then((ratings) => {
      if (ratings.length === 0) {
        res.status(404).json({ error: 'No ratings found' });
        return;
      }

      res.json(ratings);
    })
    .catch((err) => {
      console.error('Error fetching ratings:', err);
      res.status(500).json({ error: 'Internal server error' });
    });
};
