import { db } from "@tft-demo-web/db";
import { alumniProfile, employmentStatusEnum } from "@tft-demo-web/db/schema/alumni";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";

import { protectedProcedure, router } from "../index";

const employmentStatusValues = employmentStatusEnum.enumValues;

export const communityRouter = router({
  list: protectedProcedure
    .input(
      z.object({
        employmentStatus: z.enum(employmentStatusValues).optional(),
        sortBy: z.enum(["recent", "nps_desc"]).default("recent"),
      }),
    )
    .query(({ input }) =>
      db.query.alumniProfile.findMany({
        // SECURITY: this consent filter is hardcoded and never derived from
        // client input. Alumni who selected "Do not consent" (Q6) must never
        // be returned by this procedure, under any filter/sort combination.
        where: and(
          eq(alumniProfile.consentStatus, "consent"),
          input.employmentStatus ? eq(alumniProfile.employmentStatus, input.employmentStatus) : undefined,
        ),
        orderBy:
          input.sortBy === "nps_desc"
            ? [desc(alumniProfile.nps)]
            : [desc(alumniProfile.updatedAt)],
        with: {
          user: { columns: { name: true } },
          skills: true,
          educationContributions: true,
        },
      }),
    ),
});
