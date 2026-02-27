import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "../assets/eco-illustration.svg";
import { modules, stats } from "../data/siteContent";

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="grid items-center gap-8 lg:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-accent">Climate Management Platform</p>
          <h1 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">
            Build a practical path to lower carbon impact
          </h1>
          <p className="mt-4 max-w-xl text-sm text-ink/75 sm:text-base">
            Use structured modules, team dashboards, and a detailed calculator to plan measurable emission
            reductions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/calculator" className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white">
              Open Calculator <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/modules" className="rounded-xl border border-ink/20 px-4 py-2.5 text-sm font-semibold text-ink">
              Explore Modules
            </Link>
          </div>
          <div className="mt-6 grid gap-2 text-sm text-ink/80">
            <p className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-accent" /> Scenario-based planning</p>
            <p className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-accent" /> Secure login and dashboard access</p>
            <p className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 text-accent" /> Multi-page modular experience</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-soft">
          <img src={heroImage} alt="Sustainable city illustration" className="h-full w-full object-cover" />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {stats.map((item) => (
          <article key={item.label} className="glass-panel rounded-2xl border border-white/70 p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-ink/60">{item.label}</p>
            <p className="mt-1 text-3xl font-semibold text-ink">{item.value}</p>
          </article>
        ))}
      </section>

      <section>
        <h2 className="font-display text-3xl text-ink">Featured Modules</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {modules.map((module) => (
            <article key={module.title} className="glass-panel rounded-2xl border border-white/70 p-5">
              <p className="text-2xl">{module.sign}</p>
              <h3 className="mt-2 font-semibold text-ink">{module.title}</h3>
              <p className="mt-1 text-sm text-ink/70">{module.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
