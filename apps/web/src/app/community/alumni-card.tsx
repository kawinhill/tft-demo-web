import {
  EDUCATION_AUDIENCE_OPTIONS,
  EMPLOYMENT_STATUS_OPTIONS,
  getEmploymentBranch,
  labelFor,
  POSITION_LEVEL_OPTIONS,
  SKILL_OPTIONS,
} from "@tft-demo-web/api/constants/profile-options";
import { Badge } from "@tft-demo-web/ui/components/badge";

// A little color variety per employment status keeps the feed from reading
// as a wall of identical cards: each accent maps to a brand hue. Fixed hex
// values (not semantic tokens) so contrast stays correct in both themes,
// since these are purely decorative chips.
const EMPLOYMENT_ACCENT: Record<string, { bg: string; text: string }> = {
  full_time: { bg: "#ff006b", text: "#ffffff" },
  business_owner_founder: { bg: "#620041", text: "#ffffff" },
  part_time_contract_freelance: { bg: "#5c0099", text: "#ffffff" },
  unemployed_looking_gap_year: { bg: "#9a9a9a", text: "#ffffff" },
  studying: { bg: "#ffd13c", text: "#3a2900" },
};

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export interface AlumniCardProfile {
  employmentStatus: string;
  currentOrgName: string | null;
  jobTitle: string | null;
  positionLevel: string | null;
  gigWorkType: string | null;
  gigWorkTypeOther: string | null;
  gigWorkLocation: string | null;
  contributedToEducation: boolean;
  impactStory: string;
  nps: number;
  user: { name: string };
  skills: { skill: string; otherLabel: string | null }[];
  educationContributions: { audienceCategory: string; peopleReached: number }[];
}

export function AlumniCard({ profile }: { profile: AlumniCardProfile }) {
  const branch = getEmploymentBranch(profile.employmentStatus as never);
  const accent = EMPLOYMENT_ACCENT[profile.employmentStatus] ?? {
    bg: "#9a9a9a",
    text: "#ffffff",
  };

  return (
    <div className="mb-4 break-inside-avoid overflow-hidden rounded-2xl border shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="h-1.5" style={{ backgroundColor: accent.bg }} />
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold"
              style={{ backgroundColor: accent.bg, color: accent.text }}
            >
              {initials(profile.user.name)}
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-semibold">{profile.user.name}</h3>
              <p className="truncate text-sm text-muted-foreground">
                {labelFor(EMPLOYMENT_STATUS_OPTIONS, profile.employmentStatus)}
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="shrink-0">
            NPS {profile.nps}
          </Badge>
        </div>

        {branch === "employed" && (
          <p className="text-sm">
            {profile.jobTitle} at {profile.currentOrgName}
            {profile.positionLevel
              ? ` (${labelFor(POSITION_LEVEL_OPTIONS, profile.positionLevel)})`
              : ""}
          </p>
        )}
        {branch === "gig" && (
          <p className="text-sm">
            {profile.gigWorkType === "other" ? profile.gigWorkTypeOther : profile.gigWorkType} in{" "}
            {profile.gigWorkLocation}
          </p>
        )}

        <p className="text-sm">{profile.impactStory}</p>

        {profile.contributedToEducation && profile.educationContributions.length > 0 && (
          <div className="text-sm text-muted-foreground">
            {profile.educationContributions.map((c) => (
              <div key={c.audienceCategory}>
                {labelFor(EDUCATION_AUDIENCE_OPTIONS, c.audienceCategory)}: reached{" "}
                {c.peopleReached}
              </div>
            ))}
          </div>
        )}

        {profile.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {profile.skills.map((s) => (
              <Badge key={s.skill} variant="outline">
                {s.skill === "other" ? s.otherLabel : labelFor(SKILL_OPTIONS, s.skill)}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
