/**
 * Utility functions for building query parameters for the Freelo API.
 */

/**
 * Expand an array into indexed query params (e.g., `key[0]=val&key[1]=val`).
 */
export function addArrayParams(
  params: Record<string, string>,
  key: string,
  values?: (string | number)[]
): void {
  if (values) {
    values.forEach((value, i) => {
      params[`${key}[${i}]`] = String(value);
    });
  }
}

/**
 * Add a page parameter using Freelo's `p` key (0-indexed).
 */
export function addPageParam(
  params: Record<string, string>,
  page?: number
): void {
  if (page !== undefined) {
    params.p = String(page);
  }
}

/**
 * Add ordering parameters (order_by, order).
 */
export function addOrderParams(
  params: Record<string, string>,
  orderBy?: string,
  order?: string
): void {
  if (orderBy) params.order_by = orderBy;
  if (order) params.order = order;
}

/**
 * Add a string param if defined.
 */
export function addStringParam(
  params: Record<string, string>,
  key: string,
  value?: string
): void {
  if (value !== undefined) {
    params[key] = value;
  }
}

/**
 * Add a numeric param (converted to string) if defined.
 */
export function addNumericParam(
  params: Record<string, string>,
  key: string,
  value?: number
): void {
  if (value !== undefined) {
    params[key] = String(value);
  }
}
