export interface Config {
  email: string;
  apiKey: string;
  userAgent: string;
  baseUrl: string;
}

function getEnvVar(name: string, defaultValue?: string): string {
  const value = process.env[name];
  if (!value && defaultValue === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? defaultValue!;
}

export const config: Config = {
  email: getEnvVar("FREELO_EMAIL"),
  apiKey: getEnvVar("FREELO_API_KEY"),
  userAgent: getEnvVar(
    "FREELO_USER_AGENT",
    "FreeloMCP/1.0 (freelo-mcp@example.com)"
  ),
  baseUrl: getEnvVar("FREELO_BASE_URL", "https://api.freelo.io/v1"),
};
