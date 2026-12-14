import "dotenv/config";
import { createApp } from "./app.js";

const port = Number(process.env.PORT || 5174);
const { app, db } = createApp();

db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(new Date().toISOString());

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`[studio-vlnka] API listening on http://localhost:${port}`);
  if (process.env.NODE_ENV !== "production") {
    console.log("[studio-vlnka] Frontend dev server: http://localhost:5173");
  }
});

function shutdown(signal: string) {
  console.log(`[studio-vlnka] ${signal}, shutting down`);
  server.close(() => {
    try {
      db.close();
    } finally {
      process.exit(0);
    }
  });
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
