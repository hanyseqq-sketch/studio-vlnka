import express, { type Express, type NextFunction, type Request, type Response } from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "node:path";
import fs from "node:fs";
import { z } from "zod";
import { openDb, type Db } from "./db.js";
import {
  AppError,
  addDaysISO,
  buildSlots,
  daysBetween,
  isValidISODate,
  makeAppointmentCode,
  minToTime,
  minutesNow,
  timeToMin,
  todayISO,
  weekdayOf,
  type DayWindow,
} from "./pricing.js";
import {
  attachAuth,
  clearSessionCookie,
  createSession,
  destroySession,
  hashPassword,
  requireAuth,
  requireCsrf,
  requireRole,
  safeUser,
  setSessionCookie,
  verifyPassword,
} from "./auth.js";
import {
  appointmentLookupSchema,
  appointmentSchema,
  availabilityQuerySchema,
  contentSchema,
  loginSchema,
  messageSchema,
  newsletterSchema,
  passwordChangeSchema,
  quoteQuerySchema,
  reviewSchema,
  serviceSchema,
  SETTINGS_WHITELIST,
  settingsSchema,
  statusSchema,
  stylistSchema,
  timeOffSchema,
  userCreateSchema,
  userUpdateSchema,
} from "./validation.js";

interface ServiceRow {
  id: number;
  slug: string;
  name_cs: string;
  name_en: string;
  desc_cs: string;
  desc_en: string;
  category: "cut" | "color" | "care" | "styling";
  duration_min: number;
  price_cents: number;
  image: string;
  active: number;
  sort: number;
  created_at: string;
  updated_at: string;
}

interface StylistRow {
  id: number;
  slug: string;
  name: string;
  role_cs: string;
  role_en: string;
  bio_cs: string;
  bio_en: string;
  image: string;
  active: number;
  sort: number;
  created_at: string;
  updated_at: string;
}

interface HourRow {
  id: number;
  stylist_id: number;
  weekday: number;
  start_min: number;
  end_min: number;
}

interface AppointmentRow {
  id: number;
  code: string;
  idempotency_key: string | null;
  service_id: number;
  stylist_id: number;
  date: string;
  start_min: number;
  end_min: number;
  duration_min: number;
  price_cents: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  notes: string;
  status: "pending" | "confirmed" | "cancelled";
  created_at: string;
  updated_at: string;
}

interface ReviewRow {
  id: number;
  author: string;
  service: string;
  rating: number;
  text_cs: string;
  text_en: string;
  visit_date: string;
  source: string;
  published: number;
  demo: number;
  created_at: string;
}

const now = () => new Date().toISOString();

function num(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function getSettings(db: Db): Record<string, string> {
  const rows = db.prepare("SELECT key, value FROM settings").all() as Array<{
    key: string;
    value: string;
  }>;
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

interface BookingRules {
  stepMin: number;
  horizonDays: number;
  minLeadMinutes: number;
}

function getRules(db: Db): BookingRules {
  const s = getSettings(db);
  return {
    stepMin: Math.max(5, num(s.slot_step_min, 15)),
    horizonDays: Math.max(1, num(s.booking_horizon_days, 60)),
    minLeadMinutes: Math.max(0, num(s.min_lead_minutes, 120)),
  };
}

function publicSettings(db: Db) {
  const s = getSettings(db);
  return {
    slotStepMin: Math.max(5, num(s.slot_step_min, 15)),
    bookingHorizonDays: Math.max(1, num(s.booking_horizon_days, 60)),
    minLeadMinutes: Math.max(0, num(s.min_lead_minutes, 120)),
    contactEmail: s.contact_email || "",
    contactPhone: s.contact_phone || "",
    address: s.address || "",
    instagram: s.instagram || "",
    mapLat: num(s.map_lat, 49.2079),
    mapLng: num(s.map_lng, 16.595),
    bookingMode: "demo" as const,
    demoBanner: s.demo_banner !== "0",
    openNoteCs: s.salon_open_note_cs || "",
    openNoteEn: s.salon_open_note_en || "",
  };
}

function serviceOut(row: ServiceRow) {
  return {
    id: row.id,
    slug: row.slug,
    nameCs: row.name_cs,
    nameEn: row.name_en,
    descCs: row.desc_cs,
    descEn: row.desc_en,
    category: row.category,
    durationMin: row.duration_min,
    priceCents: row.price_cents,
    image: row.image,
    active: !!row.active,
    sort: row.sort,
  };
}

function stylistOut(
  row: StylistRow,
  serviceSlugs: string[],
  hours: Array<{ weekday: number; startMin: number; endMin: number }>
) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    roleCs: row.role_cs,
    roleEn: row.role_en,
    bioCs: row.bio_cs,
    bioEn: row.bio_en,
    image: row.image,
    active: !!row.active,
    sort: row.sort,
    serviceSlugs,
    hours,
  };
}

function getServiceBySlug(db: Db, slug: string): ServiceRow | undefined {
  return db.prepare("SELECT * FROM services WHERE slug = ?").get(slug) as
    | ServiceRow
    | undefined;
}

function getServiceById(db: Db, id: number): ServiceRow | undefined {
  return db.prepare("SELECT * FROM services WHERE id = ?").get(id) as ServiceRow | undefined;
}

function getStylistBySlug(db: Db, slug: string): StylistRow | undefined {
  return db.prepare("SELECT * FROM stylists WHERE slug = ?").get(slug) as StylistRow | undefined;
}

function getStylistById(db: Db, id: number): StylistRow | undefined {
  return db.prepare("SELECT * FROM stylists WHERE id = ?").get(id) as StylistRow | undefined;
}

function serviceSlugsForStylist(db: Db, stylistId: number): string[] {
  const rows = db
    .prepare(
      `SELECT s.slug FROM stylist_services ss JOIN services s ON s.id = ss.service_id
       WHERE ss.stylist_id = ? ORDER BY s.sort`
    )
    .all(stylistId) as Array<{ slug: string }>;
  return rows.map((r) => r.slug);
}

function hoursForStylist(db: Db, stylistId: number) {
  const rows = db
    .prepare(
      "SELECT * FROM working_hours WHERE stylist_id = ? ORDER BY weekday, start_min"
    )
    .all(stylistId) as unknown as HourRow[];
  return rows.map((r) => ({ weekday: r.weekday, startMin: r.start_min, endMin: r.end_min }));
}

function stylistsForService(db: Db, serviceId: number): StylistRow[] {
  return db
    .prepare(
      `SELECT st.* FROM stylists st
       JOIN stylist_services ss ON ss.stylist_id = st.id
       WHERE ss.service_id = ? AND st.active = 1
       ORDER BY st.sort, st.id`
    )
    .all(serviceId) as unknown as StylistRow[];
}

function isStylistOff(db: Db, stylistId: number, date: string): boolean {
  const row = db
    .prepare(
      `SELECT COUNT(*) AS n FROM time_off
       WHERE stylist_id = ? AND start_date <= ? AND end_date >= ?`
    )
    .get(stylistId, date, date) as { n: number };
  return row.n > 0;
}

function busyFor(db: Db, stylistId: number, date: string): Array<{ startMin: number; endMin: number }> {
  const rows = db
    .prepare(
      `SELECT start_min, end_min FROM appointments
       WHERE stylist_id = ? AND date = ? AND status IN ('pending','confirmed')`
    )
    .all(stylistId, date) as Array<{ start_min: number; end_min: number }>;
  return rows.map((r) => ({ startMin: r.start_min, endMin: r.end_min }));
}

interface DaySlots {
  date: string;
  weekday: number;
  closed: boolean;
  slots: Array<{ time: string; startMin: number; endMin: number; stylistSlugs: string[] }>;
}

function slotsForDay(
  db: Db,
  service: ServiceRow,
  stylists: StylistRow[],
  date: string,
  rules: BookingRules,
  current: Date
): DaySlots {
  const weekday = weekdayOf(date);
  const today = todayISO(current);
  const earliest =
    date === today ? minutesNow(current) + rules.minLeadMinutes : 0;
  const merged = new Map<number, { time: string; startMin: number; endMin: number; stylistSlugs: Set<string> }>();

  for (const stylist of stylists) {
    if (isStylistOff(db, stylist.id, date)) continue;
    const windows = hoursForStylist(db, stylist.id).filter((h) => h.weekday === weekday);
    if (windows.length === 0) continue;
    const busy = busyFor(db, stylist.id, date);
    for (const window of windows) {
      const slots = buildSlots({
        window: window as DayWindow,
        durationMin: service.duration_min,
        stepMin: rules.stepMin,
        busy,
        earliestStartMin: earliest,
      });
      for (const slot of slots) {
        const existing = merged.get(slot.startMin);
        if (existing) existing.stylistSlugs.add(stylist.slug);
        else
          merged.set(slot.startMin, {
            time: slot.time,
            startMin: slot.startMin,
            endMin: slot.endMin,
            stylistSlugs: new Set([stylist.slug]),
          });
      }
    }
  }

  const slots = [...merged.values()]
    .sort((a, b) => a.startMin - b.startMin)
    .map((slot) => ({ ...slot, stylistSlugs: [...slot.stylistSlugs] }));

  return { date, weekday, closed: slots.length === 0, slots };
}

function appointmentOut(
  row: AppointmentRow,
  service?: ServiceRow | null,
  stylist?: StylistRow | null
) {
  return {
    id: row.id,
    code: row.code,
    date: row.date,
    time: minToTime(row.start_min),
    endTime: minToTime(row.end_min),
    startMin: row.start_min,
    endMin: row.end_min,
    durationMin: row.duration_min,
    priceCents: row.price_cents,
    status: row.status,
    serviceSlug: service?.slug ?? null,
    serviceNameCs: service?.name_cs ?? null,
    serviceNameEn: service?.name_en ?? null,
    stylistSlug: stylist?.slug ?? null,
    stylistName: stylist?.name ?? null,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    phone: row.phone,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Public booking lookup retains the response shape without returning contact data. */
function publicAppointmentOut(
  row: AppointmentRow,
  service?: ServiceRow | null,
  stylist?: StylistRow | null
) {
  return {
    ...appointmentOut(row, service, stylist),
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    notes: "",
  };
}

function csvCell(value: unknown): string {
  const str = value == null ? "" : String(value);
  return /[";\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export interface AppOptions {
  db?: Db;
  dbPath?: string;
  serveStatic?: boolean;
}

export function createApp(options: AppOptions = {}): { app: Express; db: Db } {
  const db =
    options.db ?? openDb(options.dbPath ?? process.env.DB_PATH ?? "./data/studio-vlnka.db");
  const app = express();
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
  app.use((req, res, next) => {
    if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) return next();
    const origin = req.header("origin");
    if (!origin) return next();
    try {
      const o = new URL(origin);
      const allowed = (process.env.ALLOWED_ORIGIN || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean)
        .map((value) => {
          try {
            // Accept a bare hostname or a URL with a trailing slash in Render env vars.
            return new URL(value.includes("://") ? value : `https://${value}`).origin;
          } catch {
            return "";
          }
        });
      const requestHost = req.headers.host?.toLowerCase();
      const sameOrigin = Boolean(requestHost && o.host.toLowerCase() === requestHost);
      const ok = sameOrigin || allowed.includes(o.origin);
      if (!ok) return res.status(403).json({ error: "ORIGIN_REJECTED" });
    } catch {
      return res.status(403).json({ error: "ORIGIN_REJECTED" });
    }
    next();
  });
  app.use(attachAuth(db));
  app.use("/api", (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });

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
  const appointmentLookupLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 8,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: skipLimiter,
    handler: (_req, res) => res.status(429).json({ error: "RATE_LIMITED" }),
  });
  const bookingLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 40,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skip: skipLimiter,
    handler: (_req, res) => res.status(429).json({ error: "RATE_LIMITED" }),
  });

  const api = express.Router();

  api.get("/health", (_req, res) => {
    res.json({ ok: true, mode: "demo", time: now() });
  });

  api.get("/settings", (_req, res) => {
    res.json(publicSettings(db));
  });

  api.get("/content", (_req, res) => {
    const rows = db
      .prepare("SELECT key, value_cs, value_en FROM content ORDER BY key")
      .all() as Array<{ key: string; value_cs: string; value_en: string }>;
    res.json(rows.map((r) => ({ key: r.key, cs: r.value_cs, en: r.value_en })));
  });

  api.get("/services", (_req, res) => {
    const rows = db
      .prepare("SELECT * FROM services WHERE active = 1 ORDER BY sort, id")
      .all() as unknown as ServiceRow[];
    res.json(rows.map(serviceOut));
  });

  api.get("/services/:slug", (req, res, next) => {
    try {
      const service = getServiceBySlug(db, req.params.slug);
      if (!service || !service.active) throw new AppError(404, "NOT_FOUND");
      const stylists = stylistsForService(db, service.id);
      res.json({
        service: serviceOut(service),
        stylists: stylists.map((s) =>
          stylistOut(s, serviceSlugsForStylist(db, s.id), hoursForStylist(db, s.id))
        ),
      });
    } catch (err) {
      next(err);
    }
  });

  api.get("/stylists", (_req, res) => {
    const rows = db
      .prepare("SELECT * FROM stylists WHERE active = 1 ORDER BY sort, id")
      .all() as unknown as StylistRow[];
    res.json(
      rows.map((s) => stylistOut(s, serviceSlugsForStylist(db, s.id), hoursForStylist(db, s.id)))
    );
  });

  api.get("/availability", (req, res, next) => {
    try {
      const query = availabilityQuerySchema.parse(req.query);
      const service = getServiceBySlug(db, query.service);
      if (!service || !service.active) throw new AppError(404, "SERVICE_NOT_FOUND");

      let stylists = stylistsForService(db, service.id);
      if (query.stylist) {
        const stylist = getStylistBySlug(db, query.stylist);
        if (!stylist || !stylist.active) throw new AppError(404, "STYLIST_NOT_FOUND");
        stylists = stylists.filter((s) => s.id === stylist.id);
        if (stylists.length === 0) throw new AppError(400, "STYLIST_NOT_AVAILABLE");
      }

      const rules = getRules(db);
      const current = new Date();
      const today = todayISO(current);
      const from = query.from && isValidISODate(query.from) ? query.from : today;
      const start = from < today ? today : from;
      const maxDate = addDaysISO(today, rules.horizonDays);
      const days: DaySlots[] = [];
      const requested = query.days;

      for (let i = 0; i < requested; i += 1) {
        const date = addDaysISO(start, i);
        if (date > maxDate) break;
        days.push(slotsForDay(db, service, stylists, date, rules, current));
      }

      res.json({
        service: serviceOut(service),
        stylists: stylists.map((s) => ({ slug: s.slug, name: s.name })),
        horizonDays: rules.horizonDays,
        minLeadMinutes: rules.minLeadMinutes,
        days,
      });
    } catch (err) {
      next(err);
    }
  });

  api.get("/quote", (req, res, next) => {
    try {
      const query = quoteQuerySchema.parse(req.query);
      const service = getServiceBySlug(db, query.service);
      if (!service || !service.active) throw new AppError(404, "SERVICE_NOT_FOUND");
      const startMin = timeToMin(query.time);
      if (startMin === null) throw new AppError(400, "INVALID_TIME");
      if (!isValidISODate(query.date)) throw new AppError(400, "INVALID_DATE");

      const rules = getRules(db);
      const today = todayISO();
      if (query.date < today) throw new AppError(400, "DATE_IN_PAST");
      if (daysBetween(today, query.date) > rules.horizonDays)
        throw new AppError(400, "DATE_TOO_FAR");

      let stylists = stylistsForService(db, service.id);
      if (query.stylist) {
        const stylist = getStylistBySlug(db, query.stylist);
        if (!stylist || !stylist.active) throw new AppError(404, "STYLIST_NOT_FOUND");
        stylists = stylists.filter((s) => s.id === stylist.id);
      }
      if (stylists.length === 0) throw new AppError(400, "NO_STYLIST");

      const day = slotsForDay(db, service, stylists, query.date, rules, new Date());
      const slot = day.slots.find((s) => s.startMin === startMin);
      if (!slot) throw new AppError(409, "SLOT_UNAVAILABLE");

      res.json({
        service: serviceOut(service),
        date: query.date,
        time: slot.time,
        endTime: minToTime(slot.endMin),
        durationMin: service.duration_min,
        priceCents: service.price_cents,
        stylistSlugs: slot.stylistSlugs,
      });
    } catch (err) {
      next(err);
    }
  });

  api.post("/appointments", bookingLimiter, (req, res, next) => {
    try {
      const input = appointmentSchema.parse(req.body);

      const existing = db
        .prepare("SELECT * FROM appointments WHERE idempotency_key = ?")
        .get(input.idempotencyKey) as AppointmentRow | undefined;
      if (existing) {
        const service = getServiceById(db, existing.service_id);
        const stylist = getStylistById(db, existing.stylist_id);
        res.status(200).json({ appointment: appointmentOut(existing, service, stylist), alreadyBooked: true });
        return;
      }

      const service = getServiceBySlug(db, input.serviceSlug);
      if (!service || !service.active) throw new AppError(404, "SERVICE_NOT_FOUND");
      const stylist = getStylistBySlug(db, input.stylistSlug);
      if (!stylist || !stylist.active) throw new AppError(404, "STYLIST_NOT_FOUND");

      const linked = serviceSlugsForStylist(db, stylist.id);
      if (!linked.includes(service.slug)) throw new AppError(400, "STYLIST_NOT_AVAILABLE");

      const rules = getRules(db);
      const today = todayISO();
      if (!isValidISODate(input.date)) throw new AppError(400, "INVALID_DATE");
      if (input.date < today) throw new AppError(400, "DATE_IN_PAST");
      if (daysBetween(today, input.date) > rules.horizonDays)
        throw new AppError(400, "DATE_TOO_FAR");

      const day = slotsForDay(db, service, [stylist], input.date, rules, new Date());
      const startMin = timeToMin(input.time);
      const slot = day.slots.find((s) => s.startMin === startMin);
      if (!slot) throw new AppError(409, "SLOT_UNAVAILABLE");

      let code = makeAppointmentCode();
      for (let i = 0; i < 6; i += 1) {
        const clash = db.prepare("SELECT 1 FROM appointments WHERE code = ?").get(code);
        if (!clash) break;
        code = makeAppointmentCode();
      }

      const timestamp = now();
      const result = db
        .prepare(
          `INSERT INTO appointments
            (code, idempotency_key, service_id, stylist_id, date, start_min, end_min,
             duration_min, price_cents, first_name, last_name, email, phone, notes,
             status, created_at, updated_at)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'pending', ?, ?)`
        )
        .run(
          code,
          input.idempotencyKey,
          service.id,
          stylist.id,
          input.date,
          slot.startMin,
          slot.endMin,
          service.duration_min,
          service.price_cents,
          input.firstName,
          input.lastName,
          input.email,
          input.phone,
          input.notes,
          timestamp,
          timestamp
        );

      const row = db
        .prepare("SELECT * FROM appointments WHERE id = ?")
        .get(Number(result.lastInsertRowid)) as unknown as AppointmentRow;
      res.status(201).json({ appointment: appointmentOut(row, service, stylist), alreadyBooked: false });
    } catch (err) {
      next(err);
    }
  });

  api.get("/appointments/:code", appointmentLookupLimiter, (req, res, next) => {
    try {
      const code = String(req.params.code || "").toUpperCase();
      const row = db.prepare("SELECT * FROM appointments WHERE code = ?").get(code) as
        | AppointmentRow
        | undefined;
      if (!row) throw new AppError(404, "NOT_FOUND");
      const service = getServiceById(db, row.service_id);
      const stylist = getStylistById(db, row.stylist_id);
      res.json({ appointment: publicAppointmentOut(row, service, stylist) });
    } catch (err) {
      next(err);
    }
  });

  api.post("/appointments/lookup", appointmentLookupLimiter, (req, res, next) => {
    try {
      const input = appointmentLookupSchema.parse(req.body);
      const code = input.code.toUpperCase();
      const row = db
        .prepare("SELECT * FROM appointments WHERE UPPER(code) = ?")
        .get(code) as AppointmentRow | undefined;
      if (!row) throw new AppError(404, "NOT_FOUND");
      const service = getServiceById(db, row.service_id);
      const stylist = getStylistById(db, row.stylist_id);
      res.json({ appointment: publicAppointmentOut(row, service, stylist) });
    } catch (err) {
      next(err);
    }
  });

  api.get("/reviews", (_req, res) => {
    const rows = db
      .prepare("SELECT * FROM reviews WHERE published = 1 ORDER BY visit_date DESC, id DESC")
      .all() as unknown as ReviewRow[];
    const reviews = rows.map((r) => ({
      id: r.id,
      author: r.author,
      service: r.service,
      rating: r.rating,
      textCs: r.text_cs,
      textEn: r.text_en,
      visitDate: r.visit_date,
      source: r.source,
      demo: !!r.demo,
    }));
    const count = reviews.length;
    const average = count
      ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / count) * 10) / 10
      : null;
    res.json({
      reviews,
      aggregate: { average, count, demo: reviews.some((r) => r.demo) },
    });
  });

  api.post("/newsletter", formLimiter, (req, res, next) => {
    try {
      const input = newsletterSchema.parse(req.body);
      const email = input.email.toLowerCase();
      const existing = db.prepare("SELECT id FROM newsletter WHERE email = ?").get(email);
      if (existing) {
        res.json({ ok: true, alreadySubscribed: true });
        return;
      }
      db.prepare("INSERT INTO newsletter (email, created_at) VALUES (?,?)").run(email, now());
      res.status(201).json({ ok: true, alreadySubscribed: false });
    } catch (err) {
      next(err);
    }
  });

  api.post("/messages", formLimiter, (req, res, next) => {
    try {
      const input = messageSchema.parse(req.body);
      db.prepare(
        "INSERT INTO messages (name, email, subject, message, created_at) VALUES (?,?,?,?,?)"
      ).run(input.name, input.email, input.subject, input.message, now());
      res.status(201).json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  const admin = express.Router();

  admin.post("/login", loginLimiter, (req, res, next) => {
    try {
      const input = loginSchema.parse(req.body);
      const row = db
        .prepare("SELECT * FROM users WHERE email = ?")
        .get(input.email.toLowerCase()) as
        | {
            id: number;
            email: string;
            password_hash: string;
            name: string;
            role: "admin" | "manager";
            active: number;
          }
        | undefined;
      if (!row || !row.active || !verifyPassword(input.password, row.password_hash)) {
        throw new AppError(401, "INVALID_CREDENTIALS");
      }
      const session = createSession(db, row.id);
      setSessionCookie(res, session.token, session.expiresAt);
      res.json({
        user: safeUser({ id: row.id, email: row.email, name: row.name, role: row.role }),
        csrf: session.csrf,
      });
    } catch (err) {
      next(err);
    }
  });

  admin.use(requireAuth);
  admin.use("/users", requireRole("admin"));

  admin.get("/me", (req, res) => {
    res.json({ user: req.user ? safeUser(req.user) : null, csrf: req.csrfToken });
  });

  admin.post("/logout", requireCsrf, (req, res) => {
    if (req.sessionId) destroySession(db, req.sessionId);
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  admin.get("/stats", (_req, res) => {
    const today = todayISO();
    const total = db.prepare("SELECT COUNT(*) AS n FROM appointments").get() as { n: number };
    const countBy = (status: string) =>
      (
        db.prepare("SELECT COUNT(*) AS n FROM appointments WHERE status = ?").get(status) as {
          n: number;
        }
      ).n;
    const revenue = db
      .prepare(
        "SELECT COALESCE(SUM(price_cents), 0) AS total FROM appointments WHERE status = 'confirmed'"
      )
      .get() as { total: number };
    const upcoming = db
      .prepare(
        "SELECT COUNT(*) AS n FROM appointments WHERE date >= ? AND status IN ('pending','confirmed')"
      )
      .get(today) as { n: number };
    const unread = db.prepare("SELECT COUNT(*) AS n FROM messages WHERE handled = 0").get() as {
      n: number;
    };

    const recentRows = db
      .prepare("SELECT * FROM appointments ORDER BY created_at DESC LIMIT 6")
      .all() as unknown as AppointmentRow[];
    const recent = recentRows.map((row) =>
      appointmentOut(row, getServiceById(db, row.service_id), getStylistById(db, row.stylist_id))
    );

    const week: Array<{ date: string; count: number }> = [];
    for (let i = 0; i < 7; i += 1) {
      const date = addDaysISO(today, i);
      const row = db
        .prepare(
          "SELECT COUNT(*) AS n FROM appointments WHERE date = ? AND status IN ('pending','confirmed')"
        )
        .get(date) as { n: number };
      week.push({ date, count: row.n });
    }

    const monthly: Array<{ month: string; count: number; total: number }> = [];
    for (let i = 5; i >= 0; i -= 1) {
      const base = new Date();
      base.setUTCDate(1);
      base.setUTCMonth(base.getUTCMonth() - i);
      const month = base.toISOString().slice(0, 7);
      const row = db
        .prepare(
          `SELECT COUNT(*) AS n, COALESCE(SUM(CASE WHEN status = 'confirmed' THEN price_cents ELSE 0 END), 0) AS total
           FROM appointments WHERE substr(date, 1, 7) = ?`
        )
        .get(month) as { n: number; total: number };
      monthly.push({ month, count: row.n, total: Math.round(row.total) });
    }

    res.json({
      totals: {
        total: total.n,
        pending: countBy("pending"),
        confirmed: countBy("confirmed"),
        cancelled: countBy("cancelled"),
        revenueCents: Math.round(revenue.total),
        upcoming: upcoming.n,
        unreadMessages: unread.n,
      },
      week,
      recent,
      monthly,
      demo: true,
    });
  });

  admin.get("/appointments", (req, res) => {
    const status = String(req.query.status || "");
    const q = String(req.query.q || "").trim();
    const from = String(req.query.from || "");
    const to = String(req.query.to || "");
    const conditions: string[] = [];
    const params: Array<string> = [];
    if (["pending", "confirmed", "cancelled"].includes(status)) {
      conditions.push("a.status = ?");
      params.push(status);
    }
    if (isValidISODate(from)) {
      conditions.push("a.date >= ?");
      params.push(from);
    }
    if (isValidISODate(to)) {
      conditions.push("a.date <= ?");
      params.push(to);
    }
    if (q) {
      conditions.push(
        "(a.code LIKE ? OR a.first_name LIKE ? OR a.last_name LIKE ? OR a.email LIKE ? OR a.phone LIKE ?)"
      );
      const like = `%${q}%`;
      params.push(like, like, like, like, like);
    }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = db
      .prepare(
        `SELECT a.* FROM appointments a ${where}
         ORDER BY a.date DESC, a.start_min DESC LIMIT 500`
      )
      .all(...params) as unknown as AppointmentRow[];
    const appointments = rows.map((row) =>
      appointmentOut(row, getServiceById(db, row.service_id), getStylistById(db, row.stylist_id))
    );
    res.json({ appointments });
  });

  admin.get("/appointments.csv", (_req, res) => {
    const rows = db
      .prepare("SELECT * FROM appointments ORDER BY date DESC, start_min DESC")
      .all() as unknown as AppointmentRow[];
    const header = [
      "Kód",
      "Datum",
      "Čas",
      "Služba",
      "Kadeřník",
      "Jméno",
      "Příjmení",
      "E-mail",
      "Telefon",
      "Stav",
      "Cena (Kč)",
      "Poznámka",
      "Vytvořeno",
    ];
    const lines = [header.map(csvCell).join(";")];
    for (const row of rows) {
      const service = getServiceById(db, row.service_id);
      const stylist = getStylistById(db, row.stylist_id);
      lines.push(
        [
          row.code,
          row.date,
          minToTime(row.start_min),
          service?.name_cs ?? "",
          stylist?.name ?? "",
          row.first_name,
          row.last_name,
          row.email,
          row.phone,
          row.status,
          (row.price_cents / 100).toFixed(0),
          row.notes,
          row.created_at,
        ]
          .map(csvCell)
          .join(";")
      );
    }
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="studio-vlnka-rezervace.csv"');
    res.send(`\uFEFF${lines.join("\r\n")}\r\n`);
  });

  admin.patch("/appointments/:id", requireCsrf, (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const input = statusSchema.parse(req.body);
      const row = db.prepare("SELECT * FROM appointments WHERE id = ?").get(id) as
        | AppointmentRow
        | undefined;
      if (!row) throw new AppError(404, "NOT_FOUND");
      db.prepare("UPDATE appointments SET status = ?, updated_at = ? WHERE id = ?").run(
        input.status,
        now(),
        id
      );
      const updated = db.prepare("SELECT * FROM appointments WHERE id = ?").get(id) as unknown as AppointmentRow;
      res.json({
        appointment: appointmentOut(
          updated,
          getServiceById(db, updated.service_id),
          getStylistById(db, updated.stylist_id)
        ),
      });
    } catch (err) {
      next(err);
    }
  });

  admin.get("/services", (_req, res) => {
    const rows = db
      .prepare("SELECT * FROM services ORDER BY sort, id")
      .all() as unknown as ServiceRow[];
    res.json(rows.map(serviceOut));
  });

  admin.post("/services", requireCsrf, (req, res, next) => {
    try {
      const input = serviceSchema.parse(req.body);
      const clash = db.prepare("SELECT 1 FROM services WHERE slug = ?").get(input.slug);
      if (clash) throw new AppError(409, "SLUG_TAKEN");
      const result = db
        .prepare(
          `INSERT INTO services
            (slug, name_cs, name_en, desc_cs, desc_en, category, duration_min, price_cents,
             image, active, sort, created_at, updated_at)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`
        )
        .run(
          input.slug,
          input.name_cs,
          input.name_en,
          input.desc_cs,
          input.desc_en,
          input.category,
          input.duration_min,
          input.price_cents,
          input.image,
          input.active ? 1 : 0,
          input.sort,
          now(),
          now()
        );
      const row = db
        .prepare("SELECT * FROM services WHERE id = ?")
        .get(Number(result.lastInsertRowid)) as unknown as ServiceRow;
      res.status(201).json({ service: serviceOut(row) });
    } catch (err) {
      next(err);
    }
  });

  admin.put("/services/:id", requireCsrf, (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const input = serviceSchema.parse(req.body);
      const row = getServiceById(db, id);
      if (!row) throw new AppError(404, "NOT_FOUND");
      const clash = db
        .prepare("SELECT 1 FROM services WHERE slug = ? AND id != ?")
        .get(input.slug, id);
      if (clash) throw new AppError(409, "SLUG_TAKEN");
      db.prepare(
        `UPDATE services SET slug = ?, name_cs = ?, name_en = ?, desc_cs = ?, desc_en = ?,
          category = ?, duration_min = ?, price_cents = ?, image = ?, active = ?, sort = ?,
          updated_at = ? WHERE id = ?`
      ).run(
        input.slug,
        input.name_cs,
        input.name_en,
        input.desc_cs,
        input.desc_en,
        input.category,
        input.duration_min,
        input.price_cents,
        input.image,
        input.active ? 1 : 0,
        input.sort,
        now(),
        id
      );
      res.json({ service: serviceOut(getServiceById(db, id)!) });
    } catch (err) {
      next(err);
    }
  });

  admin.delete("/services/:id", requireCsrf, (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const row = getServiceById(db, id);
      if (!row) throw new AppError(404, "NOT_FOUND");
      const used = db
        .prepare("SELECT COUNT(*) AS n FROM appointments WHERE service_id = ?")
        .get(id) as { n: number };
      if (used.n > 0) throw new AppError(409, "SERVICE_IN_USE");
      db.prepare("DELETE FROM services WHERE id = ?").run(id);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  admin.get("/stylists", (_req, res) => {
    const rows = db
      .prepare("SELECT * FROM stylists ORDER BY sort, id")
      .all() as unknown as StylistRow[];
    const serviceRows = db
      .prepare("SELECT ss.stylist_id, s.id, s.slug FROM stylist_services ss JOIN services s ON s.id = ss.service_id")
      .all() as Array<{ stylist_id: number; id: number; slug: string }>;
    res.json(
      rows.map((s) => ({
        ...stylistOut(s, serviceSlugsForStylist(db, s.id), hoursForStylist(db, s.id)),
        serviceIds: serviceRows.filter((r) => r.stylist_id === s.id).map((r) => r.id),
      }))
    );
  });

  function saveStylist(id: number | null, input: z.infer<typeof stylistSchema>) {
    const clash = db
      .prepare("SELECT 1 FROM stylists WHERE slug = ? AND id IS NOT ?")
      .get(input.slug, id) as unknown;
    if (clash) throw new AppError(409, "SLUG_TAKEN");

    let stylistId = id;
    if (stylistId === null) {
      const result = db
        .prepare(
          `INSERT INTO stylists (slug, name, role_cs, role_en, bio_cs, bio_en, image, active, sort, created_at, updated_at)
           VALUES (?,?,?,?,?,?,?,?,?,?,?)`
        )
        .run(
          input.slug,
          input.name,
          input.role_cs,
          input.role_en,
          input.bio_cs,
          input.bio_en,
          input.image,
          input.active ? 1 : 0,
          input.sort,
          now(),
          now()
        );
      stylistId = Number(result.lastInsertRowid);
    } else {
      db.prepare(
        `UPDATE stylists SET slug = ?, name = ?, role_cs = ?, role_en = ?, bio_cs = ?, bio_en = ?,
          image = ?, active = ?, sort = ?, updated_at = ? WHERE id = ?`
      ).run(
        input.slug,
        input.name,
        input.role_cs,
        input.role_en,
        input.bio_cs,
        input.bio_en,
        input.image,
        input.active ? 1 : 0,
        input.sort,
        now(),
        stylistId
      );
    }

    db.prepare("DELETE FROM stylist_services WHERE stylist_id = ?").run(stylistId);
    const link = db.prepare(
      "INSERT OR IGNORE INTO stylist_services (stylist_id, service_id) VALUES (?,?)"
    );
    for (const serviceId of input.serviceIds) {
      if (getServiceById(db, serviceId)) link.run(stylistId, serviceId);
    }

    db.prepare("DELETE FROM working_hours WHERE stylist_id = ?").run(stylistId);
    const hour = db.prepare(
      "INSERT INTO working_hours (stylist_id, weekday, start_min, end_min) VALUES (?,?,?,?)"
    );
    for (const entry of input.hours) {
      if (entry.endMin > entry.startMin) hour.run(stylistId, entry.weekday, entry.startMin, entry.endMin);
    }
    return stylistId;
  }

  admin.post("/stylists", requireCsrf, (req, res, next) => {
    try {
      const input = stylistSchema.parse(req.body);
      const id = saveStylist(null, input);
      res.status(201).json({
        stylist: stylistOut(getStylistById(db, id)!, serviceSlugsForStylist(db, id), hoursForStylist(db, id)),
      });
    } catch (err) {
      next(err);
    }
  });

  admin.put("/stylists/:id", requireCsrf, (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!getStylistById(db, id)) throw new AppError(404, "NOT_FOUND");
      const input = stylistSchema.parse(req.body);
      saveStylist(id, input);
      res.json({
        stylist: stylistOut(getStylistById(db, id)!, serviceSlugsForStylist(db, id), hoursForStylist(db, id)),
      });
    } catch (err) {
      next(err);
    }
  });

  admin.delete("/stylists/:id", requireCsrf, (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!getStylistById(db, id)) throw new AppError(404, "NOT_FOUND");
      const used = db
        .prepare("SELECT COUNT(*) AS n FROM appointments WHERE stylist_id = ?")
        .get(id) as { n: number };
      if (used.n > 0) throw new AppError(409, "STYLIST_IN_USE");
      db.prepare("DELETE FROM stylists WHERE id = ?").run(id);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  admin.get("/time-off", (_req, res) => {
    const rows = db
      .prepare(
        `SELECT t.*, s.name AS stylist_name FROM time_off t
         JOIN stylists s ON s.id = t.stylist_id ORDER BY t.start_date DESC, t.id DESC`
      )
      .all() as Array<{
      id: number;
      stylist_id: number;
      start_date: string;
      end_date: string;
      reason: string;
      stylist_name: string;
    }>;
    res.json(
      rows.map((r) => ({
        id: r.id,
        stylistId: r.stylist_id,
        stylistName: r.stylist_name,
        startDate: r.start_date,
        endDate: r.end_date,
        reason: r.reason,
      }))
    );
  });

  admin.post("/time-off", requireCsrf, (req, res, next) => {
    try {
      const input = timeOffSchema.parse(req.body);
      if (!getStylistById(db, input.stylistId)) throw new AppError(404, "STYLIST_NOT_FOUND");
      if (input.endDate < input.startDate) throw new AppError(400, "INVALID_RANGE");
      const result = db
        .prepare(
          "INSERT INTO time_off (stylist_id, start_date, end_date, reason, created_at) VALUES (?,?,?,?,?)"
        )
        .run(input.stylistId, input.startDate, input.endDate, input.reason, now());
      res.status(201).json({ id: Number(result.lastInsertRowid) });
    } catch (err) {
      next(err);
    }
  });

  admin.delete("/time-off/:id", requireCsrf, (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const result = db.prepare("DELETE FROM time_off WHERE id = ?").run(id);
      if (result.changes === 0) throw new AppError(404, "NOT_FOUND");
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  admin.get("/content", (_req, res) => {
    const rows = db
      .prepare("SELECT key, value_cs, value_en FROM content ORDER BY key")
      .all() as Array<{ key: string; value_cs: string; value_en: string }>;
    res.json(rows.map((r) => ({ key: r.key, cs: r.value_cs, en: r.value_en })));
  });

  admin.put("/content/:key", requireCsrf, (req, res, next) => {
    try {
      const input = contentSchema.parse(req.body);
      const key = String(req.params.key).slice(0, 80);
      db.prepare(
        `INSERT INTO content (key, value_cs, value_en, updated_at) VALUES (?,?,?,?)
         ON CONFLICT(key) DO UPDATE SET value_cs = excluded.value_cs,
           value_en = excluded.value_en, updated_at = excluded.updated_at`
      ).run(key, input.cs, input.en, now());
      res.json({ key, cs: input.cs, en: input.en });
    } catch (err) {
      next(err);
    }
  });

  admin.get("/reviews", (_req, res) => {
    const rows = db
      .prepare("SELECT * FROM reviews ORDER BY visit_date DESC, id DESC")
      .all() as unknown as ReviewRow[];
    res.json(
      rows.map((r) => ({
        id: r.id,
        author: r.author,
        service: r.service,
        rating: r.rating,
        textCs: r.text_cs,
        textEn: r.text_en,
        visitDate: r.visit_date,
        source: r.source,
        published: !!r.published,
        demo: !!r.demo,
      }))
    );
  });

  function reviewPayload(input: z.infer<typeof reviewSchema>) {
    const existing = db
      .prepare("SELECT id FROM reviews WHERE author = ? AND visit_date = ? AND service = ?")
      .get(input.author, input.visit_date, input.service);
    return { input, existing };
  }

  admin.post("/reviews", requireCsrf, (req, res, next) => {
    try {
      if (reviewPayload(reviewSchema.parse(req.body)).existing) {
        throw new AppError(409, "REVIEW_EXISTS");
      }
      const input = reviewSchema.parse(req.body);
      const result = db
        .prepare(
          `INSERT INTO reviews (author, service, rating, text_cs, text_en, visit_date, source, published, demo, created_at)
           VALUES (?,?,?,?,?,?,?,?,?,?)`
        )
        .run(
          input.author,
          input.service,
          input.rating,
          input.text_cs,
          input.text_en,
          input.visit_date,
          input.source,
          input.published ? 1 : 0,
          input.demo ? 1 : 0,
          now()
        );
      res.status(201).json({ id: Number(result.lastInsertRowid) });
    } catch (err) {
      next(err);
    }
  });

  admin.put("/reviews/:id", requireCsrf, (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (!db.prepare("SELECT 1 FROM reviews WHERE id = ?").get(id)) throw new AppError(404, "NOT_FOUND");
      const input = reviewSchema.parse(req.body);
      db.prepare(
        `UPDATE reviews SET author = ?, service = ?, rating = ?, text_cs = ?, text_en = ?,
          visit_date = ?, source = ?, published = ?, demo = ? WHERE id = ?`
      ).run(
        input.author,
        input.service,
        input.rating,
        input.text_cs,
        input.text_en,
        input.visit_date,
        input.source,
        input.published ? 1 : 0,
        input.demo ? 1 : 0,
        id
      );
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  admin.delete("/reviews/:id", requireCsrf, (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const result = db.prepare("DELETE FROM reviews WHERE id = ?").run(id);
      if (result.changes === 0) throw new AppError(404, "NOT_FOUND");
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  admin.get("/messages", (_req, res) => {
    const rows = db
      .prepare("SELECT * FROM messages ORDER BY created_at DESC")
      .all() as Array<{
      id: number;
      name: string;
      email: string;
      subject: string;
      message: string;
      created_at: string;
      handled: number;
    }>;
    res.json(
      rows.map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        subject: r.subject,
        message: r.message,
        createdAt: r.created_at,
        handled: !!r.handled,
      }))
    );
  });

  admin.patch("/messages/:id", requireCsrf, (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const handled = Boolean(req.body?.handled);
      const result = db.prepare("UPDATE messages SET handled = ? WHERE id = ?").run(handled ? 1 : 0, id);
      if (result.changes === 0) throw new AppError(404, "NOT_FOUND");
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  admin.get("/settings", (_req, res) => {
    res.json(getSettings(db));
  });

  admin.put("/settings", requireCsrf, (req, res, next) => {
    try {
      const input = settingsSchema.parse(req.body);
      const stmt = db.prepare(
        `INSERT INTO settings (key, value) VALUES (?,?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`
      );
      for (const [key, value] of Object.entries(input)) {
        if (!SETTINGS_WHITELIST.has(key)) continue;
        stmt.run(key, value);
      }
      res.json(getSettings(db));
    } catch (err) {
      next(err);
    }
  });

  admin.get("/users", (_req, res) => {
    const rows = db
      .prepare("SELECT id, email, name, role, active, created_at FROM users ORDER BY id")
      .all() as Array<{
      id: number;
      email: string;
      name: string;
      role: "admin" | "manager";
      active: number;
      created_at: string;
    }>;
    res.json(
      rows.map((r) => ({
        id: r.id,
        email: r.email,
        name: r.name,
        role: r.role,
        active: !!r.active,
        createdAt: r.created_at,
      }))
    );
  });

  admin.post("/users", requireCsrf, (req, res, next) => {
    try {
      if (req.user?.role !== "admin") throw new AppError(403, "FORBIDDEN");
      const input = userCreateSchema.parse(req.body);
      const email = input.email.toLowerCase();
      if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(email))
        throw new AppError(409, "EMAIL_TAKEN");
      const result = db
        .prepare(
          "INSERT INTO users (email, password_hash, name, role, active, created_at) VALUES (?,?,?,?,1,?)"
        )
        .run(email, hashPassword(input.password), input.name, input.role, now());
      res.status(201).json({ id: Number(result.lastInsertRowid) });
    } catch (err) {
      next(err);
    }
  });

  admin.put("/users/:id", requireCsrf, (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as
        | { id: number; role: "admin" | "manager"; active: number }
        | undefined;
      if (!row) throw new AppError(404, "NOT_FOUND");
      const input = userUpdateSchema.parse(req.body);

      if (
        (input.role && input.role !== "admin" && row.role === "admin") ||
        input.active === false
      ) {
        const admins = db
          .prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND active = 1")
          .get() as { n: number };
        if (row.role === "admin" && admins.n <= 1) throw new AppError(400, "LAST_ADMIN");
        if (req.user?.id === id && input.active === false)
          throw new AppError(400, "CANNOT_DISABLE_SELF");
      }

      if (input.name !== undefined)
        db.prepare("UPDATE users SET name = ? WHERE id = ?").run(input.name, id);
      if (input.role !== undefined)
        db.prepare("UPDATE users SET role = ? WHERE id = ?").run(input.role, id);
      if (input.active !== undefined)
        db.prepare("UPDATE users SET active = ? WHERE id = ?").run(input.active ? 1 : 0, id);
      if (input.active === false || input.password !== undefined) {
        db.prepare("DELETE FROM sessions WHERE user_id = ? AND id != ?").run(
          id,
          req.sessionId ?? ""
        );
      }
      if (input.password !== undefined)
        db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
          hashPassword(input.password),
          id
        );
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  admin.delete("/users/:id", requireCsrf, (req, res, next) => {
    try {
      if (req.user?.role !== "admin") throw new AppError(403, "FORBIDDEN");
      const id = Number(req.params.id);
      if (req.user?.id === id) throw new AppError(400, "CANNOT_DELETE_SELF");
      const row = db.prepare("SELECT role FROM users WHERE id = ?").get(id) as
        | { role: "admin" | "manager" }
        | undefined;
      if (!row) throw new AppError(404, "NOT_FOUND");
      if (row.role === "admin") {
        const admins = db
          .prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND active = 1")
          .get() as { n: number };
        if (admins.n <= 1) throw new AppError(400, "LAST_ADMIN");
      }
      db.prepare("DELETE FROM users WHERE id = ?").run(id);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  admin.post("/password", requireCsrf, (req, res, next) => {
    try {
      if (!req.user) throw new AppError(401, "UNAUTHORIZED");
      const input = passwordChangeSchema.parse(req.body);
      const row = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(req.user.id) as
        | { password_hash: string }
        | undefined;
      if (!row || !verifyPassword(input.currentPassword, row.password_hash))
        throw new AppError(400, "WRONG_PASSWORD");
      db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
        hashPassword(input.newPassword),
        req.user.id
      );
      db.prepare("DELETE FROM sessions WHERE user_id = ? AND id != ?").run(
        req.user.id,
        req.sessionId ?? ""
      );
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  app.use("/api/admin", admin);
  app.use("/api", api);

  app.use("/api", (_req, _res, next) => next(new AppError(404, "NOT_FOUND")));

  const shouldServeStatic =
    options.serveStatic ?? (isProd || fs.existsSync(path.join(distDir, "index.html")));
  if (shouldServeStatic && fs.existsSync(distDir)) {
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders(res, filePath) {
          if (/\/assets\/.+\.(js|css|woff2?)$/.test(filePath)) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          } else if (/\.(webp|jpg|png|svg)$/.test(filePath)) {
            res.setHeader("Cache-Control", "public, max-age=604800");
          }
        },
      })
    );
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) return next();
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof z.ZodError) {
      res.status(400).json({
        error: "VALIDATION_ERROR",
        issues: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      });
      return;
    }
    if (err instanceof AppError) {
      res.status(err.status).json({ error: err.code, message: err.message, details: err.details });
      return;
    }
    console.error("[server] unhandled error", err);
    res.status(500).json({ error: "INTERNAL_ERROR" });
  });

  return { app, db };
}
