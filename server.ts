import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type Request, type Response } from "express";
import { createGatewayApp } from "./src/gatewayApp.ts";

const PORT = 3000;
const HOST = "0.0.0.0";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = createGatewayApp();
  const clientDistDir = path.resolve(__dirname, "dist/client");
  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else if (existsSync(clientDistDir)) {
    app.use(express.static(clientDistDir));
    app.get("*splat", (_req: Request, res: Response) => {
      res.sendFile(path.join(clientDistDir, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`ANY-MODEL-X gateway & UI listening on http://${HOST}:${PORT}`);
  });
}

void startServer();
