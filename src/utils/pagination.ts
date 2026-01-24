import type { PaginatedResult } from "../client/types.js";

export interface PaginationParams {
  page?: number; // 0-indexed page number
}

/**
 * Build pagination query parameters for the Freelo API.
 * Freelo uses a 0-indexed `p` parameter for pagination.
 */
export function buildPaginationParams(
  page?: number
): Record<string, string> {
  const result: Record<string, string> = {};

  if (page !== undefined && page >= 0) {
    result.p = String(page);
  }

  return result;
}

/**
 * Parse a paginated API response into a structured result.
 * Freelo API returns arrays directly, with total count in response metadata.
 */
export function parsePaginatedResponse<T>(
  data: T[],
  total: number,
  page: number = 0,
  perPage: number = 20
): PaginatedResult<T> {
  const hasMore = (page + 1) * perPage < total;

  return {
    data,
    total,
    page,
    perPage,
    hasMore,
  };
}
