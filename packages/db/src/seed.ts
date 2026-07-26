import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { alumniEducationContribution, alumniProfile, alumniSkill } from "./schema/alumni";
import { user } from "./schema/auth";
import dotenv from "dotenv";
import { eq, like } from "drizzle-orm";

// @tft-demo-web/env/server validates env eagerly on import, and this script
// may run with cwd = packages/db (e.g. via `turbo run db:seed`) rather than
// apps/server, so load the real .env explicitly first, same fix drizzle.config.ts
// already needed for the same reason.
dotenv.config({
  path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../apps/server/.env"),
});

const { createDb } = await import("./index");

const db = createDb();

const SEED_EMAIL_PREFIX = "alumni-seed-";

interface SeedAlumnus {
  name: string;
  employmentStatus: (typeof alumniProfile.$inferInsert)["employmentStatus"];
  currentOrgName?: string;
  jobTitle?: string;
  positionLevel?: (typeof alumniProfile.$inferInsert)["positionLevel"];
  gigWorkType?: (typeof alumniProfile.$inferInsert)["gigWorkType"];
  gigWorkTypeOther?: string;
  gigWorkDescription?: string;
  gigWorkLocation?: string;
  contributedToEducation: boolean;
  educationContributions?: Array<{
    audienceCategory: (typeof alumniEducationContribution.$inferInsert)["audienceCategory"];
    otherLabel?: string;
    peopleReached: number;
  }>;
  impactStory: string;
  skills: (typeof alumniSkill.$inferInsert)["skill"][];
  nps: number;
  consentStatus: (typeof alumniProfile.$inferInsert)["consentStatus"];
}

// 9 fake alumni: a mix of every employment branch, two deliberately
// "do_not_consent" (rows 2 and 6) to prove the Community View actually
// enforces the consent flag rather than just storing it, and varied
// NPS/skills so the sort and filter controls have something real to show.
const SEED_ALUMNI: SeedAlumnus[] = [
  {
    name: "Anong Srisawat",
    employmentStatus: "full_time",
    currentOrgName: "Bangkok Bank",
    jobTitle: "Program Officer",
    positionLevel: "senior_level",
    contributedToEducation: true,
    educationContributions: [
      { audienceCategory: "students_direct", peopleReached: 120 },
      { audienceCategory: "teachers_or_school_admins", peopleReached: 8 },
    ],
    impactStory: "Led an after-school literacy program reaching over 100 students this year.",
    skills: ["trainer_speaker", "project_management", "fundraising"],
    nps: 9,
    consentStatus: "consent",
  },
  {
    name: "Kittipong Chaiyasit",
    employmentStatus: "full_time",
    currentOrgName: "Siam Cement Group",
    jobTitle: "Data Analyst",
    positionLevel: "entry_level",
    contributedToEducation: false,
    impactStory: "Mentored two junior analysts informally, no formal education program this year.",
    skills: ["policy_advisor"],
    nps: 8,
    consentStatus: "do_not_consent",
  },
  {
    name: "Duangjai Boonmee",
    employmentStatus: "business_owner_founder",
    currentOrgName: "Boonmee Tutoring Co.",
    jobTitle: "Founder",
    positionLevel: "founder_co_founder",
    contributedToEducation: false,
    impactStory: "Focused on scaling the business this year rather than direct education work.",
    skills: ["facilitator", "content_creator"],
    nps: 6,
    consentStatus: "consent",
  },
  {
    name: "Somchai Rattanakosin",
    employmentStatus: "business_owner_founder",
    currentOrgName: "Rattanakosin Consulting",
    jobTitle: "Co-Founder",
    positionLevel: "founder_co_founder",
    contributedToEducation: false,
    impactStory: "A slower year for community involvement while the business stabilized.",
    skills: ["policy_advisor", "project_management"],
    nps: 3,
    consentStatus: "consent",
  },
  {
    name: "Nattaya Wongsawat",
    employmentStatus: "part_time_contract_freelance",
    gigWorkType: "other",
    gigWorkTypeOther: "Curriculum design",
    gigWorkDescription: "Freelance curriculum designer for STEM programs, ages 10-15.",
    gigWorkLocation: "Chiang Mai",
    contributedToEducation: true,
    educationContributions: [
      { audienceCategory: "students_direct", peopleReached: 45 },
      { audienceCategory: "other", otherLabel: "School librarians", peopleReached: 3 },
    ],
    impactStory: "Designed a STEM curriculum now used in 4 partner schools in Chiang Mai.",
    skills: ["content_creator", "teacher_mentor", "translator_interpreter"],
    nps: 10,
    consentStatus: "consent",
  },
  {
    name: "Preecha Intharat",
    employmentStatus: "part_time_contract_freelance",
    gigWorkType: "consulting",
    gigWorkDescription: "Independent education-sector consulting for NGOs.",
    gigWorkLocation: "Khon Kaen",
    contributedToEducation: false,
    impactStory: "Consulting work this year was outside the education sector.",
    skills: ["policy_advisor"],
    nps: 7,
    consentStatus: "do_not_consent",
  },
  {
    name: "Chalida Phetchburi",
    employmentStatus: "unemployed_looking_gap_year",
    contributedToEducation: false,
    impactStory: "Taking a gap year to care for family; hoping to return to the classroom soon.",
    skills: ["inspirational_speaker"],
    nps: 5,
    consentStatus: "consent",
  },
  {
    name: "Ekkarat Suwannaphum",
    employmentStatus: "studying",
    contributedToEducation: true,
    educationContributions: [{ audienceCategory: "families_or_households", peopleReached: 12 }],
    impactStory: "Ran weekend tutoring sessions for neighborhood families while in grad school.",
    skills: ["mc", "trainer_speaker"],
    nps: 4,
    consentStatus: "consent",
  },
  {
    name: "Ratchanee Kongthong",
    employmentStatus: "studying",
    contributedToEducation: false,
    impactStory: "Focused entirely on coursework this year.",
    skills: [],
    nps: 1,
    consentStatus: "consent",
  },
];

async function seed() {
  console.log("Seeding alumni data...");

  // Idempotent: clear any previously seeded rows first so this script can be
  // re-run safely. Only ever touches alumni-seed-*@example.com users.
  const existingSeedUsers = await db
    .select({ id: user.id })
    .from(user)
    .where(like(user.email, `${SEED_EMAIL_PREFIX}%@example.com`));

  for (const existing of existingSeedUsers) {
    await db.delete(user).where(eq(user.id, existing.id));
  }

  for (const [index, alumnus] of SEED_ALUMNI.entries()) {
    const userId = randomUUID();
    const email = `${SEED_EMAIL_PREFIX}${index + 1}@example.com`;

    // Seeded alumni are display-only records for the Community View. They
    // deliberately have no passwordHash, since they never need to log in.
    await db.insert(user).values({
      id: userId,
      name: alumnus.name,
      email,
    });

    await db.insert(alumniProfile).values({
      userId,
      employmentStatus: alumnus.employmentStatus,
      currentOrgName: alumnus.currentOrgName ?? null,
      jobTitle: alumnus.jobTitle ?? null,
      positionLevel: alumnus.positionLevel ?? null,
      gigWorkType: alumnus.gigWorkType ?? null,
      gigWorkTypeOther: alumnus.gigWorkTypeOther ?? null,
      gigWorkDescription: alumnus.gigWorkDescription ?? null,
      gigWorkLocation: alumnus.gigWorkLocation ?? null,
      contributedToEducation: alumnus.contributedToEducation,
      impactStory: alumnus.impactStory,
      nps: alumnus.nps,
      consentStatus: alumnus.consentStatus,
    });

    if (alumnus.educationContributions?.length) {
      await db.insert(alumniEducationContribution).values(
        alumnus.educationContributions.map((c) => ({
          profileId: userId,
          audienceCategory: c.audienceCategory,
          otherLabel: c.otherLabel ?? null,
          peopleReached: c.peopleReached,
        })),
      );
    }

    if (alumnus.skills.length) {
      await db.insert(alumniSkill).values(
        alumnus.skills.map((skill) => ({
          profileId: userId,
          skill,
        })),
      );
    }
  }

  console.log(`Seeded ${SEED_ALUMNI.length} alumni (2 with "do_not_consent").`);
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
