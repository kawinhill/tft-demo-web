"use client";

const SCORES = Array.from({ length: 10 }, (_, i) => i + 1);

const NPS_COLORS: Record<number, string> = {
  1: "#FF0000",
  2: "#FF3300",
  3: "#FF6600",
  4: "#FF9900",
  5: "#FFCC00",
  6: "#FFFF00",
  7: "#CCFF00",
  8: "#99FF00",
  9: "#66FF00",
  10: "#33FF00",
};

// The brighter swatches (gold/yellow/light-green) fail contrast with white
// text, so the label color is computed per-swatch via perceived brightness
// (YIQ) rather than assumed.
function textColorFor(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 125 ? "#1a1a1a" : "#ffffff";
}

export function NpsSelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (score: number) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Net Promoter Score"
      className="grid grid-cols-5 gap-2 sm:grid-cols-10"
    >
      {SCORES.map((score) => {
        const selected = score === value;
        const bg = NPS_COLORS[score];
        return (
          <button
            key={score}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`Score ${score}`}
            onClick={() => onChange(score)}
            style={selected ? { backgroundColor: bg, color: textColorFor(bg!) } : undefined}
            className={
              selected
                ? "flex size-10 scale-105 items-center justify-center rounded-xl text-sm font-bold shadow-sm transition-all"
                : "flex size-10 items-center justify-center rounded-xl border border-input bg-transparent text-sm font-semibold text-foreground transition-all hover:bg-muted"
            }
          >
            {score}
          </button>
        );
      })}
    </div>
  );
}
