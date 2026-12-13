import { FILTERS } from "@/config/filters";

export default function FilterBar({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {FILTERS.map((f) => (
        <button
          key={f.id}
          disabled={disabled}
          onClick={() => onChange(f.id)}
          className={`chip ${value === f.id ? "chip-active" : ""}`}
        >
          {f.name}
        </button>
      ))}
    </div>
  );
}
