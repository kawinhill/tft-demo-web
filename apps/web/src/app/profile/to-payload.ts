import { getEmploymentBranch } from "@tft-demo-web/api/constants/profile-options";
import { upsertProfileInputSchema } from "@tft-demo-web/api/routers/profile.schema";

import type { ProfileFormValues } from "./form-values";

/**
 * Turns the form's fixed-shape state into the payload shape the server's
 * discriminated-union schema expects: strips whichever Q1 branch fields
 * aren't relevant, and turns the educationByCategory/skillsByOption maps
 * into arrays of only the selected entries. Re-validated here with the same
 * Zod schema the server uses, so client and server can never silently drift.
 */
export function buildUpsertPayload(values: ProfileFormValues) {
  const branch = getEmploymentBranch(values.employmentStatus || undefined);

  const base = {
    contributedToEducation: values.contributedToEducation ?? false,
    ...(values.contributedToEducation
      ? {
          educationContributions: Object.entries(values.educationByCategory)
            .filter(([, v]) => v.selected)
            .map(([audienceCategory, v]) => ({
              audienceCategory,
              otherLabel: v.otherLabel || undefined,
              peopleReached: v.peopleReached,
            })),
        }
      : {}),
    impactStory: values.impactStory,
    skills: Object.entries(values.skillsByOption)
      .filter(([, v]) => v.selected)
      .map(([skill, v]) => ({ skill, otherLabel: v.otherLabel || undefined })),
    nps: values.nps,
    consentStatus: values.consentStatus,
  };

  const employment =
    branch === "employed"
      ? {
          employmentStatus: values.employmentStatus,
          currentOrgName: values.currentOrgName,
          jobTitle: values.jobTitle,
          positionLevel: values.positionLevel,
        }
      : branch === "gig"
        ? {
            employmentStatus: values.employmentStatus,
            gigWorkType: values.gigWorkType,
            gigWorkTypeOther: values.gigWorkTypeOther || undefined,
            gigWorkDescription: values.gigWorkDescription,
            gigWorkLocation: values.gigWorkLocation,
          }
        : { employmentStatus: values.employmentStatus };

  return upsertProfileInputSchema.parse({ ...employment, ...base });
}
