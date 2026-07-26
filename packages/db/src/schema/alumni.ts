import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

// Q1: single-choice, drives conditional branching (1a-1c vs 1d-1f vs skip)
export const employmentStatusEnum = pgEnum("employment_status", [
  "full_time",
  "part_time_contract_freelance",
  "business_owner_founder",
  "unemployed_looking_gap_year",
  "studying",
]);

// 1c: dropdown, only relevant for full_time / business_owner_founder
export const positionLevelEnum = pgEnum("position_level", [
  "entry_level",
  "senior_level",
  "manager_level",
  "director_level",
  "c_level_executive",
  "founder_co_founder",
  "independent_consultant_specialist",
]);

// 1d: dropdown, only relevant for part_time_contract_freelance
export const gigWorkTypeEnum = pgEnum("gig_work_type", [
  "tutoring",
  "translation",
  "consulting",
  "coaching_mentoring",
  "creative_freelance",
  "other",
]);

// 2a: multi-select checkbox categories, each with its own "people reached" count
export const educationAudienceEnum = pgEnum("education_audience", [
  "students_direct",
  "teachers_or_school_admins",
  "other_education_personnel",
  "families_or_households",
  "other",
]);

// Q4: multi-select checkbox skills
export const skillEnum = pgEnum("skill", [
  "trainer_speaker",
  "mc",
  "inspirational_speaker",
  "facilitator",
  "teacher_mentor",
  "policy_advisor",
  "fundraising",
  "project_management",
  "translator_interpreter",
  "content_creator",
  "other",
]);

// Q6: drives Community View visibility. Enforced server-side in the community router.
export const consentStatusEnum = pgEnum("consent_status", ["consent", "do_not_consent"]);

export const alumniProfile = pgTable(
  "alumni_profile",
  {
    // 1:1 with user; userId is the PK, no surrogate id needed.
    userId: text("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),

    // Q1
    employmentStatus: employmentStatusEnum("employment_status").notNull(),
    // 1a-1c: populated only when employmentStatus is full_time or business_owner_founder
    currentOrgName: text("current_org_name"),
    jobTitle: text("job_title"),
    positionLevel: positionLevelEnum("position_level"),
    // 1d-1f: populated only when employmentStatus is part_time_contract_freelance
    gigWorkType: gigWorkTypeEnum("gig_work_type"),
    gigWorkTypeOther: text("gig_work_type_other"),
    gigWorkDescription: text("gig_work_description"),
    gigWorkLocation: text("gig_work_location"),

    // Q2: 2a detail rows live in alumniEducationContribution
    contributedToEducation: boolean("contributed_to_education").notNull(),

    // Q3
    impactStory: text("impact_story").notNull(),

    // Q5
    nps: integer("nps").notNull(),

    // Q6
    consentStatus: consentStatusEnum("consent_status").notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    check("alumni_profile_nps_range", sql`${table.nps} >= 1 AND ${table.nps} <= 10`),
    index("alumni_profile_consent_idx").on(table.consentStatus),
    index("alumni_profile_employment_status_idx").on(table.employmentStatus),
  ],
);

export const alumniEducationContribution = pgTable(
  "alumni_education_contribution",
  {
    profileId: text("profile_id")
      .notNull()
      .references(() => alumniProfile.userId, { onDelete: "cascade" }),
    audienceCategory: educationAudienceEnum("audience_category").notNull(),
    otherLabel: text("other_label"), // only meaningful when audienceCategory = 'other'
    peopleReached: integer("people_reached").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.profileId, table.audienceCategory] }),
    check("alumni_education_people_reached_nonneg", sql`${table.peopleReached} >= 0`),
  ],
);

export const alumniSkill = pgTable(
  "alumni_skill",
  {
    profileId: text("profile_id")
      .notNull()
      .references(() => alumniProfile.userId, { onDelete: "cascade" }),
    skill: skillEnum("skill").notNull(),
    otherLabel: text("other_label"), // only meaningful when skill = 'other'
  },
  (table) => [primaryKey({ columns: [table.profileId, table.skill] })],
);

export const alumniProfileRelations = relations(alumniProfile, ({ one, many }) => ({
  user: one(user, {
    fields: [alumniProfile.userId],
    references: [user.id],
  }),
  skills: many(alumniSkill),
  educationContributions: many(alumniEducationContribution),
}));

export const alumniSkillRelations = relations(alumniSkill, ({ one }) => ({
  profile: one(alumniProfile, {
    fields: [alumniSkill.profileId],
    references: [alumniProfile.userId],
  }),
}));

export const alumniEducationContributionRelations = relations(
  alumniEducationContribution,
  ({ one }) => ({
    profile: one(alumniProfile, {
      fields: [alumniEducationContribution.profileId],
      references: [alumniProfile.userId],
    }),
  }),
);
