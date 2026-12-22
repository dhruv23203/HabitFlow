type HeatmapProps = {
  /** Oldest first, ending today. */
  days: { label: string; count: number }[];
};

const LEVELS = [
  "bg-zinc-100 dark:bg-zinc-800",
  "bg-emerald-200 dark:bg-emerald-900",
  "bg-emerald-300 dark:bg-emerald-700",
  "bg-emerald-400 dark:bg-emerald-600",
  "bg-emerald-500 dark:bg-emerald-400",
];

export function Heatmap({ days }: HeatmapProps) {
  const max = Math.max(...days.map((day) => day.count), 1);

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto pb-2">
        <ul className="grid w-max grid-flow-col grid-rows-7 gap-1">
          {days.map((day) => {
            const text = `${day.label}: ${day.count} completed`;
            return (
              <li
                key={day.label}
                title={text}
                className={`h-3.5 w-3.5 rounded-sm ${LEVELS[Math.ceil((day.count / max) * 4)]}`}
              >
                <span className="sr-only">{text}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400" aria-hidden="true">
        <span>Less</span>
        {LEVELS.map((level) => (
          <div key={level} className={`h-3 w-3 rounded-sm ${level}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
