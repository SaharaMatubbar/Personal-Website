import { spawn } from "node:child_process";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";
import catalogue from "../src/music/catalogue.json" with { type: "json" };

const allowed = new Map(catalogue.filter((track) => track.verified).map((track) => [track.id, track.officialUrl]));

async function readJson(request: IncomingMessage) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 8_192) throw new Error("Request is too large.");
  }
  return JSON.parse(body) as { trackId?: string; url?: string };
}

async function extract(request: IncomingMessage, response: ServerResponse) {
  if (request.method !== "POST") {
    response.writeHead(405, { Allow: "POST" }).end("Method not allowed.");
    return;
  }

  try {
    const { trackId, url } = await readJson(request);
    if (!trackId || !url || allowed.get(trackId) !== url) {
      response.writeHead(400).end("Unknown track or source URL.");
      return;
    }

    const downloader = spawn("yt-dlp", [
      "--no-playlist", "--no-progress", "--format", "bestaudio", "--output", "-", url,
    ], { stdio: ["ignore", "pipe", "pipe"] });
    const converter = spawn("ffmpeg", [
      "-hide_banner", "-loglevel", "error", "-i", "pipe:0", "-vn",
      "-codec:a", "libmp3lame", "-q:a", "2", "-f", "mp3", "pipe:1",
    ], { stdio: ["pipe", "pipe", "pipe"] });

    const stop = () => {
      downloader.kill("SIGTERM");
      converter.kill("SIGTERM");
    };
    const unavailable = () => {
      stop();
      if (!response.headersSent) response.writeHead(503).end("Audio tools unavailable.");
      else response.destroy();
    };
    response.once("close", stop);
    downloader.once("error", unavailable);
    converter.once("error", unavailable);
    downloader.stderr.resume();
    converter.stderr.resume();
    converter.stdin.on("error", stop);
    downloader.stdout.pipe(converter.stdin);

    // Wait for actual MP3 data before reporting a successful response.
    converter.stdout.once("readable", () => {
      if (response.destroyed || response.writableEnded) return;
      if (!converter.stdout.readableLength) {
        response.writeHead(502).end("This track is unavailable.");
        return;
      }
      response.writeHead(200, {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      converter.stdout.pipe(response);
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request.";
    response.writeHead(400).end(message);
  }
}

export function audioExtractionPlugin(): Plugin {
  const middleware = (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    if (!["/api/audio/extract", "/api/audio/extract.php"].includes(request.url?.split("?")[0] ?? "")) return next();
    void extract(request, response);
  };
  return {
    name: "vinyl-audio-extraction",
    configureServer(server) { server.middlewares.use(middleware); },
    configurePreviewServer(server) { server.middlewares.use(middleware); },
  };
}
