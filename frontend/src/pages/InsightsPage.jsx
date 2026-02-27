import { insights } from "../data/siteContent";

export default function InsightsPage() {
  return (
    <section>
      <p className="text-xs uppercase tracking-[0.2em] text-accent">Climate Insights</p>
      <h1 className="mt-2 font-display text-4xl text-ink">Reduction Opportunities</h1>
      <p className="mt-3 max-w-3xl text-sm text-ink/75">
        Practical actions with estimated savings. Use these benchmarks with your calculator output.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {insights.map((item) => (
          <article key={item.title} className="glass-panel rounded-2xl border border-white/70 p-5">
            <p className="text-sm font-semibold text-ink">{item.title}</p>
            <p className="mt-3 inline-flex rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
              {item.impact}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-ink/10 bg-white/70 p-5">
        <h2 className="font-display text-2xl text-ink">Implementation Signs</h2>
        <div className="mt-4 grid gap-3 text-sm text-ink/80 sm:grid-cols-2">
          <p>✅ Replace high-usage bulbs with LED systems.</p>
          <p>⚠ Track idle appliance draw every weekend.</p>
          <p>↘ Shift short city drives to walking/cycling.</p>
          <p>✈ Consolidate flights where possible.</p>
        </div>
      </div>
    </section>
  );
}
