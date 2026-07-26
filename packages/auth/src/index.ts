import { env } from "@tft-demo-web/env/auth";
import bcrypt from "bcryptjs";
import { parseCookie, stringifySetCookie } from "cookie";
import jwt from "jsonwebtoken";

const TOKEN_TTL_SECONDS = 60 * 60; // 1h
const BCRYPT_SALT_ROUNDS = 10;

export const AUTH_COOKIE_NAME = "auth_token";

export interface AuthTokenPayload {
  sub: string; // user id
  name: string;
  email: string;
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: TOKEN_TTL_SECONDS });
}

/**
 * Pure cryptographic check. No DB read, no network call. Safe to call from
 * both the Express auth/tRPC layer and Next.js Server Components (this
 * package has no runtime dependency on the db package at all).
 */
export function verifyAuthToken(token: string): AuthTokenPayload | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (typeof decoded === "string") return null;
    const { sub, name, email } = decoded;
    if (typeof sub !== "string" || typeof name !== "string" || typeof email !== "string") {
      return null;
    }
    return { sub, name, email };
  } catch {
    return null;
  }
}

function cookieOptions() {
  return {
    httpOnly: true,
    // "none"+secure requires HTTPS; falls back to a locally-workable "lax"
    // cookie in dev.
    sameSite: (env.NODE_ENV === "production" ? "none" : "lax") as "none" | "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
  };
}

export function serializeAuthCookie(token: string): string {
  return stringifySetCookie({
    name: AUTH_COOKIE_NAME,
    value: token,
    ...cookieOptions(),
    maxAge: TOKEN_TTL_SECONDS,
  });
}

export function serializeSignOutCookie(): string {
  return stringifySetCookie({
    name: AUTH_COOKIE_NAME,
    value: "",
    ...cookieOptions(),
    maxAge: 0,
  });
}

export function parseCookies(header: string | undefined): Record<string, string | undefined> {
  if (!header) return {};
  return parseCookie(header);
}
