import crypto from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";

export type AuthRole = "admin" | "gestion";

const COOKIE_NAMES: Record<AuthRole, string> = {
  admin: "admin_session",
  gestion: "gestion_session",
};

const SESSION_TTL_MS: Record<AuthRole, number> = {
  admin: 60 * 60 * 24, // 24 h
  gestion: 60 * 60 * 24 * 7, // 7 jours
};

function sessionSecret(): string | null {
  return process.env.SESSION_SECRET || process.env.AUTH_SECRET || null;
}

function envPassword(role: AuthRole): string | null {
  if (role === "admin") return process.env.ADMIN_PASSWORD || null;
  return process.env.GESTION_PASSWORD || process.env.ADMIN_PASSWORD || null;
}

function sign(value: string): string {
  const secret = sessionSecret();
  if (!secret) throw new Error("SESSION_SECRET is not configured");
  return crypto.createHmac("sha256", secret).update(value).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/** Vérifie un mot de passe en temps constant. Faux si non configuré côté env. */
export function verifyPassword(role: AuthRole, password: unknown): boolean {
  const expected = envPassword(role);
  if (!expected || typeof password !== "string" || password.length === 0) return false;
  return safeEqual(password, expected);
}

function createToken(role: AuthRole): string {
  const payload = Buffer.from(
    JSON.stringify({ r: role, exp: Date.now() + SESSION_TTL_MS[role] })
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function readToken(req: NextRequest, role: AuthRole): string | null {
  return req.cookies.get(COOKIE_NAMES[role])?.value ?? null;
}

/** Retourne le rôle si le cookie est un token signé valide et non expiré. */
export function getSessionRole(req: NextRequest): AuthRole | null {
  for (const role of ["admin", "gestion"] as const) {
    const token = readToken(req, role);
    if (!token) continue;
    const [payload, signature] = token.split(".");
    if (!payload || !signature) continue;
    try {
      const expected = sign(payload);
      const a = Buffer.from(signature);
      const b = Buffer.from(expected);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) continue;
      const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
        r?: string;
        exp?: number;
      };
      if (data.r === role && typeof data.exp === "number" && data.exp > Date.now()) {
        return role;
      }
    } catch {
      // token malformé → ignoré
    }
  }
  return null;
}

/** Vérifie le cookie de session du rôle demandé (indépendamment des autres rôles). */
function isRoleAuthenticated(req: NextRequest, role: AuthRole): boolean {
  const token = readToken(req, role);
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  try {
    const expected = sign(payload);
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
      r?: string;
      exp?: number;
    };
    return data.r === role && typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export function isAuthenticated(req: NextRequest, role: AuthRole): boolean {
  return isRoleAuthenticated(req, role);
}

function cookieBase(role: AuthRole) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: SESSION_TTL_MS[role],
    path: "/",
  };
}

export function setSessionCookie(res: NextResponse, role: AuthRole): void {
  res.cookies.set(COOKIE_NAMES[role], createToken(role), cookieBase(role));
}

export function clearSessionCookie(res: NextResponse, role: AuthRole): void {
  res.cookies.set(COOKIE_NAMES[role], "", { ...cookieBase(role), maxAge: 0 });
}

/** Token signé pour les liens publics sensibles (ex. page de paiement). */
export function signPublicToken(scope: string, id: string): string | null {
  try {
    const payload = Buffer.from(JSON.stringify({ s: scope, id })).toString("base64url");
    return `${payload}.${sign(payload)}`;
  } catch {
    return null;
  }
}

export function verifyPublicToken(scope: string, id: string, token: string | null | undefined): boolean {
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  try {
    const expected = sign(payload);
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { s?: string; id?: string };
    return data.s === scope && data.id === id;
  } catch {
    return false;
  }
}
