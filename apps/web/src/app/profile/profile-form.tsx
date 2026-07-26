"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import type { AnyFieldApi } from "@tanstack/react-form";
import { useForm } from "@tanstack/react-form";
import {
  CONSENT_STATUS_OPTIONS,
  EMPLOYMENT_STATUS_OPTIONS,
  getEmploymentBranch,
} from "@tft-demo-web/api/constants/profile-options";
import { Button } from "@tft-demo-web/ui/components/button";
import { Label } from "@tft-demo-web/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@tft-demo-web/ui/components/radio-group";
import { Textarea } from "@tft-demo-web/ui/components/textarea";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import z from "zod";

import { trpc } from "@/utils/trpc";

import { EducationContributionFields } from "./education-contribution-fields";
import { EmploymentEmployedFields, EmploymentGigFields } from "./employment-fields";
import { buildDefaultFormValues, type ProfileFormValues } from "./form-values";
import { NpsSelector } from "./nps-selector";
import { SkillsFields } from "./skills-fields";
import { buildUpsertPayload } from "./to-payload";

function FieldError({ field }: { field: AnyFieldApi }) {
  return (
    <>
      {field.state.meta.errors.map((error) => (
        <p key={error?.message} className="text-sm text-red-500">
          {error?.message}
        </p>
      ))}
    </>
  );
}

export default function ProfileForm() {
  const router = useRouter();
  const { data: existingProfile, isLoading } = useQuery(trpc.profile.getMyProfile.queryOptions());

  const upsertMutation = useMutation(
    trpc.profile.upsertMyProfile.mutationOptions({
      onSuccess: () => {
        toast.success("Profile saved");
        router.push("/dashboard");
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
  );

  const form = useForm({
    defaultValues: buildDefaultFormValues(),
    onSubmit: async ({ value }) => {
      try {
        const payload = buildUpsertPayload(value as ProfileFormValues);
        await upsertMutation.mutateAsync(payload);
      } catch (error) {
        if (error instanceof z.ZodError) {
          toast.error(error.issues[0]?.message ?? "Please check the form for errors");
        } else {
          throw error;
        }
      }
    },
  });

  // Prefill the form once the existing profile has loaded, mapping the
  // normalized DB rows (skills / educationContributions) back into the
  // form's keyed-map shape.
  useEffect(() => {
    if (!existingProfile) return;
    form.setFieldValue("employmentStatus", existingProfile.employmentStatus);
    form.setFieldValue("currentOrgName", existingProfile.currentOrgName ?? "");
    form.setFieldValue("jobTitle", existingProfile.jobTitle ?? "");
    form.setFieldValue("positionLevel", existingProfile.positionLevel ?? "");
    form.setFieldValue("gigWorkType", existingProfile.gigWorkType ?? "");
    form.setFieldValue("gigWorkTypeOther", existingProfile.gigWorkTypeOther ?? "");
    form.setFieldValue("gigWorkDescription", existingProfile.gigWorkDescription ?? "");
    form.setFieldValue("gigWorkLocation", existingProfile.gigWorkLocation ?? "");
    form.setFieldValue("contributedToEducation", existingProfile.contributedToEducation);
    form.setFieldValue("impactStory", existingProfile.impactStory);
    form.setFieldValue("nps", existingProfile.nps);
    form.setFieldValue("consentStatus", existingProfile.consentStatus);

    for (const c of existingProfile.educationContributions ?? []) {
      form.setFieldValue(`educationByCategory.${c.audienceCategory}.selected`, true);
      form.setFieldValue(`educationByCategory.${c.audienceCategory}.peopleReached`, c.peopleReached);
      form.setFieldValue(`educationByCategory.${c.audienceCategory}.otherLabel`, c.otherLabel ?? "");
    }
    for (const s of existingProfile.skills ?? []) {
      form.setFieldValue(`skillsByOption.${s.skill}.selected`, true);
      form.setFieldValue(`skillsByOption.${s.skill}.otherLabel`, s.otherLabel ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingProfile]);

  if (isLoading) {
    return <p className="text-muted-foreground">Loading your profile…</p>;
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-8"
    >
      {/* Q1 */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">1. Current employment status</h2>
        <form.Field name="employmentStatus">
          {(field) => (
            <div className="space-y-2">
              <RadioGroup
                value={field.state.value}
                onValueChange={(v) => field.handleChange(v as ProfileFormValues["employmentStatus"])}
              >
                {EMPLOYMENT_STATUS_OPTIONS.map((option) => (
                  <div key={option.value} className="flex items-center gap-2">
                    <RadioGroupItem value={option.value} id={`employment-${option.value}`} />
                    <Label htmlFor={`employment-${option.value}`}>{option.label}</Label>
                  </div>
                ))}
              </RadioGroup>
              <FieldError field={field} />
            </div>
          )}
        </form.Field>

        {/* Conditional branch: which sub-question set (1a-1c, 1d-1f, or
            none) is driven entirely by getEmploymentBranch, a single pure
            function, not scattered ad-hoc conditionals. */}
        <form.Subscribe selector={(s) => s.values.employmentStatus}>
          {(employmentStatus) => {
            const branch = getEmploymentBranch(employmentStatus || undefined);
            if (branch === "employed") return <EmploymentEmployedFields form={form} />;
            if (branch === "gig") return <EmploymentGigFields form={form} />;
            return null;
          }}
        </form.Subscribe>
      </section>

      {/* Q2 */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">
          2. Have you contributed to Thai education this year?
        </h2>
        <form.Field name="contributedToEducation">
          {(field) => (
            <RadioGroup
              value={field.state.value === undefined ? "" : field.state.value ? "yes" : "no"}
              onValueChange={(v) => field.handleChange(v === "yes")}
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="yes" id="contributed-yes" />
                <Label htmlFor="contributed-yes">Yes</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="no" id="contributed-no" />
                <Label htmlFor="contributed-no">No</Label>
              </div>
            </RadioGroup>
          )}
        </form.Field>

        <form.Subscribe selector={(s) => s.values.contributedToEducation}>
          {(contributed) =>
            contributed ? (
              <div className="space-y-2">
                <h3 className="text-sm font-medium">
                  2a. Which groups were positively impacted?
                </h3>
                <EducationContributionFields form={form} />
              </div>
            ) : null
          }
        </form.Subscribe>
      </section>

      {/* Q3 */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">3. Impact story</h2>
        <form.Field name="impactStory">
          {(field) => (
            <div className="space-y-2">
              <Textarea
                id={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                rows={4}
              />
              <FieldError field={field} />
            </div>
          )}
        </form.Field>
      </section>

      {/* Q4 */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">4. Skills you're willing to share</h2>
        <SkillsFields form={form} />
      </section>

      {/* Q5 */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">
          5. How likely are you to recommend the Fellowship program? (1-10)
        </h2>
        <form.Field name="nps">
          {(field) => (
            <NpsSelector value={field.state.value} onChange={(score) => field.handleChange(score)} />
          )}
        </form.Field>
      </section>

      {/* Q6 */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">6. Data sharing consent</h2>
        <p className="text-sm text-muted-foreground">
          Selecting &ldquo;I do not consent&rdquo; keeps your profile out of the Community View.
        </p>
        <form.Field name="consentStatus">
          {(field) => (
            <div className="space-y-2">
              <RadioGroup
                value={field.state.value}
                onValueChange={(v) => field.handleChange(v as ProfileFormValues["consentStatus"])}
              >
                {CONSENT_STATUS_OPTIONS.map((option) => (
                  <div key={option.value} className="flex items-center gap-2">
                    <RadioGroupItem value={option.value} id={`consent-${option.value}`} />
                    <Label htmlFor={`consent-${option.value}`}>{option.label}</Label>
                  </div>
                ))}
              </RadioGroup>
              <FieldError field={field} />
            </div>
          )}
        </form.Field>
      </section>

      <form.Subscribe
        selector={(state) => ({ canSubmit: state.canSubmit, isSubmitting: state.isSubmitting })}
      >
        {({ canSubmit, isSubmitting }) => (
          <Button type="submit" disabled={!canSubmit || isSubmitting || upsertMutation.isPending}>
            {isSubmitting || upsertMutation.isPending ? "Saving…" : "Save profile"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
