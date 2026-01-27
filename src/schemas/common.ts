import { z } from "zod";

/**
 * Schema conventions for Freelo MCP tools:
 *
 * - Create schemas: use `.optional()` — omit the field to use the default.
 * - Update schemas: use `.nullable().optional()` — pass `null` to clear
 *   a value, omit to leave unchanged.
 */

// ============================================================================
// Identifier Schemas
// ============================================================================

/** Positive integer ID */
export const idSchema = z.number().int().positive();

/** UUID string */
export const uuidSchema = z.string().uuid();

// ============================================================================
// Date Schemas
// ============================================================================

/** Date string in YYYY-MM-DD format */
export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
  message: "Date must be in YYYY-MM-DD format",
});

/** DateTime string in ISO format */
export const dateTimeSchema = z.string().regex(
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/,
  { message: "DateTime must be in YYYY-MM-DDTHH:mm:ss format" }
);

// ============================================================================
// Currency Schemas
// ============================================================================

/** Currency amount as cents string (e.g., "100025" = 1000.25) */
export const currencyAmountSchema = z.string().regex(/^\d+$/, {
  message: "Currency amount must be a string of digits (cents)",
});

/** Currency code */
export const currencyCodeSchema = z.enum(["CZK", "EUR", "USD"]);

/** Full currency object */
export const currencySchema = z.object({
  amount: currencyAmountSchema,
  currency: currencyCodeSchema,
});

// ============================================================================
// State Schemas
// ============================================================================

/** Entity state type */
export const stateTypeSchema = z.enum([
  "active",
  "archived",
  "finished",
  "deleted",
  "template",
]);

/** Full state object */
export const stateSchema = z.object({
  id: idSchema,
  state: stateTypeSchema,
});

// ============================================================================
// Priority Schema
// ============================================================================

/** Task priority: h(igh), m(edium), l(ow) */
export const prioritySchema = z.enum(["h", "m", "l"]);

// ============================================================================
// Pagination Schemas
// ============================================================================

/** Pagination parameters (0-indexed page) */
export const paginationSchema = z.object({
  page: z.number().int().min(0).optional(),
});

export type Pagination = z.infer<typeof paginationSchema>;

// ============================================================================
// User Schemas
// ============================================================================

/** Basic user reference */
export const userBasicSchema = z.object({
  id: idSchema,
  fullname: z.string(),
});

// ============================================================================
// Common Input Schemas
// ============================================================================

/** Schema for optional date range filters */
export const dateRangeSchema = z.object({
  date_from: dateSchema.optional(),
  date_to: dateSchema.optional(),
});

/** Schema for optional worker filter */
export const workerFilterSchema = z.object({
  worker_id: idSchema.optional(),
});

// ============================================================================
// Type Exports
// ============================================================================

export type CurrencyCode = z.infer<typeof currencyCodeSchema>;
export type StateType = z.infer<typeof stateTypeSchema>;
export type Priority = z.infer<typeof prioritySchema>;
export type UserBasic = z.infer<typeof userBasicSchema>;
export type Currency = z.infer<typeof currencySchema>;
export type State = z.infer<typeof stateSchema>;
