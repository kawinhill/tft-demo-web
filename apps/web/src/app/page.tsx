"use client";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, Sparkles, Users } from "lucide-react";
import Link from "next/link";

import { ColorBlockHero } from "@/components/color-block-hero";
import { trpc } from "@/utils/trpc";

const STEPS = [
  {
    icon: ClipboardList,
    title: "Update your profile",
    description: "Answer a short survey about your career and education-impact this year.",
    action: { href: "/profile", label: "My Profile" },
  },
  {
    icon: Users,
    title: "Browse the network",
    description: "See what fellow alumni are doing, filtered and sorted your way.",
    action: { href: "/community", label: "Community" },
  },
  {
    icon: Sparkles,
    title: "Share your impact",
    description: "Consent to sharing, and your milestones show up for the whole network.",
    action: undefined,
  },
] as const;

export default function Home() {
  const healthCheck = useQuery(trpc.healthCheck.queryOptions());

  return (
    <div>
      <ColorBlockHero
        tone="gold"
        eyebrow="Fellowship Alumni Portal"
        title="Share your progress. See what the network is up to."
        titleClassName="text-[#5c0099] dark:text-white"
        description="Update your profile after the Fellowship, and browse what other alumni have been building, teaching, and leading."
        action={
          <>
            <Link
              href="/profile"
              className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/30 transition-all hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg"
            >
              My Profile
            </Link>
            <Link
              href="/community"
              className="inline-flex h-11 items-center rounded-full border border-[#5c0099]/30 bg-transparent px-5 text-sm font-semibold text-[#5c0099] transition-all hover:-translate-y-0.5 hover:bg-[#5c0099]/10 dark:border-white/30 dark:text-white dark:hover:bg-white/10"
            >
              Browse Community
            </Link>
          </>
        }
      />

      <div className="bg-accent px-6 py-14 text-accent-foreground sm:px-10">
        <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.title} className="space-y-3">
              <div className="flex size-11 items-center justify-center rounded-full bg-white/15">
                <step.icon className="size-5" />
              </div>
              <h2 className="text-lg font-bold">{step.title}</h2>
              <p className="text-sm opacity-85">{step.description}</p>
              {step.action && (
                <Link
                  href={step.action.href}
                  className="inline-flex h-9 items-center rounded-full border border-white/30 px-4 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:bg-white/10"
                >
                  {step.action.label}
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto flex max-w-5xl items-center gap-2 px-6 py-4 text-xs text-muted-foreground">
        <div
          className={`h-1.5 w-1.5 rounded-full ${healthCheck.data ? "bg-green-500" : "bg-red-500"}`}
        />
        <span>
          API:{" "}
          {healthCheck.isLoading ? "Checking..." : healthCheck.data ? "Connected" : "Disconnected"}
        </span>
      </div>
    </div>
  );
}
