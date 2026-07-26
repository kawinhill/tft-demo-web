import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

// Deliberately minimal: packages/auth is imported directly by both
// apps/server and apps/web (for in-process JWT verification in Server
// Components), and apps/web has its own separate .env that doesn't have
// DATABASE_URL/CORS_ORIGIN. Keeping this schema to just what auth actually
// needs means importing @tft-demo-web/auth from either process just works.
export const env = createEnv({
  server: {
    JWT_SECRET: z.string().min(32),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  },
  runtimeEnv: process.env,
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
});
