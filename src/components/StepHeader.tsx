export const STEPS = ["Pilih Frame", "Foto", "Hias & Cetak"] as const;

export default function StepHeader({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-4 text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.45)]">
      {STEPS.map((label, i) => {
        const state = i === current ? "active" : i < current ? "done" : "todo";
        return (
          <li key={label} className="flex items-center gap-4">
            {i > 0 && (
              <span className={`h-px w-10 transition-colors ${i <= current ? "bg-white/70" : "bg-white/25"}`} />
            )}
            <span
              className={`relative flex items-baseline gap-2 pb-1.5 transition-opacity ${
                state === "active" ? "opacity-100" : state === "done" ? "opacity-75" : "opacity-55"
              }`}
            >
              <span className="text-xs font-medium tabular-nums tracking-widest">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-sm font-semibold uppercase tracking-[0.2em]">{label}</span>
              {state === "active" && <span className="anim-underline absolute inset-x-0 bottom-0 h-0.5 bg-highlight" />}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
