import { useForm } from "@tanstack/react-form";
import type {
  EducationAudience,
  EmploymentStatus,
  GigWorkType,
  PositionLevel,
  Skill,
} from "@tft-demo-web/api/constants/profile-options";
import {
  EDUCATION_AUDIENCE_OPTIONS,
  SKILL_OPTIONS,
} from "@tft-demo-web/api/constants/profile-options";

/**
 * Q2a and Q4 are modeled here as fixed-shape objects keyed by enum value
 * (rather than a dynamic array) because both option lists are small and
 * closed. Each checkbox and its revealed field share one stable path
 * (`educationByCategory.<category>.*`), so there's no add/remove/index
 * bookkeeping: just toggle `selected` and read/write the sibling fields.
 */
export interface ProfileFormValues {
  employmentStatus: EmploymentStatus | "";
  currentOrgName: string;
  jobTitle: string;
  positionLevel: PositionLevel | "";
  gigWorkType: GigWorkType | "";
  gigWorkTypeOther: string;
  gigWorkDescription: string;
  gigWorkLocation: string;
  contributedToEducation: boolean | undefined;
  educationByCategory: Record<
    EducationAudience,
    { selected: boolean; peopleReached: number; otherLabel: string }
  >;
  impactStory: string;
  skillsByOption: Record<Skill, { selected: boolean; otherLabel: string }>;
  nps: number;
  consentStatus: "consent" | "do_not_consent" | "";
}

// The plain `FormApi`/`AnyFormApi` core type doesn't carry the `.Field`/
// `.Subscribe` render components. Those are added by the `useForm` React
// hook, whose generics can't be partially instantiated by hand (TFormData
// alone isn't a valid explicit type argument list). Inferring the type off a
// real (never-called) hook invocation sidesteps that entirely.
function useProfileFormShape() {
  return useForm({ defaultValues: buildDefaultFormValues() });
}
export type ProfileFormApi = ReturnType<typeof useProfileFormShape>;

export function buildDefaultFormValues(): ProfileFormValues {
  return {
    employmentStatus: "",
    currentOrgName: "",
    jobTitle: "",
    positionLevel: "",
    gigWorkType: "",
    gigWorkTypeOther: "",
    gigWorkDescription: "",
    gigWorkLocation: "",
    contributedToEducation: undefined,
    educationByCategory: Object.fromEntries(
      EDUCATION_AUDIENCE_OPTIONS.map((o) => [
        o.value,
        { selected: false, peopleReached: 0, otherLabel: "" },
      ]),
    ) as ProfileFormValues["educationByCategory"],
    impactStory: "",
    skillsByOption: Object.fromEntries(
      SKILL_OPTIONS.map((o) => [o.value, { selected: false, otherLabel: "" }]),
    ) as ProfileFormValues["skillsByOption"],
    nps: 5,
    consentStatus: "",
  };
}
