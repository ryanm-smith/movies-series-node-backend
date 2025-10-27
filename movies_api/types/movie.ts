export interface Movie {
    movieId: number;
    imdbId: string;
    title: string;
    overview: string;
    productionCompanies: string;
    releaseDate: string;
    budget: number;
    revenue: number;
    runtime: number;
    language: string;
    genres: string;
    status: string;
}

export interface Genre {
    id: number;
    name: string;
}

export interface ProductionCompany {
    id: number;
    name: string;
}

export interface MovieDTO {
    imdbId: string;
    title: string;
    genres: Genre[];
    releaseDate: string;
    budget: string; // Formatted as dollars
}

export interface MovieDetailDTO {
    imdbId: string;
    title: string;
    description: string;
    releaseDate: string;
    budget: string;
    runtime: number;
    averageRating: number | null;
    genres: Genre[];
    originalLanguage: string;
    productionCompanies: ProductionCompany[];
    ratings: {
        source: string;
        value: string | number;
    }[];
}

export interface MovieRating {
    ratingId: number;
    userId: number;
    movieId: number;
    rating: number;
    timestamp: number;
}

export interface PaginatedResponse<T> {
    data: T[];
    page: number;
    pageSize: number;
    totalPages: number;
    totalCount: number;
}

export interface OMDBRating {
    Source: string;
    Value: string;
}

export interface OMDBResponse {
    Title: string;
    Year: string;
    imdbID: string;
    Ratings?: OMDBRating[];
    Response: string;
    Error?: string;
}

