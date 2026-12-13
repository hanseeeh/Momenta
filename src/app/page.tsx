import { LAYOUTS } from "@/config/layouts";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 p-8">
      <h1 className="text-5xl font-bold tracking-tight">Momenta Booth</h1>
      <div className="flex gap-4">
        {LAYOUTS.map((l) => (
          <div
            key={l.id}
            className="rounded-xl border border-white/15 px-6 py-4 text-center"
          >
            <div className="font-semibold">{l.name}</div>
            <div className="text-sm opacity-60">
              {l.width}×{l.height}
            </div>
          </div>
        ))}
      </div>
      <p className="text-sm opacity-50">Scaffold siap. Alur capture menyusul.</p>
    </main>
  );
}
