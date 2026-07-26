import { AUTH_COOKIE_NAME, verifyAuthToken } from "@tft-demo-web/auth";
import { cookies } from "next/headers";

import type { Session } from "./auth-client";

/**
 * Reads the auth cookie directly and verifies it in-process: no network
 * call, no DB read. Used by Server Component page guards.
 */
export async function getServerSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifyAuthToken(token);
  if (!payload) return null;
  return { user: { id: payload.sub, name: payload.name, email: payload.email } };
}
