"use client";
import { useQuery } from "@tanstack/react-query";
import {
  CONSENT_STATUS_OPTIONS,
  EMPLOYMENT_STATUS_OPTIONS,
  labelFor,
} from "@tft-demo-web/api/constants/profile-options";
import { Badge } from "@tft-demo-web/ui/components/badge";
import { CheckCircle2, ClipboardList, Users } from "lucide-react";
import Link from "next/link";

import type { Session } from "@/lib/auth-client";
import { trpc } from "@/utils/trpc";

export default function Dashboard({ session }: { session: Session }) {
  const { data: profile, isLoading } = useQuery(trpc.profile.getMyProfile.queryOptions());

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      {isLoading ? (
        <div className="h-32 animate-pulse rounded-2xl bg-muted" />
      ) : profile ? (
        <div className="space-y-3 rounded-2xl border p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-5 text-primary" />
            <h2 className="font-semibold">Your profile is up to date</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">
              {labelFor(EMPLOYMENT_STATUS_OPTIONS, profile.employmentStatus)}
            </Badge>
            <Badge variant="outline">NPS {profile.nps}</Badge>
            <Badge variant="outline">
              {labelFor(CONSENT_STATUS_OPTIONS, profile.consentStatus)}
            </Badge>
          </div>
          <Link
            href="/profile"
            className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-md"
          >
            Edit profile
          </Link>
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-dashed p-5">
          <div className="flex items-center gap-2">
            <ClipboardList className="size-5 text-primary" />
            <h2 className="font-semibold">You haven&apos;t completed your profile yet</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Share your career and education-impact updates so fellow alumni and TFT staff can see
            what you&apos;ve been up to.
          </p>
          <Link
            href="/profile"
            className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/30 transition-all hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg"
          >
            Complete your profile
          </Link>
        </div>
      )}

      <Link
        href="/community"
        className="flex items-center justify-between rounded-2xl border p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <Users className="size-4.5" />
          </div>
          <div>
            <h2 className="font-semibold">Browse the Community</h2>
            <p className="text-sm text-muted-foreground">See what fellow alumni are up to</p>
          </div>
        </div>
        <span className="text-sm font-semibold text-primary">View →</span>
      </Link>
    </div>
  );
}
