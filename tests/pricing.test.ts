import { beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { Express } from "express";
import { createApp } from "../server/app.js";
import { openDb, type Db } from "../server/db.js";
import {
  addDaysISO,
  calculateQuote,
  fitsParty,
  makeReservationCode,
  maskEmail,
  nightsBetween,
  parseISODate,
  rangesOverlap,
  todayISO,
  validateParty,
  validateStayDates,
} from "../server/pricing.ts";

process.env.NODE_ENV = "test";
process.env.ADMIN_EMAIL = "admin@primaverahostel.test";
const testAdminPassword = `test-admin-${process.pid}-${Date.now()}`;
const testManagerPassword = `test-manager-${process.pid}-${Date.now()}`;
process.env.ADMIN_PASSWORD = testAdminPassword;

let app: Express;
let db: Db;
let agent: ReturnType<typeof request.agent>;
let csrf = "";
let roomSlug = "";
let reservationCode = "";

const checkIn = addDaysISO(todayISO(), 30);
const checkOut = addDaysISO(todayISO(), 33);

function bookingBody(overrides: Record<string, unknown> = {}) {
  return {
    idempotencyKey: `test-${Math.random().toString(36).slice(2, 12)}`,
    roomSlug,
    checkIn,
    checkOut,
    adults: 2,
    children: 0,
  };
}

describe("API", () => {
  beforeAll(async () => {
    app = (await createApp()).app;
    db = (await createApp()).db;
    agent = request.agent(app);
  });

  it("health endpoint", async () => {
    const res = await agent.get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });
});
