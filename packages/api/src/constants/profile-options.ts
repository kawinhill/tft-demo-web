/**
 * Single source of truth for every enum's option list + label used by the
 * alumni Profile & Progress form. Imported by both the server-side Zod
 * schemas (routers/profile.schema.ts) and the web form, so client and server
 * can never drift on what options exist.
 */

export interface Option<T extends string = string> {
  value: T;
  label: string;
}

export const EMPLOYMENT_STATUS_OPTIONS = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time_contract_freelance", label: "Part-time / Contract / Freelance" },
  {
    value: "business_owner_founder",
    label: "Business Owner / Entrepreneur / Founder / Co-Founder",
  },
  {
    value: "unemployed_looking_gap_year",
    label: "Unemployed / Looking for opportunities / Gap year",
  },
  { value: "studying", label: "Studying" },
] as const satisfies Option[];

export type EmploymentStatus = (typeof EMPLOYMENT_STATUS_OPTIONS)[number]["value"];

export const POSITION_LEVEL_OPTIONS = [
  { value: "entry_level", label: "Entry Level" },
  { value: "senior_level", label: "Senior Level" },
  { value: "manager_level", label: "Manager Level" },
  { value: "director_level", label: "Director Level" },
  { value: "c_level_executive", label: "C-Level / Executive" },
  { value: "founder_co_founder", label: "Founder / Co-Founder" },
  { value: "independent_consultant_specialist", label: "Independent Consultant / Specialist" },
] as const satisfies Option[];

export type PositionLevel = (typeof POSITION_LEVEL_OPTIONS)[number]["value"];

export const GIG_WORK_TYPE_OPTIONS = [
  { value: "tutoring", label: "Tutoring" },
  { value: "translation", label: "Translation" },
  { value: "consulting", label: "Consulting" },
  { value: "coaching_mentoring", label: "Coaching / Mentoring" },
  { value: "creative_freelance", label: "Creative / Freelance work" },
  { value: "other", label: "Other" },
] as const satisfies Option[];

export type GigWorkType = (typeof GIG_WORK_TYPE_OPTIONS)[number]["value"];

export const EDUCATION_AUDIENCE_OPTIONS = [
  { value: "students_direct", label: "Students directly" },
  { value: "teachers_or_school_admins", label: "Teachers or school administrators" },
  { value: "other_education_personnel", label: "Other education personnel" },
  { value: "families_or_households", label: "Families or households" },
  { value: "other", label: "Other" },
] as const satisfies Option[];

export type EducationAudience = (typeof EDUCATION_AUDIENCE_OPTIONS)[number]["value"];

export const SKILL_OPTIONS = [
  { value: "trainer_speaker", label: "Trainer / Speaker" },
  { value: "mc", label: "MC" },
  { value: "inspirational_speaker", label: "Inspirational speaker" },
  { value: "facilitator", label: "Facilitator" },
  { value: "teacher_mentor", label: "Teacher mentor" },
  { value: "policy_advisor", label: "Policy advisor" },
  { value: "fundraising", label: "Fundraising" },
  { value: "project_management", label: "Project management" },
  { value: "translator_interpreter", label: "Translator / Interpreter" },
  { value: "content_creator", label: "Content creator" },
  { value: "other", label: "Other" },
] as const satisfies Option[];

export type Skill = (typeof SKILL_OPTIONS)[number]["value"];

export const CONSENT_STATUS_OPTIONS = [
  { value: "consent", label: "I consent to sharing my data with the TFT alumni network" },
  { value: "do_not_consent", label: "I do not consent" },
] as const satisfies Option[];

export type ConsentStatus = (typeof CONSENT_STATUS_OPTIONS)[number]["value"];

export function labelFor(options: readonly Option[], value: string): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

export type EmploymentBranch = "employed" | "gig" | "none";

/**
 * Q1's conditional-branching rule: which sub-question set (1a-1c, 1d-1f, or
 * none) a given employment status should reveal.
 */
export function getEmploymentBranch(status: EmploymentStatus | "" | undefined): EmploymentBranch {
  if (status === "full_time" || status === "business_owner_founder") return "employed";
  if (status === "part_time_contract_freelance") return "gig";
  return "none";
}
