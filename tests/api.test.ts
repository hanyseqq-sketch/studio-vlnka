import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { Express } from "express";
import { createApp } from "../server/app.js";
import { openDb, type Db } from "../server/db.js";
import { addDaysISO, todayISO } from "../server/pricing.js";

const originalEnv = {
  nodeEnv: process.env.NODE_ENV,
  adminEmail: process.env.ADMIN_EMAIL,
  adminPassword: process.env.ADMIN_PASSWORD,
  cookieSecure: process.env.COOKIE_SECURE,
  trustProxy: process.env.TRUST_PROXY,
  allowedOrigin: process.env.ALLOWED_ORIGIN,
};

// Every test uses a memory-only database and throwaway credentials.
process.env.NODE_ENV = "test";
process.env.ADMIN_EMAIL = "owner@studio-vlnka.test";
process.env.ADMIN_PASSWORD = "test-only-owner-password-4821";
delete process.env.COOKIE_SECURE;
delete process.env.TRUST_PROXY;
delete process.env.ALLOWED_ORIGIN;

let app: Express;
let db: Db;
let adminAgent: ReturnType<typeof request.agent>;
let csrfToken = "";

beforeAll(() => {
  db = openDb(":memory:");
  ({ app } = createApp({ db, serveStatic: false }));
  adminAgent = request.agent(app);
});

afterAll(() => {
  db?.close();
  if (originalEnv.nodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalEnv.nodeEnv;
  if (originalEnv.adminEmail === undefined) delete process.env.ADMIN_EMAIL;
  else process.env.ADMIN_EMAIL = originalEnv.adminEmail;
  if (originalEnv.adminPassword === undefined) delete process.env.ADMIN_PASSWORD;
  else process.env.ADMIN_PASSWORD = originalEnv.adminPassword;
  if (originalEnv.cookieSecure === undefined) delete process.env.COOKIE_SECURE;
  else process.env.COOKIE_SECURE = originalEnv.cookieSecure;
  if (originalEnv.trustProxy === undefined) delete process.env.TRUST_PROXY;
  else process.env.TRUST_PROXY = originalEnv.trustProxy;
  if (originalEnv.allowedOrigin === undefined) delete process.env.ALLOWED_ORIGIN;
  else process.env.ALLOWED_ORIGIN = originalEnv.allowedOrigin;
});

describe("public salon API", () => {
  it("serves health, settings, services and stylists", async () => {
    const health = await request(app).get("/api/health");
    expect(health.status).toBe(200);
    expect(health.body).toMatchObject({ ok: true, mode: "demo" });

    const settings = await request(app).get("/api/settings");
    expect(settings.status).toBe(200);
    expect(settings.body.bookingMode).toBe("demo");

    const services = await request(app).get("/api/services");
    expect(services.status).toBe(200);
    expect(services.body.some((service: { slug: string }) => service.slug === "dansky-strih")).toBe(true);

    const stylists = await request(app).get("/api/stylists");
    expect(stylists.status).toBe(200);
    expect(stylists.body.some((stylist: { slug: string }) => stylist.slug === "klara")).toBe(true);
  });

  it("returns salon availability and validates the requested service", async () => {
    const from = addDaysISO(todayISO(), 1);
    const availability = await request(app).get(
      `/api/availability?service=dansky-strih&from=${from}&days=7`
    );
    expect(availability.status).toBe(200);
    expect(availability.body.service.slug).toBe("dansky-strih");
    expect(availability.body.days).toHaveLength(7);

    const missing = await request(app).get(
      `/api/availability?service=neexistujici&from=${from}&days=1`
    );
    expect(missing.status).toBe(404);
    expect(missing.body.error).toBe("SERVICE_NOT_FOUND");
  });

  it("creates a salon appointment and lets its owner look it up without contact data", async () => {
    const from = addDaysISO(todayISO(), 1);
    const availability = await request(app).get(
      `/api/availability?service=dansky-strih&from=${from}&days=14`
    );
    const day = availability.body.days.find(
      (candidate: { slots: Array<{ time: string }> }) => candidate.slots.length > 0
    );
    expect(day).toBeTruthy();
    const slot = day.slots[0];
    const stylistSlug = slot.stylistSlugs[0];
    const booking = {
      idempotencyKey: "test-appointment-key-0001",
      serviceSlug: "dansky-strih",
      stylistSlug,
      date: day.date,
      time: slot.time,
      firstName: "Testovací",
      lastName: "Klient",
      email: "test-client@studio-vlnka.test",
      phone: "+420700000000",
      notes: "Soukromá poznámka testu",
      consent: true,
    };

    const created = await request(app).post("/api/appointments").send(booking);
    expect(created.status).toBe(201);
    expect(created.body.appointment.code).toMatch(/^VLN-[A-F0-9]{16}$/);
    expect(created.body.appointment.email).toBe(booking.email);

    for (const lookup of [
      request(app).get(`/api/appointments/${created.body.appointment.code}`),
      request(app).post("/api/appointments/lookup").send({ code: created.body.appointment.code }),
    ]) {
      const response = await lookup;
      expect(response.status).toBe(200);
      expect(response.body.appointment).toMatchObject({
        code: created.body.appointment.code,
        date: day.date,
        time: slot.time,
        serviceSlug: "dansky-strih",
      });
      expect(response.body.appointment).toMatchObject({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        notes: "",
      });
    }
  });

  it("limits public appointment-code guesses outside the test bypass", async () => {
    const previousNodeEnv = process.env.NODE_ENV;
    try {
      process.env.NODE_ENV = "production";
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const response = await request(app).get(`/api/appointments/VLN-UNKNOWN${attempt}`);
        expect(response.status).toBe(404);
      }
      const limited = await request(app).post("/api/appointments/lookup").send({ code: "VLN-UNKNOWN" });
      expect(limited.status).toBe(429);
      expect(limited.body.error).toBe("RATE_LIMITED");
    } finally {
      if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = previousNodeEnv;
    }
  });
});

describe("admin authorization", () => {
  it("allows admins to manage users and denies managers access to every user-management route", async () => {
    const login = await adminAgent.post("/api/admin/login").send({
      email: "owner@studio-vlnka.test",
      password: "test-only-owner-password-4821",
    });
    expect(login.status).toBe(200);
    csrfToken = login.body.csrf;

    const created = await adminAgent
      .post("/api/admin/users")
      .set("x-csrf-token", csrfToken)
      .send({
        email: "manager@studio-vlnka.test",
        name: "Test manager",
        password: "test-only-manager-password-4821",
        role: "manager",
      });
    expect(created.status).toBe(201);

    const users = await adminAgent.get("/api/admin/users");
    expect(users.status).toBe(200);
    const admin = users.body.find((user: { email: string }) => user.email === "owner@studio-vlnka.test");
    expect(admin).toBeTruthy();

    const managerAgent = request.agent(app);
    const managerLogin = await managerAgent.post("/api/admin/login").send({
      email: "manager@studio-vlnka.test",
      password: "test-only-manager-password-4821",
    });
    expect(managerLogin.status).toBe(200);

    const managerUsers = await managerAgent.get("/api/admin/users");
    expect(managerUsers.status).toBe(403);
    expect(managerUsers.body.error).toBe("FORBIDDEN");

    const roleEscalation = await managerAgent
      .put(`/api/admin/users/${admin.id}`)
      .set("x-csrf-token", managerLogin.body.csrf)
      .send({ role: "admin" });
    expect(roleEscalation.status).toBe(403);
    expect(roleEscalation.body.error).toBe("FORBIDDEN");

    const passwordChange = await managerAgent
      .put(`/api/admin/users/${admin.id}`)
      .set("x-csrf-token", managerLogin.body.csrf)
      .send({ password: "attacker-controlled-password" });
    expect(passwordChange.status).toBe(403);
  });
});
