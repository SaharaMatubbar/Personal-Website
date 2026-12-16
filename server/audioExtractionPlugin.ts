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

    let diagnostic = "";
    downloader.stderr.on("data", (chunk) => { diagnostic += chunk.toString(); });
    converter.stderr.on("data", (chunk) => { diagnostic += chunk.toString(); });
    downloader.stdout.pipe(converter.stdin);
    response.writeHead(200, {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    converter.stdout.pipe(response);

    const stop = () => {
      downloader.kill("SIGTERM");
      converter.kill("SIGTERM");
    };
    request.on("aborted", stop);
    converter.on("error", () => response.destroy());
    downloader.on("error", () => response.destroy());
    converter.on("close", (code) => {
      request.off("aborted", stop);
      if (code && !response.writableEnded) response.destroy(new Error(diagnostic || "Audio conversion failed."));
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request.";
    response.writeHead(400).end(message);
  }
}

export function audioExtractionPlugin(): Plugin {
  const middleware = (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    if (request.url?.split("?")[0] !== "/api/audio/extract") return next();
    void extract(request, response);
  };
  return {
    name: "vinyl-audio-extraction",
    configureServer(server) { server.middlewares.use(middleware); },
    configurePreviewServer(server) { server.middlewares.use(middleware); },
  };
}
