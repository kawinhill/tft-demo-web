import { db } from "@tft-demo-web/db";
import {
  alumniEducationContribution,
  alumniProfile,
  alumniSkill,
} from "@tft-demo-web/db/schema/alumni";
import { eq } from "drizzle-orm";

import { protectedProcedure, router } from "../index";
import { upsertProfileInputSchema } from "./profile.schema";

export const profileRouter = router({
  getMyProfile: protectedProcedure.query(async ({ ctx }) => {
    const profile = await db.query.alumniProfile.findFirst({
      where: eq(alumniProfile.userId, ctx.session.user.id),
      with: { skills: true, educationContributions: true },
    });
    // React Query rejects `undefined` as a query result: Drizzle's
    // findFirst() returns undefined when no row exists, so normalize to
    // null (a real, cacheable "no profile yet" value).
    return profile ?? null;
  }),

  upsertMyProfile: protectedProcedure
    .input(upsertProfileInputSchema)
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      await db.transaction(async (tx) => {
        const isEmployedBranch =
          input.employmentStatus === "full_time" ||
          input.employmentStatus === "business_owner_founder";
        const isGigBranch = input.employmentStatus === "part_time_contract_freelance";

        await tx
          .insert(alumniProfile)
          .values({
            userId,
            employmentStatus: input.employmentStatus,
            currentOrgName: isEmployedBranch ? input.currentOrgName : null,
            jobTitle: isEmployedBranch ? input.jobTitle : null,
            positionLevel: isEmployedBranch ? input.positionLevel : null,
            gigWorkType: isGigBranch ? input.gigWorkType : null,
            gigWorkTypeOther: isGigBranch ? (input.gigWorkTypeOther ?? null) : null,
            gigWorkDescription: isGigBranch ? input.gigWorkDescription : null,
            gigWorkLocation: isGigBranch ? input.gigWorkLocation : null,
            contributedToEducation: input.contributedToEducation,
            impactStory: input.impactStory,
            nps: input.nps,
            consentStatus: input.consentStatus,
          })
          .onConflictDoUpdate({
            target: alumniProfile.userId,
            set: {
              employmentStatus: input.employmentStatus,
              currentOrgName: isEmployedBranch ? input.currentOrgName : null,
              jobTitle: isEmployedBranch ? input.jobTitle : null,
              positionLevel: isEmployedBranch ? input.positionLevel : null,
              gigWorkType: isGigBranch ? input.gigWorkType : null,
              gigWorkTypeOther: isGigBranch ? (input.gigWorkTypeOther ?? null) : null,
              gigWorkDescription: isGigBranch ? input.gigWorkDescription : null,
              gigWorkLocation: isGigBranch ? input.gigWorkLocation : null,
              contributedToEducation: input.contributedToEducation,
              impactStory: input.impactStory,
              nps: input.nps,
              consentStatus: input.consentStatus,
              updatedAt: new Date(),
            },
          });

        // Multi-selects are replaced wholesale on every save rather than
        // diffed: the option universe is small and fixed (~5 / ~11 rows
        // max per user), so a full delete-then-reinsert can't drift and is
        // simpler than tracking adds/removes.
        await tx
          .delete(alumniEducationContribution)
          .where(eq(alumniEducationContribution.profileId, userId));
        if (input.contributedToEducation && input.educationContributions.length > 0) {
          await tx.insert(alumniEducationContribution).values(
            input.educationContributions.map((c) => ({
              profileId: userId,
              audienceCategory: c.audienceCategory,
              otherLabel: c.audienceCategory === "other" ? (c.otherLabel ?? null) : null,
              peopleReached: c.peopleReached,
            })),
          );
        }

        await tx.delete(alumniSkill).where(eq(alumniSkill.profileId, userId));
        if (input.skills.length > 0) {
          await tx.insert(alumniSkill).values(
            input.skills.map((s) => ({
              profileId: userId,
              skill: s.skill,
              otherLabel: s.skill === "other" ? (s.otherLabel ?? null) : null,
            })),
          );
        }
      });

      return { success: true as const };
    }),
});
