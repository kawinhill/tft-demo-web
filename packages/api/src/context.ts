import { AUTH_COOKIE_NAME, parseCookies, verifyAuthToken } from "@tft-demo-web/auth";
import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

/**
 * Single verification path: read the token from a Bearer header or the
 * auth cookie, verify its signature. No DB read either way: the JWT is
 * the entire source of truth for who's making this request.
 */
export async function createContext(opts: CreateExpressContextOptions) {
  const authHeader = opts.req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  const cookieToken = parseCookies(opts.req.headers.cookie)[AUTH_COOKIE_NAME] ?? null;
  const token = bearerToken ?? cookieToken;

  const payload = token ? verifyAuthToken(token) : null;

  return {
    session: payload
      ? { user: { id: payload.sub, name: payload.name, email: payload.email } as SessionUser }
      : null,
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
