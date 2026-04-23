export const MCP_STREAMABLE_HTTP_ACCEPT = "application/json, text/event-stream";

export interface JsonRpcResponse {
  jsonrpc?: string;
  id?: number | string | null;
  result?: unknown;
  error?: unknown;
}

type SessionManagerInternals = {
  sessions?: Map<
    string,
    {
      transport: {
        onclose?: (() => void) | undefined;
      };
    }
  >;
};

export function parseJsonRpcResponse(res: {
  body: unknown;
  text?: string;
}): JsonRpcResponse {
  if (
    res.body &&
    typeof res.body === "object" &&
    Object.keys(res.body).length > 0
  ) {
    return res.body as JsonRpcResponse;
  }

  const dataLine = res.text
    ?.split(/\r?\n/)
    .find((line) => line.startsWith("data: "));

  if (!dataLine) {
    throw new Error(`No JSON-RPC response found: ${res.text ?? ""}`);
  }

  return JSON.parse(dataLine.slice("data: ".length)) as JsonRpcResponse;
}

export function disableTransportOnCloseCallbacks(manager: unknown): void {
  const sessions = (manager as SessionManagerInternals).sessions;

  for (const session of sessions?.values() ?? []) {
    session.transport.onclose = undefined;
  }
}
