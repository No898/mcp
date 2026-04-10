#!/usr/bin/env node
import { config } from "./config.js";

if (config.transport === "http") {
  const { startHttpServer } = await import("./server-http.js");
  await startHttpServer();
} else {
  const { startStdioServer } = await import("./server-stdio.js");
  await startStdioServer();
}
