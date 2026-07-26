"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { trpc } from "@/utils/trpc";

import { AlumniCard } from "./alumni-card";
import { CommunityFilters, type CommunityFiltersState } from "./community-filters";

export function CommunityView() {
  const [filters, setFilters] = useState<CommunityFiltersState>({
    employmentStatus: undefined,
    sortBy: "recent",
  });

  const { data, isLoading } = useQuery(
    trpc.community.list.queryOptions({
      employmentStatus: filters.employmentStatus as never,
      sortBy: filters.sortBy,
    }),
  );

  return (
    <div className="space-y-6">
      <CommunityFilters value={filters} onChange={setFilters} />

      {isLoading && <p className="text-muted-foreground">Loading alumni…</p>}

      {!isLoading && data?.length === 0 && (
        <p className="text-muted-foreground">No alumni match these filters.</p>
      )}

      {/* Multi-column (not grid) so each card's height is independent:
          a grid row locks both columns to the tallest card in that row,
          which makes short cards look stretched/empty next to a long one. */}
      <div className="columns-1 gap-4 md:columns-2">
        {data?.map((profile) => <AlumniCard key={profile.userId} profile={profile} />)}
      </div>
    </div>
  );
}
