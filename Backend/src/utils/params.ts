import { AppError } from '../middleware/errorHandler';

/** Parse route :id params with validation — prevents NaN propagating to DB queries. */
export function parseIdParam(value: string | string[]): number {
  const id = Array.isArray(value) ? value[0] : value;
  const parsed = parseInt(id, 10);
  if (isNaN(parsed) || parsed <= 0) {
    throw new AppError('Invalid ID parameter', 400);
  }
  return parsed;
}

export function parseStringParam(value: string | string[]): string {
  const str = Array.isArray(value) ? value[0] : value;
  if (!str?.trim()) throw new AppError('Invalid parameter', 400);
  return str.trim();
}
