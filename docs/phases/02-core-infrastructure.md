# Phase 2: Core Infrastructure

## Objective

Build the foundational components: HTTP client, authentication, error handling, and shared utilities.

## Tasks

### 2.1 Configuration Management

Create `src/config.ts`:
- Load environment variables
- Validate required configuration
- Export typed configuration object

```typescript
interface Config {
  email: string;
  apiKey: string;
  userAgent: string;
  baseUrl: string; // default: https://api.freelo.io/v1
}
```

### 2.2 HTTP Client Implementation

Create `src/client/http-client.ts`:

**Features:**
- HTTP Basic Authentication
- Required User-Agent header
- JSON request/response handling
- Rate limit detection (429 status)
- Automatic retry with backoff (optional)
- Request/response logging (debug mode)

**Methods:**
```typescript
class FreeloClient {
  get<T>(path: string, params?: Record<string, any>): Promise<T>
  post<T>(path: string, data?: any): Promise<T>
  put<T>(path: string, data?: any): Promise<T>
  patch<T>(path: string, data?: any): Promise<T>
  delete<T>(path: string): Promise<T>
  uploadFile(path: string, file: Buffer, filename: string): Promise<T>
  downloadFile(path: string): Promise<Buffer>
}
```

### 2.3 Error Handling

Create `src/utils/errors.ts`:

**Custom Error Classes:**
```typescript
class FreeloApiError extends Error {
  statusCode: number;
  response?: any;
}

class AuthenticationError extends FreeloApiError {}
class NotFoundError extends FreeloApiError {}
class RateLimitError extends FreeloApiError {
  retryAfter: number; // seconds
}
class ValidationError extends FreeloApiError {
  errors: Record<string, string[]>;
}
```

**Error Mapping:**
- 401 → AuthenticationError
- 404 → NotFoundError
- 422 → ValidationError
- 429 → RateLimitError
- 5xx → FreeloApiError

### 2.4 Response Types

Create `src/client/types.ts`:

Define TypeScript interfaces for API responses based on OpenAPI spec and SDK models:
- `Project`, `ProjectFull`, `ProjectWithTasklists`
- `Task`, `TaskFull`, `TaskDetail`
- `Tasklist`
- `User`, `UserBasic`
- `Comment`
- `WorkReport`
- `File`
- `PaginatedResponse<T>`
- etc.

### 2.5 Utility Functions

**Pagination (`src/utils/pagination.ts`):**
```typescript
interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  perPage: number;
  hasMore: boolean;
}

function buildPaginationParams(page?: number): Record<string, string>
function parsePaginatedResponse<T>(response: any): PaginatedResult<T>
```

**Currency (`src/utils/currency.ts`):**
```typescript
// Convert display amount to API format
function toApiCurrency(amount: number): string  // 1000.25 → "100025"

// Convert API format to display amount
function fromApiCurrency(value: string): number // "100025" → 1000.25
```

**Date Formatting (`src/utils/dates.ts`):**
```typescript
function formatDate(date: Date): string  // → "2024-01-15"
function formatDateTime(date: Date): string  // → "2024-01-15T10:30:00"
```

### 2.6 Zod Schema Foundation

Create `src/schemas/common.ts`:

```typescript
import { z } from 'zod';

// Common reusable schemas
export const idSchema = z.number().int().positive();
export const uuidSchema = z.string().uuid();
export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const currencySchema = z.string().regex(/^\d+$/);
export const paginationSchema = z.object({
  page: z.number().int().min(0).optional(),
});

// Currency types
export const currencyCodeSchema = z.enum(['CZK', 'EUR', 'USD']);

// Priority
export const prioritySchema = z.enum(['h', 'm', 'l']); // high, medium, low
```

## Deliverables

- [ ] Configuration management with validation
- [ ] HTTP client with all required methods
- [ ] Error classes and error mapping
- [ ] API response type definitions
- [ ] Pagination utilities
- [ ] Currency conversion utilities
- [ ] Date formatting utilities
- [ ] Common Zod schemas

## Dependencies

- Phase 1 completed

## Estimated Complexity

Medium - Core infrastructure, reused throughout
