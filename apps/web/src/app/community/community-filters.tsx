"use client";

import { EMPLOYMENT_STATUS_OPTIONS } from "@tft-demo-web/api/constants/profile-options";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tft-demo-web/ui/components/select";

export type SortOption = "recent" | "nps_desc";

export interface CommunityFiltersState {
  employmentStatus: string | undefined;
  sortBy: SortOption;
}

export function CommunityFilters({
  value,
  onChange,
}: {
  value: CommunityFiltersState;
  onChange: (next: CommunityFiltersState) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <Select
        value={value.employmentStatus ?? "all"}
        onValueChange={(v) =>
          onChange({ ...value, employmentStatus: v === "all" || v === null ? undefined : v })
        }
      >
        <SelectTrigger className="w-56">
          <SelectValue placeholder="Filter by employment status">
            {(value: string | null) =>
              value && value !== "all"
                ? (EMPLOYMENT_STATUS_OPTIONS.find((o) => o.value === value)?.label ?? value)
                : "All employment statuses"
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All employment statuses</SelectItem>
          {EMPLOYMENT_STATUS_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={value.sortBy}
        onValueChange={(v) => onChange({ ...value, sortBy: v as SortOption })}
      >
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Sort by">
            {(value: string | null) =>
              value === "nps_desc" ? "Highest NPS" : "Most recently updated"
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="recent">Most recently updated</SelectItem>
          <SelectItem value="nps_desc">Highest NPS</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
