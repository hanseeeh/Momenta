export const STEPS = ["Pilih Frame", "Foto", "Hias & Cetak"] as const;

export default function StepHeader({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-2 text-sm font-semibold">
      {STEPS.map((label, i) => (
        <li key={label} className="flex items-center gap-2">
          {i > 0 && <span className="text-accent/40">→</span>}
          <span
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 transition ${
              i === current
                ? "bg-accent text-white"
                : i < current
                  ? "bg-accent-soft text-accent"
                  : "text-foreground/40"
            }`}
          >
            <span
              className={`grid h-5 w-5 place-items-center rounded-full text-xs ${
                i === current ? "bg-white text-accent" : i < current ? "bg-accent text-white" : "bg-foreground/10"
              }`}
            >
              {i < current ? "✓" : i + 1}
            </span>
            {label}
          </span>
        </li>
      ))}
    </ol>
  );
}
