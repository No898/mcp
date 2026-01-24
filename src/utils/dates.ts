/**
 * Format a Date object to a date string for the Freelo API.
 * @example formatDate(new Date("2024-01-15")) → "2024-01-15"
 */
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Format a Date object to a datetime string for the Freelo API.
 * @example formatDateTime(new Date("2024-01-15T10:30:00")) → "2024-01-15T10:30:00"
 */
export function formatDateTime(date: Date): string {
  const dateStr = formatDate(date);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${dateStr}T${hours}:${minutes}:${seconds}`;
}

/**
 * Parse an API date string to a Date object.
 * @example parseDate("2024-01-15") → Date
 */
export function parseDate(dateStr: string): Date {
  return new Date(dateStr);
}

/**
 * Parse an API datetime string to a Date object.
 * @example parseDateTime("2024-01-15T10:30:00") → Date
 */
export function parseDateTime(dateTimeStr: string): Date {
  return new Date(dateTimeStr);
}

/**
 * Get today's date formatted for the API.
 */
export function today(): string {
  return formatDate(new Date());
}
