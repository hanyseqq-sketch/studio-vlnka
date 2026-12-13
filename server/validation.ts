import { z } from "zod";

export const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Neplatné datum (očekáváno RRRR-MM-DD).");

export const timeString = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Neplatný čas (očekáváno HH:MM).");

export const availabilityQuerySchema = z.object({
  service: z.string().min(1).max(80),
  stylist: z.string().min(1).max(80).optional(),
  from: dateString.optional(),
  days: z.coerce.number().int().min(1).max(31).default(14),
});

export const quoteQuerySchema = z.object({
  service: z.string().min(1).max(80),
  stylist: z.string().min(1).max(80).optional(),
  date: dateString,
  time: timeString,
});

export const appointmentLookupSchema = z.object({
  code: z.string().trim().min(4).max(20),
});

export const appointmentSchema = z.object({
  idempotencyKey: z.string().min(8).max(80),
  serviceSlug: z.string().min(1).max(80),
  stylistSlug: z.string().min(1).max(80),
  date: dateString,
  time: timeString,
  firstName: z.string().trim().min(1, "Zadejte jméno.").max(60),
  lastName: z.string().trim().min(1, "Zadejte příjmení.").max(60),
  email: z.string().trim().email("Zadejte platný e-mail.").max(160),
  phone: z.string().trim().min(5, "Zadejte telefon.").max(30),
  notes: z.string().trim().max(500).default(""),
  consent: z.literal(true, { message: "Potvrďte prosím podmínky rezervace." }),
});

export const messageSchema = z.object({
  name: z.string().trim().min(1, "Zadejte jméno.").max(80),
  email: z.string().trim().email("Zadejte platný e-mail.").max(160),
  subject: z.string().trim().min(3, "Zadejte předmět.").max(120),
  message: z.string().trim().min(10, "Napište prosím alespoň 10 znaků.").max(2000),
  consent: z.literal(true, { message: "Potvrďte souhlas se zpracováním údajů." }),
  website: z.string().max(0).optional().default(""),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Zadejte platný e-mail.").max(160),
  consent: z.literal(true, { message: "Potvrďte souhlas se zasíláním novinek." }),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(200),
});

export const serviceSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug může obsahovat jen malá písmena, čísla a pomlčky."),
  name_cs: z.string().trim().min(2).max(120),
  name_en: z.string().trim().min(2).max(120),
  desc_cs: z.string().trim().min(10).max(2000),
  desc_en: z.string().trim().min(10).max(2000),
  category: z.enum(["cut", "color", "care", "styling"]),
  duration_min: z.number().int().min(15).max(480),
  price_cents: z.number().int().min(5000).max(500000),
  image: z.string().trim().min(1).max(300),
  active: z.boolean(),
  sort: z.number().int().min(0).max(999),
});

const hourEntrySchema = z.object({
  weekday: z.number().int().min(0).max(6),
  startMin: z.number().int().min(0).max(1439),
  endMin: z.number().int().min(1).max(1440),
});

export const stylistSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug může obsahovat jen malá písmena, čísla a pomlčky."),
  name: z.string().trim().min(2).max(120),
  role_cs: z.string().trim().min(2).max(120),
  role_en: z.string().trim().min(2).max(120),
  bio_cs: z.string().trim().min(10).max(2000),
  bio_en: z.string().trim().min(10).max(2000),
  image: z.string().trim().min(1).max(300),
  active: z.boolean(),
  sort: z.number().int().min(0).max(999),
  serviceIds: z.array(z.number().int().positive()).max(60),
  hours: z.array(hourEntrySchema).max(21),
});

export const timeOffSchema = z.object({
  stylistId: z.number().int().positive(),
  startDate: dateString,
  endDate: dateString,
  reason: z.string().trim().max(200).default(""),
});

export const statusSchema = z.object({
  status: z.enum(["pending", "confirmed", "cancelled"]),
});

export const contentSchema = z.object({
  cs: z.string().max(5000),
  en: z.string().max(5000),
});

export const reviewSchema = z.object({
  author: z.string().trim().min(1).max(80),
  service: z.string().trim().min(1).max(80),
  rating: z.number().int().min(1).max(5),
  text_cs: z.string().trim().min(5).max(2000),
  text_en: z.string().trim().min(5).max(2000),
  visit_date: dateString,
  published: z.boolean().default(true),
  demo: z.boolean().default(true),
  source: z.string().trim().min(1).max(120).default("Ukázková recenze"),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(10, "Nové heslo musí mít alespoň 10 znaků.").max(200),
});

export const userCreateSchema = z.object({
  email: z.string().trim().email().max(160),
  name: z.string().trim().min(1).max(120),
  password: z.string().min(10, "Heslo musí mít alespoň 10 znaků.").max(200),
  role: z.enum(["admin", "manager"]),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  role: z.enum(["admin", "manager"]).optional(),
  active: z.boolean().optional(),
  password: z.string().min(10).max(200).optional(),
});

export const settingsSchema = z.record(z.string().max(60), z.string().max(500));

export const SETTINGS_WHITELIST = new Set([
  "slot_step_min",
  "booking_horizon_days",
  "min_lead_minutes",
  "contact_email",
  "contact_phone",
  "address",
  "instagram",
  "map_lat",
  "map_lng",
  "booking_mode",
  "demo_banner",
  "salon_open_note_cs",
  "salon_open_note_en",
]);
