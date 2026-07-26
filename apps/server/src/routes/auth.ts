import { randomUUID } from "node:crypto";

import {
  AUTH_COOKIE_NAME,
  hashPassword,
  parseCookies,
  serializeAuthCookie,
  serializeSignOutCookie,
  signAuthToken,
  verifyAuthToken,
  verifyPassword,
} from "@tft-demo-web/auth";
import { createDb } from "@tft-demo-web/db";
import { user as userTable } from "@tft-demo-web/db/schema/auth";
import { eq } from "drizzle-orm";
import express from "express";
import { z } from "zod";

const db = createDb();
const router = express.Router();

// Scoped to just this router: tRPC's Express adapter parses its own body,
// so this doesn't need to be a global app.use().
router.use(express.json());

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});
const signUpSchema = credentialsSchema.extend({ name: z.string().min(2) });

function tokenFromRequest(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) return authHeader.slice(7);
  const cookies = parseCookies(req.headers.cookie);
  return cookies[AUTH_COOKIE_NAME] ?? null;
}

router.post("/sign-up", async (req, res) => {
  const parsed = signUpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }
  const { name, email, password } = parsed.data;

  const existing = await db.query.user.findFirst({ where: eq(userTable.email, email) });
  if (existing) {
    res.status(409).json({ message: "An account with this email already exists" });
    return;
  }

  const passwordHash = await hashPassword(password);
  const id = randomUUID();
  await db.insert(userTable).values({ id, name, email, passwordHash });

  const token = signAuthToken({ sub: id, name, email });
  res.setHeader("Set-Cookie", serializeAuthCookie(token));
  res.status(201).json({ user: { id, name, email } });
});

router.post("/sign-in", async (req, res) => {
  const parsed = credentialsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0]?.message ?? "Invalid input" });
    return;
  }
  const { email, password } = parsed.data;

  const existing = await db.query.user.findFirst({ where: eq(userTable.email, email) });
  if (!existing?.passwordHash || !(await verifyPassword(password, existing.passwordHash))) {
    res.status(401).json({ message: "Invalid email or password" });
    return;
  }

  const token = signAuthToken({ sub: existing.id, name: existing.name, email: existing.email });
  res.setHeader("Set-Cookie", serializeAuthCookie(token));
  res.status(200).json({ user: { id: existing.id, name: existing.name, email: existing.email } });
});

router.get("/session", (req, res) => {
  const token = tokenFromRequest(req);
  const payload = token ? verifyAuthToken(token) : null;
  if (!payload) {
    res.status(200).json(null);
    return;
  }
  res.status(200).json({ user: { id: payload.sub, name: payload.name, email: payload.email } });
});

router.post("/sign-out", (_req, res) => {
  // Stateless by design: no server-side record to invalidate. A token
  // captured elsewhere before sign-out remains valid until its natural
  // 1h expiry, an accepted tradeoff of a minimal JWT-only flow.
  res.setHeader("Set-Cookie", serializeSignOutCookie());
  res.status(200).json({ success: true });
});

export const authRouter = router;
