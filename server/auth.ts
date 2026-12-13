import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import type { Db } from "./db.js";

const SESSION_HOURS = 12;
const COOKIE_NAME = "vlnka_session";

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: "admin" | "manager";
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
      csrfToken?: string;
      sessionId?: string;
    }
  }
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  try {
    const salt = Buffer.from(parts[1], "hex");
    const expected = Buffer.from(parts[2], "hex");
    const actual = scryptSync(password, salt, expected.length, { N: 16384, r: 8, p: 1 });
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

export function createSession(db: Db, userId: number) {
  const token = randomBytes(32).toString("base64url");
  const csrf = randomBytes(24).toString("base64url");
  const expires = new Date(Date.now() + SESSION_HOURS * 3600 * 1000).toISOString();
  db.prepare(
    "INSERT INTO sessions (id, user_id, csrf_token, expires_at, created_at) VALUES (?,?,?,?,?)"
  ).run(sha256(token), userId, csrf, expires, new Date().toISOString());
  return { token, csrf, expiresAt: expires };
}

export function getSession(db: Db, token: string | undefined) {
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT s.id AS sid, s.csrf_token, s.expires_at, u.id, u.email, u.name, u.role, u.active
       FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?`
    )
    .get(sha256(token)) as
    | {
        sid: string;
        csrf_token: string;
        expires_at: string;
        id: number;
        email: string;
        name: string;
        role: "admin" | "manager";
        active: number;
      }
    | undefined;
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now() || !row.active) {
    db.prepare("DELETE FROM sessions WHERE id = ?").run(row.sid);
    return null;
  }
  return {
    sessionId: row.sid,
    csrf: row.csrf_token,
    user: { id: row.id, email: row.email, name: row.name, role: row.role } satisfies AuthUser,
  };
}

export function destroySession(db: Db, sessionId: string) {
  db.prepare("DELETE FROM sessions WHERE id = ?").run(sessionId);
}

export function setSessionCookie(res: Response, token: string, expires: string) {
  const secure = process.env.COOKIE_SECURE === "1";
  const maxAge = Math.max(0, new Date(expires).getTime() - Date.now());
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${Math.floor(
      maxAge / 1000
    )}${secure ? "; Secure" : ""}`
  );
}

export function clearSessionCookie(res: Response) {
  const secure = process.env.COOKIE_SECURE === "1";
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure ? "; Secure" : ""}`
  );
}

export function readSessionToken(req: Request): string | undefined {
  return parseCookies(req.headers.cookie)[COOKIE_NAME];
}

export function attachAuth(db: Db) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const session = getSession(db, readSessionToken(req));
    if (session) {
      req.user = session.user;
      req.csrfToken = session.csrf;
      req.sessionId = session.sessionId;
    }
    next();
  };
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) return res.status(401).json({ error: "UNAUTHORIZED" });
  next();
}

export function requireRole(...roles: Array<"admin" | "manager">) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: "UNAUTHORIZED" });
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: "FORBIDDEN" });
    next();
  };
}

export function requireCsrf(req: Request, res: Response, next: NextFunction) {
  if (!req.user || !req.csrfToken) return res.status(401).json({ error: "UNAUTHORIZED" });
  const sent = req.header("x-csrf-token");
  if (!sent || sent !== req.csrfToken) return res.status(403).json({ error: "CSRF_FAILED" });
  next();
}

/**
 * Rejects cross-site state-changing requests when the browser sends an Origin.
 * Same-origin fetches and non-browser clients without Origin remain allowed;
 * admin sessions additionally require the CSRF header.
 */
export function checkOrigin(req: Request, res: Response, next: NextFunction) {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) return next();
  const origin = req.header("origin");
  if (!origin) return next();
  try {
    const host = new URL(origin).host;
    if (host !== req.headers.host) return res.status(403).json({ error: "ORIGIN_REJECTED" });
  } catch {
    return res.status(403).json({ error: "ORIGIN_REJECTED" });
  }
  next();
}

export function safeUser(user: AuthUser) {
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}
