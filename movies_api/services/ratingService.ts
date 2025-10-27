import { Database } from 'sqlite3';
import { MovieRating } from '../types/movie';
import { calculateAverageRating } from '../utils/helpers';

export class RatingService {
    constructor(private db: Database) { }

    async getRatingsForMovie(movieId: number): Promise<MovieRating[]> {
        return new Promise((resolve, reject) => {
            this.db.all(
                'SELECT * FROM ratings WHERE movieId = ?',
                [movieId],
                (err: Error | null, rows: any[]) => {
                    if (err) {
                        reject(err);
                        return;
                    }
                    resolve(rows || []);
                }
            );
        });
    }

    async getAverageRating(movieId: number): Promise<number | null> {
        const ratings = await this.getRatingsForMovie(movieId);
        const ratingValues = ratings.map((r: MovieRating) => r.rating);
        return calculateAverageRating(ratingValues);
    }
}

