import { join } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const root = join(__dirname, "..", "frontend");

const PORT = Number(process.env.FRONTEND_PORT) || 5173;

Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    let pathname = url.pathname;
    if (pathname === "/") pathname = "/index.html";

    const safe = pathname.replace(/\.\./g, "").replace(/^\/+/, "");
    const filePath = join(root, safe);
    const file = Bun.file(filePath);
    if (await file.exists()) {
      return new Response(file);
    }
    return new Response("Not found", { status: 404 });
  },
});

console.log(`Frontend ShareRide TN → http://localhost:${PORT}`);
