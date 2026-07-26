import { useQuery } from "@tanstack/react-query";
import { env } from "@tft-demo-web/env/web";

import { getServerUrl } from "./server-url";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}
export interface Session {
  user: SessionUser;
}

export const sessionQueryKey = ["auth", "session"] as const;

function authUrl(path: string) {
  return `${getServerUrl(env.NEXT_PUBLIC_SERVER_URL)}/api/auth${path}`;
}

async function parseErrorMessage(res: Response, fallback: string) {
  const body = await res.json().catch(() => null);
  return (body as { message?: string } | null)?.message ?? fallback;
}

export async function fetchSession(): Promise<Session | null> {
  const res = await fetch(authUrl("/session"), { credentials: "include" });
  if (!res.ok) return null;
  return (await res.json()) as Session | null;
}

export function useSession() {
  const query = useQuery({
    queryKey: sessionQueryKey,
    queryFn: fetchSession,
    staleTime: 5 * 60_000,
  });
  return { data: query.data ?? null, isPending: query.isFetching && query.data === undefined };
}

export async function signInEmail(input: { email: string; password: string }): Promise<Session> {
  const res = await fetch(authUrl("/sign-in"), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Sign in failed"));
  return (await res.json()) as Session;
}

export async function signUpEmail(input: {
  email: string;
  password: string;
  name: string;
}): Promise<Session> {
  const res = await fetch(authUrl("/sign-up"), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Sign up failed"));
  return (await res.json()) as Session;
}

export async function signOut(): Promise<void> {
  await fetch(authUrl("/sign-out"), { method: "POST", credentials: "include" });
}
