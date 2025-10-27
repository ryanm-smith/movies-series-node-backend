export function formatBudgetToDollars(budget: number): string {
    if (!budget || budget === 0) {
        return '$0';
    }
    return `$${budget.toLocaleString('en-US')}`;
}

export function parseJsonArray<T>(jsonString: string): T[] | null {
    try {
        return JSON.parse(jsonString);
    } catch (error) {
        return null;
    }
}

export function calculateAverageRating(ratings: number[]): number | null {
    if (!ratings || ratings.length === 0) {
        return null;
    }
    const sum = ratings.reduce((acc, rating) => acc + rating, 0);
    return Math.round((sum / ratings.length) * 100) / 100;
}

