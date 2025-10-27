# Movie API Setup and Documentation

## Overview

This is a Movie API built with TypeScript, Express, and SQLite. It provides endpoints to query movies, ratings, and genres from the database and integrates with external APIs.

## Architecture

### Directory Structure

```
movies_api/
├── config/          # Configuration management
├── routes/          # Express route handlers
├── services/        # Business logic layer
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
├── db/             # SQLite database files
└── index.ts        # Application entry point
```

### Design Patterns

1. **Service Layer Pattern**: Business logic is separated into service classes

   - `MovieService`: Handles movie-related database operations
   - `RatingService`: Handles ratings-related operations
   - `OMDBService`: Handles external API integration

2. **Repository Pattern**: Database access is abstracted through services

3. **Dependency Injection**: Services receive dependencies (database instances) through constructors

4. **Configuration Pattern**: Environment-based configuration using 12-factor app principles

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- TypeScript

### Installation

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables:
   Create a `.env` file in the root directory:

```env
PORT=3000
PAGE_SIZE=50
MOVIES_DB_PATH=./movies_api/db/movies.db
RATINGS_DB_PATH=./movies_api/db/ratings.db
```

All configuration is optional - the application works with defaults.

3. Build the project:

```bash
npm run build
```

4. Start the server:

```bash
npm run dev
# or
npm start
```

The API will be available at `http://localhost:3000`

## API Endpoints

### Health Check

- **GET** `/heartbeat`
  - Returns: `"Have fun with the project!"`

### Movies

#### List All Movies (Paginated)

- **GET** `/movies/all?page=1`
  - Query Parameters:
    - `page` (optional): Page number (default: 1)
  - Response:
    ```json
    {
      "data": [
        {
          "imdbId": "tt0094675",
          "title": "Ariel",
          "genres": [
            { "id": 18, "name": "Drama" },
            { "id": 80, "name": "Crime" }
          ],
          "releaseDate": "1988-10-21",
          "budget": "$0"
        }
      ],
      "page": 1,
      "pageSize": 50,
      "totalPages": 10,
      "totalCount": 500
    }
    ```

#### Get Movie Details

- **GET** `/movies/:movieId`
  - Path Parameters:
    - `movieId`: The movie ID (numeric) or IMDB ID (starts with "tt")
  - Description: This endpoint accepts both numeric movie IDs and IMDB IDs. If the parameter starts with "tt", it searches by IMDB ID; otherwise, it searches by numeric movie ID.
  - Response:
    ```json
    {
      "imdbId": "tt0094675",
      "title": "Ariel",
      "description": "Movie description...",
      "releaseDate": "1988-10-21",
      "budget": "$0",
      "runtime": 69.0,
      "averageRating": 7.5,
      "genres": [{ "id": 18, "name": "Drama" }],
      "originalLanguage": "English",
      "productionCompanies": [
        { "id": 2303, "name": "Villealfa Filmproduction Oy" }
      ],
      "ratings": [{ "source": "Local Database", "value": 7.5 }]
    }
    ```
  - Examples:

    ```bash
    # By numeric ID
    GET /movies/2

    # By IMDB ID (must start with "tt")
    GET /movies/tt0094675
    ```

#### Movies By Year

- **GET** `/movies/year/:year?page=1&order=asc`
  - Path Parameters:
    - `year`: The year to filter by
  - Query Parameters:
    - `page` (optional): Page number (default: 1)
    - `order` (optional): Sort order - "asc" or "desc" (default: "asc")
  - Response: Same format as List All Movies

#### Movies By Genre

- **GET** `/movies/genre/:genre?page=1`
  - Path Parameters:
    - `genre`: The genre name (e.g., "Action", "Drama")
  - Query Parameters:
    - `page` (optional): Page number (default: 1)
  - Response: Same format as List All Movies

### Genres

- **GET** `/genres/all`
  - Returns a list of all unique genres
  - Response:
    ```json
    [
      { "id": 18, "name": "Drama" },
      { "id": 80, "name": "Crime" }
    ]
    ```

### Ratings

- **GET** `/ratings/:movieId`
  - Returns all ratings for a specific movie
  - Response:
    ```json
    [
      {
        "ratingId": 1,
        "userId": 123,
        "movieId": 2,
        "rating": 8.5,
        "timestamp": 1234567890
      }
    ]
    ```

## Key Features

### Pagination

All list endpoints support pagination with:

- Configurable page size (default: 50)
- Page navigation via query parameters
- Total count and total pages included in response

### Budget Formatting

All budget values are formatted as US currency with thousand separators (e.g., `$1,234,567`).

### Rating Sources

Movie details include ratings from:

1. **Local Database**: Average of all user ratings from the ratings database

### Error Handling

- 400: Bad Request (invalid parameters)
- 404: Not Found (resource doesn't exist)
- 500: Internal Server Error

## Configuration

All configuration follows the 12-factor app methodology:

- Configuration stored in environment variables
- Sensitive data (API keys) never committed to code
- Default values for all configuration parameters
- Easy to deploy across different environments

## Testing

To test the API endpoints, you can use:

1. Browser: Visit `http://localhost:3000/heartbeat`
2. cURL:
   ```bash
   curl http://localhost:3000/movies/all?page=1
   ```
3. Postman or any REST client

### Example API Calls

```bash
# Get all movies (page 1)
curl http://localhost:3000/movies/all?page=1

# Get movie details by numeric ID
curl http://localhost:3000/movies/2

# Get movie details by IMDB ID
curl http://localhost:3000/movies/tt0094675

# Get movies from 2010 (ascending order)
curl http://localhost:3000/movies/year/2010?page=1&order=asc

# Get Drama movies
curl http://localhost:3000/movies/genre/Drama?page=1

# Get all genres
curl http://localhost:3000/genres/all
```

## Technologies Used

- **Express**: Web framework
- **TypeScript**: Type-safe JavaScript
- **SQLite3**: Database
- **dotenv**: Environment variable management
- **nodemon**: Development server with hot reload

## Production Deployment

1. Set environment variables in your deployment platform
2. Build the project: `npm run build`
3. Start the server: `npm start`
4. Ensure database files are accessible at the configured paths
