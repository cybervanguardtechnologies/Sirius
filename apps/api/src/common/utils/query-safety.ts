/**
 * Validates sort_by parameter against an allowlist of column names.
 * Prevents column name injection through user-controlled orderBy.
 */
export function safeSortField(field: string | undefined, allowed: string[], fallback = 'created_at'): string {
  if (!field) return fallback;
  return allowed.includes(field) ? field : fallback;
}

/**
 * Clamps pagination parameters to safe bounds.
 */
export function safePagination(page?: number, limit?: number, maxLimit = 100): { page: number; limit: number; skip: number } {
  const p = Math.max(1, Math.min(parseInt(String(page)) || 1, 10000));
  const l = Math.max(1, Math.min(parseInt(String(limit)) || 25, maxLimit));
  return { page: p, limit: l, skip: (p - 1) * l };
}

/**
 * Validates UUID format.
 */
export function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

/**
 * Validates ISO date string format.
 */
export function isValidDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?Z?)?$/.test(value) && !isNaN(Date.parse(value));
}

/**
 * Validates sort order.
 */
export function safeSortOrder(order?: string): 'asc' | 'desc' {
  return order === 'asc' ? 'asc' : 'desc';
}
