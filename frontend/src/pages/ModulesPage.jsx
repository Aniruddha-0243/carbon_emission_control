import { modules } from "../data/siteContent";

export default function ModulesPage() {
  return (
    <section>
      <p className="text-xs uppercase tracking-[0.2em] text-accent">Platform Modules</p>
      <h1 className="mt-2 font-display text-4xl text-ink">Operational Modules</h1>
      <p className="mt-3 max-w-3xl text-sm text-ink/75">
        Each module is designed as an independent unit so you can scale from personal tracking to structured
        organizational reporting.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {modules.map((module, idx) => (
          <article key={module.title} className="glass-panel rounded-2xl border border-white/70 p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-ink/10 px-2.5 py-1 text-xs font-semibold text-ink">
                Module {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="text-2xl">{module.sign}</span>
            </div>
            <h3 className="mt-3 text-lg font-semibold text-ink">{module.title}</h3>
            <p className="mt-1 text-sm text-ink/75">{module.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
