import { z } from "zod";

import type {
  EducationAudience,
  GigWorkType,
  PositionLevel,
  Skill,
} from "../constants/profile-options";
import {
  EDUCATION_AUDIENCE_OPTIONS,
  GIG_WORK_TYPE_OPTIONS,
  POSITION_LEVEL_OPTIONS,
  SKILL_OPTIONS,
} from "../constants/profile-options";

// Casting through the exported union types (not `string`) here is load-bearing:
// it's what keeps z.enum()'s inferred type as a literal union instead of widening
// to `string`, which would silently defeat the discriminated-union typing below.
const positionLevelValues = POSITION_LEVEL_OPTIONS.map((o) => o.value) as [
  PositionLevel,
  ...PositionLevel[],
];
const gigWorkTypeValues = GIG_WORK_TYPE_OPTIONS.map((o) => o.value) as [
  GigWorkType,
  ...GigWorkType[],
];
const educationAudienceValues = EDUCATION_AUDIENCE_OPTIONS.map((o) => o.value) as [
  EducationAudience,
  ...EducationAudience[],
];
const skillValues = SKILL_OPTIONS.map((o) => o.value) as [Skill, ...Skill[]];

// 1a-1c: only for full_time / business_owner_founder
const employedFields = {
  currentOrgName: z.string().min(1, "Organization name is required"),
  jobTitle: z.string().min(1, "Job title is required"),
  positionLevel: z.enum(positionLevelValues),
};

// 1d-1f: only for part_time_contract_freelance
const gigFields = {
  gigWorkType: z.enum(gigWorkTypeValues),
  gigWorkTypeOther: z.string().optional(),
  gigWorkDescription: z.string().min(1, "Description is required"),
  gigWorkLocation: z.string().min(1, "Province / area is required"),
};

/**
 * Q1's conditional branching modeled as a discriminated union on
 * employmentStatus, rather than one wide object with everything optional.
 * This makes "which fields exist for which branch" checkable by the type
 * system instead of by runtime convention.
 */
const q1Schema = z.discriminatedUnion("employmentStatus", [
  z.object({ employmentStatus: z.literal("full_time"), ...employedFields }),
  z.object({ employmentStatus: z.literal("business_owner_founder"), ...employedFields }),
  z
    .object({ employmentStatus: z.literal("part_time_contract_freelance"), ...gigFields })
    .refine((d) => d.gigWorkType !== "other" || !!d.gigWorkTypeOther?.trim(), {
      message: "Please specify the type of work",
      path: ["gigWorkTypeOther"],
    }),
  z.object({ employmentStatus: z.literal("unemployed_looking_gap_year") }),
  z.object({ employmentStatus: z.literal("studying") }),
]);

/**
 * Q2/2a modeled as its own discriminated union, kept separate from q1Schema
 * and intersected below: Q1 and Q2 branch on independent fields, so a single
 * combined discriminated union would have to enumerate all 10 combinations
 * for no benefit.
 */
const q2Schema = z.discriminatedUnion("contributedToEducation", [
  z.object({
    contributedToEducation: z.literal(true),
    educationContributions: z
      .array(
        z.object({
          audienceCategory: z.enum(educationAudienceValues),
          otherLabel: z.string().optional(),
          peopleReached: z.number().int().min(0),
        }),
      )
      .min(1, "Select at least one group reached"),
  }),
  z.object({ contributedToEducation: z.literal(false) }),
]);

const sharedFields = z.object({
  impactStory: z.string().min(1, "Please share your impact story"),
  skills: z.array(
    z.object({
      skill: z.enum(skillValues),
      otherLabel: z.string().optional(),
    }),
  ),
  nps: z.number().int().min(1).max(10),
  consentStatus: z.enum(["consent", "do_not_consent"]),
});

export const upsertProfileInputSchema = z.intersection(
  z.intersection(q1Schema, q2Schema),
  sharedFields,
);

export type UpsertProfileInput = z.infer<typeof upsertProfileInputSchema>;
