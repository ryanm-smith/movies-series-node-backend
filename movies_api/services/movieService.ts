import { Database } from 'sqlite3';
import { Movie, MovieDTO, MovieDetailDTO, Genre, ProductionCompany, PaginatedResponse } from '../types/movie';
import { formatBudgetToDollars, parseJsonArray } from '../utils/helpers';

export class MovieService {
    constructor(private db: Database) { }

    async getAllMovies(page: number = 1, pageSize: number = 50): Promise<PaginatedResponse<MovieDTO>> {
        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;

            // Get total count
            this.db.get('SELECT COUNT(*) as total FROM movies', [], (err: Error | null, row: any) => {
                if (err) {
                    reject(err);
                    return;
                }

                const totalCount = row.total;
                const totalPages = Math.ceil(totalCount / pageSize);

                // Get paginated results
                this.db.all(
                    'SELECT imdbId, title, genres, releaseDate, budget FROM movies ORDER BY movieId LIMIT ? OFFSET ?',
                    [pageSize, offset],
                    (err: Error | null, rows: any[]) => {
                        if (err) {
                            reject(err);
                            return;
                        }

                        const data: MovieDTO[] = rows.map((row: any) => ({
                            imdbId: row.imdbId,
                            title: row.title,
                            genres: parseJsonArray<Genre>(row.genres) || [],
                            releaseDate: row.releaseDate,
                            budget: formatBudgetToDollars(row.budget),
                        }));

                        resolve({
                            data,
                            page,
                            pageSize,
                            totalPages,
                            totalCount,
                        });
                    }
                );
            });
        });
    }

    async getMovieById(movieId: number): Promise<Movie | null> {
        return new Promise((resolve, reject) => {
            this.db.get(
                'SELECT * FROM movies WHERE movieId = ?',
                [movieId],
                (err: Error | null, row: any) => {
                    if (err) {
                        reject(err);
                        return;
                    }
                    resolve(row || null);
                }
            );
        });
    }

    async getMovieByImdbId(imdbId: string): Promise<Movie | null> {
        return new Promise((resolve, reject) => {
            this.db.get(
                'SELECT * FROM movies WHERE imdbId = ?',
                [imdbId],
                (err: Error | null, row: any) => {
                    if (err) {
                        reject(err);
                        return;
                    }
                    resolve(row || null);
                }
            );
        });
    }

    async getMoviesByYear(
        year: number,
        page: number = 1,
        pageSize: number = 50,
        sortOrder: 'asc' | 'desc' = 'asc'
    ): Promise<PaginatedResponse<MovieDTO>> {
        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;
            const order = sortOrder === 'desc' ? 'DESC' : 'ASC';

            // Get total count for the year
            this.db.get(
                'SELECT COUNT(*) as total FROM movies WHERE substr(releaseDate, 1, 4) = ?',
                [year.toString()],
                (err: Error | null, row: any) => {
                    if (err) {
                        reject(err);
                        return;
                    }

                    const totalCount = row.total;
                    const totalPages = Math.ceil(totalCount / pageSize);

                    // Get paginated results
                    this.db.all(
                        `SELECT imdbId, title, genres, releaseDate, budget FROM movies WHERE substr(releaseDate, 1, 4) = ? ORDER BY releaseDate ${order} LIMIT ? OFFSET ?`,
                        [year.toString(), pageSize, offset],
                        (err: Error | null, rows: any[]) => {
                            if (err) {
                                reject(err);
                                return;
                            }

                            const data: MovieDTO[] = rows.map((row: any) => ({
                                imdbId: row.imdbId,
                                title: row.title,
                                genres: parseJsonArray<Genre>(row.genres) || [],
                                releaseDate: row.releaseDate,
                                budget: formatBudgetToDollars(row.budget),
                            }));

                            resolve({
                                data,
                                page,
                                pageSize,
                                totalPages,
                                totalCount,
                            });
                        }
                    );
                }
            );
        });
    }

    async getMoviesByGenre(
        genreName: string,
        page: number = 1,
        pageSize: number = 50
    ): Promise<PaginatedResponse<MovieDTO>> {
        return new Promise((resolve, reject) => {
            const offset = (page - 1) * pageSize;

            // Get total count for the genre
            this.db.all(
                'SELECT imdbId, title, genres, releaseDate, budget FROM movies',
                [],
                (err: Error | null, rows: any[]) => {
                    if (err) {
                        reject(err);
                        return;
                    }

                    // Filter by genre in memory (SQLite doesn't have great JSON support)
                    const filtered = rows.filter((row: any) => {
                        const genres = parseJsonArray<Genre>(row.genres) || [];
                        return genres.some((g: Genre) => g.name.toLowerCase() === genreName.toLowerCase());
                    });

                    const totalCount = filtered.length;
                    const totalPages = Math.ceil(totalCount / pageSize);
                    const paginated = filtered.slice(offset, offset + pageSize);

                    const data: MovieDTO[] = paginated.map((row: any) => ({
                        imdbId: row.imdbId,
                        title: row.title,
                        genres: parseJsonArray<Genre>(row.genres) || [],
                        releaseDate: row.releaseDate,
                        budget: formatBudgetToDollars(row.budget),
                    }));

                    resolve({
                        data,
                        page,
                        pageSize,
                        totalPages,
                        totalCount,
                    });
                }
            );
        });
    }

    async formatMovieDetails(movie: Movie): Promise<MovieDetailDTO> {
        const genres = parseJsonArray<Genre>(movie.genres) || [];
        const productionCompanies = parseJsonArray<ProductionCompany>(movie.productionCompanies) || [];

        return {
            imdbId: movie.imdbId,
            title: movie.title,
            description: movie.overview || '',
            releaseDate: movie.releaseDate,
            budget: formatBudgetToDollars(movie.budget),
            runtime: movie.runtime,
            averageRating: null, // Will be calculated by ratings service
            genres,
            originalLanguage: movie.language,
            productionCompanies,
            ratings: [], // Will be populated by ratings service
        };
    }
}

