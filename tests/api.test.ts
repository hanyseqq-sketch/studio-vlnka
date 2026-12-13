import { beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { Express } from "express";
import { createApp } from "../server/app.js";
import { openDb, type Db } from "../server/db.js";
import { addDaysISO, todayISO } from "../server/pricing.js";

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
    rooms: 1,
    firstName: "Jana",
    lastName: "Nováková",
    email: "jana@example.com",
    phone: "+420 777 123 456",
    notes: "",
    consent: true,
    ...overrides,
  };
}

beforeAll(async () => {
  db = openDb(":memory:");
  ({ app } = createApp({ db, serveStatic: false }));
  agent = request.agent(app);
  const rooms = await request(app).get("/api/rooms");
  roomSlug = rooms.body.rooms[0].slug;
});

describe("public API", () => {
  it("reports health and settings", async () => {
    const health = await request(app).get("/api/health");
    expect(health.status).toBe(200);
    expect(health.body.mode).toBe("demo");

    const settings = await request(app).get("/api/settings");
    expect(settings.status).toBe(200);
    expect(settings.body.bookingMode).toBe("demo");
    expect(settings.body.currencyRateCzk).toBeGreaterThan(0);
  });

  it("lists rooms and a single room", async () => {
    const list = await request(app).get("/api/rooms");
    expect(list.status).toBe(200);
    expect(list.body.rooms.length).toBeGreaterThanOrEqual(6);

    const detail = await request(app).get(`/api/rooms/${roomSlug}`);
    expect(detail.status).toBe(200);
    expect(detail.body.room.slug).toBe(roomSlug);

    const missing = await request(app).get("/api/rooms/neexistuje");
    expect(missing.status).toBe(404);
    expect(missing.body.error).toBe("ROOM_NOT_FOUND");
  });

  it("rejects reversed dates and impossible parties", async () => {
    const reversed = await request(app).get(
      `/api/availability?check_in=${checkOut}&check_out=${checkIn}&adults=2&children=0&rooms=1`
    );
    expect(reversed.status).toBe(400);
    expect(reversed.body.error).toBe("INVALID_RANGE");

    const past = await request(app).get(
      "/api/availability?check_in=2020-01-01&check_out=2020-01-03&adults=2&children=0&rooms=1"
    );
    expect(past.status).toBe(400);
    expect(past.body.error).toBe("DATE_IN_PAST");

    const party = await request(app).get(
      `/api/availability?check_in=${checkIn}&check_out=${checkOut}&adults=13&children=0&rooms=1`
    );
    expect(party.status).toBe(400);
    expect(["VALIDATION_ERROR", "INVALID_ADULTS", "PARTY_TOO_LARGE"]).toContain(
      party.body.error
    );
  });

  it("returns availability and a quote", async () => {
    const availability = await request(app).get(
      `/api/availability?check_in=${checkIn}&check_out=${checkOut}&adults=2&children=0&rooms=1`
    );
    expect(availability.status).toBe(200);
    expect(availability.body.nights).toBe(3);
    const room = availability.body.rooms.find((entry: { room: { slug: string } }) => entry.room.slug === roomSlug);
    expect(room.available).toBe(true);
    expect(room.quote.totalCents).toBeGreaterThan(0);

    const quote = await request(app).get(
      `/api/quote?room=${roomSlug}&check_in=${checkIn}&check_out=${checkOut}&adults=2&children=0&rooms=1`
    );
    expect(quote.status).toBe(200);
    expect(quote.body.quote.nights).toBe(3);
    expect(quote.body.quote.totalCents).toBe(quote.body.quote.accommodationCents + quote.body.quote.cleaningCents + quote.body.quote.cityTaxCents - quote.body.quote.discountCents);
  });

  it("creates a pending demo reservation and is idempotent", async () => {
    const body = bookingBody();
    const created = await request(app).post("/api/reservations").send(body);
    expect(created.status).toBe(201);
    expect(created.body.duplicate).toBe(false);
    expect(created.body.reservation.status).toBe("pending");
    expect(created.body.reservation.demo).toBe(true);
    expect(created.body.reservation.paymentTaken).toBe(false);
    expect(created.body.reservation.code).toMatch(/^PH-/);

    reservationCode = created.body.reservation.code;

    const duplicate = await request(app).post("/api/reservations").send(body);
    expect(duplicate.status).toBe(200);
    expect(duplicate.body.duplicate).toBe(true);
    expect(duplicate.body.reservation.code).toBe(reservationCode);

    const detail = await request(app).get(`/api/reservations/${reservationCode}`);
    expect(detail.status).toBe(200);
    expect(detail.body.reservation.code).toBe(reservationCode);
  });

  it("validates the booking payload", async () => {
    const invalid = await request(app)
      .post("/api/reservations")
      .send(bookingBody({ consent: false, email: "neni-email" }));
    expect(invalid.status).toBe(400);
    expect(invalid.body.error).toBe("VALIDATION_ERROR");

    const missing = await request(app).get("/api/reservations/PH-NEEXIST");
    expect(missing.status).toBe(404);
  });

  it("prevents overbooking the last units", async () => {
    const body = bookingBody({
      roomSlug: "terakotovy-dvouluzkovy",
      rooms: 4,
      adults: 2,
      idempotencyKey: `bulk-${Date.now()}`,
    });
    const first = await request(app).post("/api/reservations").send(body);
    expect(first.status).toBe(201);

    const second = await request(app)
      .post("/api/reservations")
      .send(
        bookingBody({
          roomSlug: "terakotovy-dvouluzkovy",
          rooms: 1,
          idempotencyKey: `second-${Date.now()}`,
        })
      );
    expect(second.status).toBe(409);
    expect(second.body.error).toBe("NOT_AVAILABLE");

    const quote = await request(app).get(
      `/api/quote?room=terakotovy-dvouluzkovy&check_in=${checkIn}&check_out=${checkOut}&adults=2&children=0&rooms=1`
    );
    expect(quote.status).toBe(409);
  });

  it("stores contact messages and newsletter signups", async () => {
    const message = await request(app).post("/api/messages").send({
      name: "Petr",
      email: "petr@example.com",
      subject: "Dotaz na pobyt",
      message: "Dobrý den, je možné přijet s kolem?",
      consent: true,
      website: "",
    });
    expect(message.status).toBe(201);

    const invalid = await request(app).post("/api/messages").send({
      name: "Petr",
      email: "petr@example.com",
      subject: "X",
      message: "krátké",
      consent: true,
    });
    expect(invalid.status).toBe(400);

    const first = await request(app)
      .post("/api/newsletter")
      .send({ email: "petr@example.com", consent: true });
    expect(first.status).toBe(201);
    expect(first.body.alreadySubscribed).toBe(false);

    const second = await request(app)
      .post("/api/newsletter")
      .send({ email: "petr@example.com", consent: true });
    expect(second.status).toBe(200);
    expect(second.body.alreadySubscribed).toBe(true);
  });
});

describe("admin API", () => {
  it("rejects wrong credentials and accepts the demo admin", async () => {
    const wrong = await request(app)
      .post("/api/admin/login")
      .send({ email: "admin@primaverahostel.test", password: "wrong-password" });
    expect(wrong.status).toBe(401);
    expect(wrong.body.error).toBe("INVALID_CREDENTIALS");

    const login = await agent
      .post("/api/admin/login")
      .send({ email: "admin@primaverahostel.test", password: testAdminPassword });
    expect(login.status).toBe(200);
    expect(login.body.user.role).toBe("admin");
    csrf = login.body.csrf;

    const me = await agent.get("/api/admin/me");
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe("admin@primaverahostel.test");
  });

  it("requires a CSRF token for mutations", async () => {
    const blocked = await agent
      .put("/api/admin/settings")
      .send({ contact_email: "blocked@example.com" });
    expect(blocked.status).toBe(403);
    expect(blocked.body.error).toBe("CSRF_FAILED");

    const allowed = await agent
      .put("/api/admin/settings")
      .set("x-csrf-token", csrf)
      .send({ contact_email: "info@primaverahostel.demo" });
    expect(allowed.status).toBe(200);
    expect(allowed.body.settings.contactEmail).toBe("info@primaverahostel.demo");
  });

  it("returns dashboard stats and reservations", async () => {
    const stats = await agent.get("/api/admin/stats");
    expect(stats.status).toBe(200);
    expect(stats.body.totals.total).toBeGreaterThan(0);
    expect(stats.body.totals.pending).toBeGreaterThan(0);
    expect(stats.body.demo).toBe(true);

    const list = await agent.get("/api/admin/reservations?status=pending");
    expect(list.status).toBe(200);
    expect(list.body.reservations.length).toBeGreaterThan(0);
    expect(list.body.reservations[0].email).toBeTruthy();

    const search = await agent.get("/api/admin/reservations?q=jana");
    expect(search.status).toBe(200);
    expect(search.body.reservations.length).toBeGreaterThan(0);
  });

  it("changes reservation status and blocks dates", async () => {
    const list = await agent.get("/api/admin/reservations");
    const target = list.body.reservations.find(
      (row: { code: string }) => row.code === reservationCode
    );
    expect(target).toBeTruthy();

    const confirmed = await agent
      .patch(`/api/admin/reservations/${target.id}`)
      .set("x-csrf-token", csrf)
      .send({ status: "confirmed" });
    expect(confirmed.status).toBe(200);
    expect(confirmed.body.reservation.status).toBe("confirmed");

    const roomList = await agent.get("/api/admin/rooms");
    const room = roomList.body.rooms[0];
    const startDate = addDaysISO(todayISO(), 60);
    const block = await agent
      .post("/api/admin/availability")
      .set("x-csrf-token", csrf)
      .send({ roomId: room.id, startDate, endDate: addDaysISO(startDate, 2), reason: "Malování" });
    expect(block.status).toBe(201);
    expect(block.body.id).toBeGreaterThan(0);

    const availability = await agent.get(
      `/api/admin/availability?from=${startDate}&to=${addDaysISO(startDate, 3)}`
    );
    expect(availability.status).toBe(200);
    expect(availability.body.blocks.some((row: { reason: string }) => row.reason === "Malování")).toBe(true);

    const removed = await agent
      .delete(`/api/admin/availability/${block.body.id}`)
      .set("x-csrf-token", csrf);
    expect(removed.status).toBe(200);

    const overlapping = await agent
      .post("/api/admin/availability")
      .set("x-csrf-token", csrf)
      .send({
        roomId: room.id,
        startDate: addDaysISO(startDate, 2),
        endDate: addDaysISO(startDate, 1),
        reason: "",
      });
    expect(overlapping.status).toBe(400);
  });

  it("creates, updates and deletes a room", async () => {
    const payload = {
      slug: "testovaci-pokoj",
      name_cs: "Testovací pokoj",
      name_en: "Test room",
      desc_cs: "Klidný testovací pokoj s oknem do dvora.",
      desc_en: "A quiet test room with a window onto the courtyard.",
      capacity_adults: 2,
      capacity_children: 0,
      size_m2: 16,
      bed_cs: "Francouzská postel",
      bed_en: "Double bed",
      bathroom: "private",
      price_cents: 8500,
      cleaning_fee_cents: 1500,
      units: 1,
      amenities: ["wifi", "linen"],
      image: "/images/room-light.webp",
      active: true,
      sort: 50,
    };

    const created = await agent
      .post("/api/admin/rooms")
      .set("x-csrf-token", csrf)
      .send(payload);
    expect(created.status).toBe(201);
    const id = created.body.room.id;

    const duplicate = await agent
      .post("/api/admin/rooms")
      .set("x-csrf-token", csrf)
      .send(payload);
    expect(duplicate.status).toBe(409);

    const updated = await agent
      .put(`/api/admin/rooms/${id}`)
      .set("x-csrf-token", csrf)
      .send({ ...payload, price_cents: 9000, active: false });
    expect(updated.status).toBe(200);
    expect(updated.body.room.priceCents).toBe(9000);
    expect(updated.body.room.active).toBe(false);

    const invalid = await agent
      .put(`/api/admin/rooms/${id}`)
      .set("x-csrf-token", csrf)
      .send({ ...payload, slug: "Špatný Slug" });
    expect(invalid.status).toBe(400);

    const removed = await agent
      .delete(`/api/admin/rooms/${id}`)
      .set("x-csrf-token", csrf);
    expect(removed.status).toBe(200);
  });

  it("manages roles and blocks managers from user admin", async () => {
    const created = await agent
      .post("/api/admin/users")
      .set("x-csrf-token", csrf)
      .send({
        name: "Manažer",
        email: "manager@primaverahostel.test",
        password: testManagerPassword,
        role: "manager",
      });
    expect(created.status).toBe(201);

    const manager = request.agent(app);
    const login = await manager
      .post("/api/admin/login")
      .send({ email: "manager@primaverahostel.test", password: testManagerPassword });
    expect(login.status).toBe(200);

    const forbidden = await manager.get("/api/admin/users");
    expect(forbidden.status).toBe(403);

    const allowed = await manager.get("/api/admin/reservations");
    expect(allowed.status).toBe(200);

    const users = await agent.get("/api/admin/users");
    expect(users.status).toBe(200);
    const managerRow = users.body.users.find(
      (row: { email: string }) => row.email === "manager@primaverahostel.test"
    );

    const deactivated = await agent
      .patch(`/api/admin/users/${managerRow.id}`)
      .set("x-csrf-token", csrf)
      .send({ active: false });
    expect(deactivated.status).toBe(200);

    const blocked = await request(app)
      .post("/api/admin/login")
      .send({ email: "manager@primaverahostel.test", password: testManagerPassword });
    expect(blocked.status).toBe(401);
  });

  it("reads and updates content, reviews and messages", async () => {
    const content = await agent.get("/api/admin/content");
    expect(content.status).toBe(200);
    expect(content.body.content.length).toBeGreaterThan(0);

    const updated = await agent
      .put("/api/admin/content/hero_eyebrow")
      .set("x-csrf-token", csrf)
      .send({ cs: "Testovací eybrow", en: "Test eyebrow" });
    expect(updated.status).toBe(200);

    const reviews = await agent.get("/api/admin/reviews");
    expect(reviews.status).toBe(200);
    expect(reviews.body.reviews.length).toBeGreaterThan(0);

    const review = await agent
      .post("/api/admin/reviews")
      .set("x-csrf-token", csrf)
      .send({
        author: "Test Host",
        country: "Česko",
        rating: 5,
        text_cs: "Velmi příjemný testovací pobyt.",
        text_en: "A very pleasant test stay.",
        stay_date: addDaysISO(todayISO(), -20),
        source: "Test",
        published: true,
        demo: true,
      });
    expect(review.status).toBe(201);

    const messages = await agent.get("/api/admin/messages");
    expect(messages.status).toBe(200);
    expect(messages.body.messages.length).toBeGreaterThan(0);
    const message = messages.body.messages[0];

    const handled = await agent
      .patch(`/api/admin/messages/${message.id}`)
      .set("x-csrf-token", csrf)
      .send({ handled: true });
    expect(handled.status).toBe(200);
  });

  it("refuses unknown settings and logs out", async () => {
    const unknown = await agent
      .put("/api/admin/settings")
      .set("x-csrf-token", csrf)
      .send({ not_a_setting: "1" });
    expect(unknown.status).toBe(400);
    expect(unknown.body.error).toBe("SETTING_NOT_ALLOWED");

    const logout = await agent.post("/api/admin/logout").set("x-csrf-token", csrf);
    expect(logout.status).toBe(200);

    const me = await agent.get("/api/admin/me");
    expect(me.status).toBe(401);
  });
});
