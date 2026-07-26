import type { ReactNode } from "react";

import { SunburstAccent } from "./sunburst-accent";

const TONE_CLASSES = {
  gold: "bg-secondary text-secondary-foreground",
  purple: "bg-accent text-accent-foreground",
  pink: "bg-primary text-primary-foreground",
  maroon: "bg-[#620041] text-white",
} as const;

/**
 * A bold, full-bleed color block section: the recurring pattern on
 * teachforthailand.org (solid yellow/purple/pink sections rather than
 * white cards with subtle borders). Used at the top of each main page.
 */
export function ColorBlockHero({
  tone,
  eyebrow,
  title,
  titleClassName,
  description,
  action,
}: {
  tone: keyof typeof TONE_CLASSES;
  eyebrow?: string;
  title: string;
  titleClassName?: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className={`relative overflow-hidden px-6 py-10 sm:px-10 sm:py-14 ${TONE_CLASSES[tone]}`}>
      <SunburstAccent className="pointer-events-none absolute -right-8 -bottom-12 h-44 w-44 opacity-15 sm:h-64 sm:w-64" />
      <div className="relative max-w-2xl">
        {eyebrow && (
          <p className="mb-2 text-xs font-bold tracking-widest uppercase opacity-75">{eyebrow}</p>
        )}
        <h1 className={`text-3xl font-extrabold tracking-tight sm:text-4xl ${titleClassName ?? ""}`}>
          {title}
        </h1>
        {description && <p className="mt-3 text-base opacity-90 sm:text-lg">{description}</p>}
        {action && <div className="mt-6 flex flex-wrap gap-3">{action}</div>}
      </div>
    </div>
  );
}
