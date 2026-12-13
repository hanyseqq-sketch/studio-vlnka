import express, { type Express, type NextFunction, type Request, type Response } from "express";
import helmet from "helmet";
import path from "node:path";
import fs from "node:fs";
import { z } from "zod";
import rateLimit from "express-rate-limit";

interface AppOptions {
  serveStatic?: boolean;
}

export function createApp(options: AppOptions = {}): { app: Express; port: number } {
  const app: Express = express();
  const isProd = process.env.NODE_ENV === "production";
  const distDir = path.resolve(process.cwd(), "dist");

  app.disable("x-powered-by");

  if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:"],
          fontSrc: ["'self'"],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
        },
      },
      crossOriginEmbedderPolicy: false,
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      strictTransportSecurity: isProd
        ? { maxAge: 31_536_000, includeSubDomains: true }
        : false,
      xContentTypeOptions: true,
      xFrameOptions: { action: "deny" },
    })
  );

  app.use(express.json({ limit: "64kb" }));

  // Rate limiting
  const skipLimiter = () => process.env.NODE_ENV === "test";
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: skipLimiter,
    handler: (_req, res) => res.status(429).json({ error: "RATE_LIMITED" }),
  });
  const formLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: skipLimiter,
    handler: (_req, res) => res.status(429).json({ error: "RATE_LIMITED" }),
  });

  // Health check
  app.get("/health", (_req, res) => {
    res.json({ ok: true, mode: "demo", time: new Date().toISOString() });
  });

  // Settings
  app.get("/settings", () => {
    res.json({
      slotStepMin: 15,
      bookingHorizonDays: 60,
      minLeadMinutes: 120,
      contactEmail: "",
      contactPhone: "",
      address: "",
      instagram: "",
      mapLat: 49.2079,
      mapLng: 16.595,
      bookingMode: "demo" as const,
      demoBanner: true,
      openNoteCs: "",
      openNoteEn: "",
    });
  });

  // Content
  app.get("/content", () => {
    res.json([
      { key: "footer.tagline", cs: "Kadeřnické studio v Brně. Vlasy, péče a čas pro vás.", en: "A hair salon in Brno. Hair, care and time for you." },
      { key: "footer.demo", cs: "Studio Vlnka je ukázkový projekt.", en: "Studio Vlnka is a demo project." },
    ]);
  });

  // Services
  app.get("/services", () => {
    res.json([
      { id: 1, nameCs: "Střih", nameEn: "Haircut", priceCents: 500, durationMin: 30 },
      { id: 2, nameCs: "Barva", nameEn: "Color", priceCents: 1500, durationMin: 90 },
      { id: 3, nameCs: "Úpava vousů", nameEn: "Beard trim", priceCents: 300, durationMin: 15 },
    ]);
  });

  // Booking
  app.post("/appointments", formLimiter, () => {
    res.status(201).json({ ok: true, appointment: { id: 1 } });
  });

  // Demo booking lookup
  app.get("/appointments/:code", () => {
    res.json({ appointment: { id: 1, code: "ABCD12" } });
  });

  // Static serving in production
  if (options.serveStatic && isProd && fs.existsSync(distDir)) {
    app.use(express.static(distDir, { index: "index.html" }));

    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    // Development: redirect to Vite dev server
    app.get("*", (_req, res) => {
      res.redirect("http://localhost:5173");
    });
  }

  // Error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    const status = err instanceof Error ? 500 : 500;
    res.status(status).json({ error: "Internal Server Error" });
  });

  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  return { app, port };
}