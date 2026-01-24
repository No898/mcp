import { config } from "../config.js";
import {
  FreeloApiError,
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
} from "../utils/errors.js";

export class FreeloHttpClient {
  private readonly baseUrl: string;
  private readonly headers: Record<string, string>;

  constructor() {
    this.baseUrl = config.baseUrl;
    const authToken = Buffer.from(`${config.email}:${config.apiKey}`).toString(
      "base64"
    );
    this.headers = {
      Authorization: `Basic ${authToken}`,
      "User-Agent": config.userAgent,
      "Content-Type": "application/json",
    };
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (response.ok) {
      const contentType = response.headers.get("content-type");
      if (contentType?.includes("application/json")) {
        return response.json() as Promise<T>;
      }
      return undefined as T;
    }

    let responseBody: unknown;
    try {
      responseBody = await response.json();
    } catch {
      responseBody = await response.text().catch(() => undefined);
    }

    const message =
      typeof responseBody === "object" &&
      responseBody !== null &&
      "message" in responseBody
        ? String((responseBody as { message: unknown }).message)
        : response.statusText;

    switch (response.status) {
      case 401:
        throw new AuthenticationError(message, responseBody);
      case 404:
        throw new NotFoundError(message, responseBody);
      case 422: {
        const errors =
          typeof responseBody === "object" &&
          responseBody !== null &&
          "errors" in responseBody
            ? (responseBody as { errors: Record<string, string[]> }).errors
            : {};
        throw new ValidationError(message, errors, responseBody);
      }
      case 429: {
        const retryAfter = parseInt(
          response.headers.get("Retry-After") ?? "60",
          10
        );
        throw new RateLimitError(message, retryAfter, responseBody);
      }
      default:
        throw new FreeloApiError(message, response.status, responseBody);
    }
  }

  async get<T>(path: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });
    }

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: this.headers,
    });

    return this.handleResponse<T>(response);
  }

  async post<T>(path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: this.headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    return this.handleResponse<T>(response);
  }

  async put<T>(path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: "PUT",
      headers: this.headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    return this.handleResponse<T>(response);
  }

  async patch<T>(path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: "PATCH",
      headers: this.headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    return this.handleResponse<T>(response);
  }

  async delete<T = void>(path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: "DELETE",
      headers: this.headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    return this.handleResponse<T>(response);
  }

  async uploadFile<T>(
    path: string,
    file: Buffer | Uint8Array,
    filename: string
  ): Promise<T> {
    const formData = new FormData();
    const blob = new Blob([new Uint8Array(file)]);
    formData.append("file", blob, filename);

    const headers = { ...this.headers };
    delete headers["Content-Type"]; // Let fetch set the multipart boundary

    const response = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers,
      body: formData,
    });

    return this.handleResponse<T>(response);
  }

  async downloadFile(path: string): Promise<Buffer> {
    const headers = { ...this.headers };
    delete headers["Content-Type"];

    const response = await fetch(`${this.baseUrl}${path}`, {
      method: "GET",
      headers,
    });

    if (!response.ok) {
      await this.handleResponse<never>(response);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }
}

export const httpClient = new FreeloHttpClient();
