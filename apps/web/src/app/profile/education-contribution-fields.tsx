"use client";

import { EDUCATION_AUDIENCE_OPTIONS } from "@tft-demo-web/api/constants/profile-options";
import { Checkbox } from "@tft-demo-web/ui/components/checkbox";
import { Input } from "@tft-demo-web/ui/components/input";
import { Label } from "@tft-demo-web/ui/components/label";

import type { ProfileFormApi } from "./form-values";

// 2a: multi-select checkboxes where each selected option reveals its own
// "people reached" numeric field. Each row is `educationByCategory.<value>`,
// a stable object path holding both `selected` and `peopleReached` together.
export function EducationContributionFields({ form }: { form: ProfileFormApi }) {
  return (
    <div className="space-y-3">
      {EDUCATION_AUDIENCE_OPTIONS.map((option) => (
        <div key={option.value} className="flex flex-col gap-2 border-b pb-3 last:border-b-0">
          <form.Field name={`educationByCategory.${option.value}.selected`}>
            {(field: any) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  id={`edu-${option.value}`}
                  checked={field.state.value}
                  onCheckedChange={(checked: boolean) => field.handleChange(!!checked)}
                />
                <Label htmlFor={`edu-${option.value}`}>{option.label}</Label>
              </div>
            )}
          </form.Field>

          <form.Subscribe
            selector={(s: any) => s.values.educationByCategory[option.value].selected}
          >
            {(selected: boolean) =>
              selected ? (
                <div className="ml-6 flex items-center gap-2">
                  {option.value === "other" && (
                    <form.Field name={`educationByCategory.${option.value}.otherLabel`}>
                      {(field: any) => (
                        <Input
                          placeholder="Specify group"
                          value={field.state.value}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            field.handleChange(e.target.value)
                          }
                          className="max-w-48"
                        />
                      )}
                    </form.Field>
                  )}
                  <form.Field name={`educationByCategory.${option.value}.peopleReached`}>
                    {(field: any) => (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">reached</span>
                        <Input
                          type="number"
                          min={0}
                          value={field.state.value}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            field.handleChange(Number(e.target.value))
                          }
                          className="w-24"
                        />
                        <span className="text-sm text-muted-foreground">people</span>
                      </div>
                    )}
                  </form.Field>
                </div>
              ) : null
            }
          </form.Subscribe>
        </div>
      ))}
    </div>
  );
}
