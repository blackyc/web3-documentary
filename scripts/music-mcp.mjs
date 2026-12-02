#!/usr/bin/env node
/**
 * Minimal JSON-RPC client for the local YuE2 Studio music MCP.
 *
 *   node scripts/music-mcp.mjs song_create '{"title":"...","style":"..."}'
 *   node scripts/music-mcp.mjs library_songs_list '{}'
 *
 * The server is a local HTTP MCP endpoint (default http://127.0.0.1:8791/mcp)
 * and is stateless, so no session handshake is required.
 */
const endpoint = process.env.MUSIC_MCP_URL ?? "http://127.0.0.1:8791/mcp";

const [tool, rawArgs = "{}"] = process.argv.slice(2);

if (!tool) {
  console.error("usage: node scripts/music-mcp.mjs <tool> '<json args>'");
  process.exit(2);
}

const response = await fetch(endpoint, {
  method: "POST",
  headers: {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: Date.now(),
    method: "tools/call",
    params: { name: tool, arguments: JSON.parse(rawArgs) },
  }),
});

const text = await response.text();
let payload;
try {
  payload = JSON.parse(text);
} catch {
  // Streamable-HTTP transports may answer with SSE frames.
  const line = text
    .split("\n")
    .find((entry) => entry.startsWith("data:"));
  payload = line ? JSON.parse(line.slice(5).trim()) : { raw: text };
}

if (payload.error) {
  console.error(JSON.stringify(payload.error, null, 2));
  process.exit(1);
}

for (const part of payload.result?.content ?? []) {
  console.log(part.type === "text" ? part.text : JSON.stringify(part));
}
