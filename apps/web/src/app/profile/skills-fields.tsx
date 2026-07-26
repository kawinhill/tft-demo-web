"use client";

import { SKILL_OPTIONS } from "@tft-demo-web/api/constants/profile-options";
import { Checkbox } from "@tft-demo-web/ui/components/checkbox";
import { Input } from "@tft-demo-web/ui/components/input";
import { Label } from "@tft-demo-web/ui/components/label";

import type { ProfileFormApi } from "./form-values";

// Q4: multi-select checkboxes, same fixed-shape-object pattern as Q2a.
export function SkillsFields({ form }: { form: ProfileFormApi }) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {SKILL_OPTIONS.map((option) => (
        <div key={option.value} className="flex flex-col gap-2">
          <form.Field name={`skillsByOption.${option.value}.selected`}>
            {(field: any) => (
              <div className="flex items-center gap-2">
                <Checkbox
                  id={`skill-${option.value}`}
                  checked={field.state.value}
                  onCheckedChange={(checked: boolean) => field.handleChange(!!checked)}
                />
                <Label htmlFor={`skill-${option.value}`}>{option.label}</Label>
              </div>
            )}
          </form.Field>

          {option.value === "other" && (
            <form.Subscribe selector={(s: any) => s.values.skillsByOption.other.selected}>
              {(selected: boolean) =>
                selected ? (
                  <form.Field name="skillsByOption.other.otherLabel">
                    {(field: any) => (
                      <Input
                        placeholder="Specify skill"
                        value={field.state.value}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          field.handleChange(e.target.value)
                        }
                        className="ml-6 max-w-56"
                      />
                    )}
                  </form.Field>
                ) : null
              }
            </form.Subscribe>
          )}
        </div>
      ))}
    </div>
  );
}
