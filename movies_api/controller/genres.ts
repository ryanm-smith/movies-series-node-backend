'use strict';

import { Database } from 'sqlite3';
import { Request, Response } from 'express';
import { Genre } from '../types/movie';
import { parseJsonArray } from '../utils/helpers';

export const getGenreList = (db: Database, req: Request, res: Response): void => {
  const query = 'SELECT genres FROM movies;';

  db.all(query, [], (err: Error | null, rows: any[]) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (rows.length === 0) {
      res.status(404).json({ error: 'No genres found' });
      return;
    }

    const genreList: Genre[] = [];

    for (const row of rows) {
      const genres = parseJsonArray<Genre>(row.genres);
      if (genres) {
        for (const genre of genres) {
          if (!genreList.find((listItem: Genre) => listItem.name === genre.name)) {
            genreList.push(genre);
          }
        }
      }
    }

    res.json(genreList);
  });
};
