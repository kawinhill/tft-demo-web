"use client";

import type { AnyFieldApi } from "@tanstack/react-form";
import { GIG_WORK_TYPE_OPTIONS, POSITION_LEVEL_OPTIONS } from "@tft-demo-web/api/constants/profile-options";
import { Input } from "@tft-demo-web/ui/components/input";
import { Label } from "@tft-demo-web/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tft-demo-web/ui/components/select";
import { Textarea } from "@tft-demo-web/ui/components/textarea";

import type { ProfileFormApi } from "./form-values";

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

// 1a-1c: shown when employmentStatus is full_time or business_owner_founder
export function EmploymentEmployedFields({ form }: { form: ProfileFormApi }) {
  return (
    <div className="space-y-4">
      <form.Field name="currentOrgName">
        {(field: AnyFieldApi) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Current organization name (1a)</Label>
            <Input
              id={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            <FieldError field={field} />
          </div>
        )}
      </form.Field>

      <form.Field name="jobTitle">
        {(field: AnyFieldApi) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Job title (1b)</Label>
            <Input
              id={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            <FieldError field={field} />
          </div>
        )}
      </form.Field>

      <form.Field name="positionLevel">
        {(field: AnyFieldApi) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Position level (1c)</Label>
            <Select value={field.state.value} onValueChange={(v) => field.handleChange(v)}>
              <SelectTrigger id={field.name} className="w-full">
                <SelectValue placeholder="Select a level">
                  {(value: string | null) =>
                    POSITION_LEVEL_OPTIONS.find((o) => o.value === value)?.label ?? "Select a level"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {POSITION_LEVEL_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError field={field} />
          </div>
        )}
      </form.Field>
    </div>
  );
}

// 1d-1f: shown when employmentStatus is part_time_contract_freelance
export function EmploymentGigFields({ form }: { form: ProfileFormApi }) {
  return (
    <div className="space-y-4">
      <form.Field name="gigWorkType">
        {(field: AnyFieldApi) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Type of work (1d)</Label>
            <Select value={field.state.value} onValueChange={(v) => field.handleChange(v)}>
              <SelectTrigger id={field.name} className="w-full">
                <SelectValue placeholder="Select a type of work">
                  {(value: string | null) =>
                    GIG_WORK_TYPE_OPTIONS.find((o) => o.value === value)?.label ??
                    "Select a type of work"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {GIG_WORK_TYPE_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError field={field} />
          </div>
        )}
      </form.Field>

      <form.Subscribe selector={(s: { values: { gigWorkType: string } }) => s.values.gigWorkType}>
        {(gigWorkType: string) =>
          gigWorkType === "other" ? (
            <form.Field name="gigWorkTypeOther">
              {(field: AnyFieldApi) => (
                <div className="space-y-2">
                  <Label htmlFor={field.name}>Please specify</Label>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                  <FieldError field={field} />
                </div>
              )}
            </form.Field>
          ) : null
        }
      </form.Subscribe>

      <form.Field name="gigWorkDescription">
        {(field: AnyFieldApi) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Describe the nature of this work (1e)</Label>
            <Textarea
              id={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            <FieldError field={field} />
          </div>
        )}
      </form.Field>

      <form.Field name="gigWorkLocation">
        {(field: AnyFieldApi) => (
          <div className="space-y-2">
            <Label htmlFor={field.name}>Province / area of work (1f)</Label>
            <Input
              id={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
            <FieldError field={field} />
          </div>
        )}
      </form.Field>
    </div>
  );
}
