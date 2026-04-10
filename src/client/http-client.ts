import { createFreelo, call, type CallOptions } from "@freeloapp/js-sdk";
import {
  FreeloApiError,
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
} from "../utils/errors.js";
import { logger } from "../utils/logger.js";

type SdkClient = ReturnType<typeof createFreelo>;

interface SdkResult {
  data: unknown;
  error: unknown;
  response?: Response;
}

export class FreeloHttpClient {
  private readonly client: SdkClient;
  private readonly maxRetries: number;

  private constructor(client: SdkClient, maxRetries: number) {
    this.client = client;
    this.maxRetries = maxRetries;
  }

  static fromBasicAuth(
    email: string,
    apiKey: string,
    userAgent: string,
    baseUrl?: string,
    maxRetries: number = 2,
  ): FreeloHttpClient {
    const client = createFreelo({
      auth: { type: "basic", email, apiKey },
      userAgent,
      baseUrl,
    });
    return new FreeloHttpClient(client, maxRetries);
  }

  static fromBearerToken(
    token: string,
    userAgent: string,
    baseUrl?: string,
    maxRetries: number = 2,
  ): FreeloHttpClient {
    const client = createFreelo({
      auth: { type: "bearer", token },
      userAgent,
      baseUrl,
    });
    return new FreeloHttpClient(client, maxRetries);
  }

  private throwMappedError(
    status: number,
    errorBody: unknown,
    url: string,
  ): never {
    const message =
      typeof errorBody === "object" &&
      errorBody !== null &&
      "message" in errorBody
        ? String((errorBody as { message: unknown }).message)
        : `Request failed with status ${status}`;

    logger.error("API request failed", { status, message, url });

    switch (status) {
      case 401:
        throw new AuthenticationError(message, errorBody);
      case 404:
        throw new NotFoundError(message, errorBody);
      case 422: {
        const errors =
          typeof errorBody === "object" &&
          errorBody !== null &&
          "errors" in errorBody
            ? (errorBody as { errors: Record<string, string[]> }).errors
            : {};
        throw new ValidationError(message, errors, errorBody);
      }
      case 429: {
        const retryAfter = 60;
        throw new RateLimitError(message, retryAfter, errorBody);
      }
      default:
        throw new FreeloApiError(message, status, errorBody);
    }
  }

  private async withRetry<T>(
    fn: () => Promise<SdkResult>,
    url: string,
  ): Promise<T> {
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      const result = await fn();

      if (result.error !== undefined) {
        const status = result.response?.status;

        if (status === 429 && attempt < this.maxRetries) {
          const retryAfter = parseInt(
            result.response?.headers.get("Retry-After") ?? "60",
            10,
          );
          logger.warn("Rate limited, retrying", {
            attempt: attempt + 1,
            maxRetries: this.maxRetries,
            retryAfter,
            url,
          });
          await new Promise((r) => setTimeout(r, retryAfter * 1000));
          continue;
        }

        this.throwMappedError(status ?? 500, result.error, url);
      }

      return result.data as T;
    }

    throw new RateLimitError("Max retries exceeded", 60);
  }

  private async callApi<T>(
    options: Omit<CallOptions, "client">,
  ): Promise<T> {
    return this.withRetry<T>(
      async () => {
        const result = await call({
          ...options,
          client: this.client,
        });

        // Preserve old behavior: return undefined for 204 and non-JSON responses
        if (result.error === undefined) {
          const contentType = result.response?.headers.get("content-type");
          if (
            result.response?.status === 204 ||
            !contentType?.includes("application/json")
          ) {
            return {
              data: undefined,
              error: undefined,
              response: result.response,
            };
          }
        }

        return result as SdkResult;
      },
      options.url,
    );
  }

  async get<T>(path: string, params?: Record<string, string>): Promise<T> {
    return this.callApi<T>({
      method: "GET",
      url: path,
      query: params,
    });
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    return this.callApi<T>({
      method: "POST",
      url: path,
      body,
    });
  }

  async put<T>(path: string, body?: unknown): Promise<T> {
    return this.callApi<T>({
      method: "PUT",
      url: path,
      body,
    });
  }

  async patch<T>(path: string, body?: unknown): Promise<T> {
    return this.callApi<T>({
      method: "PATCH",
      url: path,
      body,
    });
  }

  async delete<T = void>(path: string, body?: unknown): Promise<T> {
    return this.callApi<T>({
      method: "DELETE",
      url: path,
      body,
    });
  }

  async uploadFile<T>(
    path: string,
    file: Buffer | Uint8Array,
    filename: string,
  ): Promise<T> {
    const formData = new FormData();
    const blob = new Blob([new Uint8Array(file)]);
    formData.append("file", blob, filename);

    return this.withRetry<T>(
      () =>
        this.client.post({
          url: path,
          body: formData,
          bodySerializer: null,
          headers: { "Content-Type": null },
        }) as Promise<SdkResult>,
      path,
    );
  }

  async downloadFile(path: string): Promise<Buffer> {
    const arrayBuffer = await this.withRetry<ArrayBuffer>(
      () =>
        this.client.get({
          url: path,
          parseAs: "arrayBuffer",
          headers: { "Content-Type": null },
        }) as Promise<SdkResult>,
      path,
    );
    return Buffer.from(arrayBuffer);
  }
}
