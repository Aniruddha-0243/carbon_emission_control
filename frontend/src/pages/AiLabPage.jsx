import { useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";

const sampleTransactions = `[
  {"description":"Shell Fuel Station", "amount": 62.50},
  {"description":"Delta Airlines", "amount": 380.00},
  {"description":"Amazon Order", "amount": 95.20}
]`;

export default function AiLabPage() {
  const { authedRequest } = useAuth();
  const [form, setForm] = useState({
    countryCode: "US",
    latitude: "37.7749",
    longitude: "-122.4194",
    carMilesPerMonth: "450",
    flightsPerYear: "3",
    homeKwhPerMonth: "380",
    meatMealsPerWeek: "6",
    remoteWorkDaysPerWeek: "2",
    transactionsJson: sampleTransactions,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const parsedCount = useMemo(() => {
    try {
      const list = JSON.parse(form.transactionsJson);
      return Array.isArray(list) ? list.length : 0;
    } catch {
      return 0;
    }
  }, [form.transactionsJson]);

  function onChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      let transactions = [];
      try {
        const parsed = JSON.parse(form.transactionsJson || "[]");
        if (!Array.isArray(parsed)) throw new Error("Transactions must be an array.");
        transactions = parsed;
      } catch (parseError) {
        throw new Error(`Invalid transactions JSON: ${parseError.message}`);
      }

      const payload = {
        location: {
          countryCode: form.countryCode.trim().toUpperCase(),
          latitude: Number(form.latitude),
          longitude: Number(form.longitude),
        },
        lifestyle: {
          carMilesPerMonth: Number(form.carMilesPerMonth),
          flightsPerYear: Number(form.flightsPerYear),
          homeKwhPerMonth: Number(form.homeKwhPerMonth),
          meatMealsPerWeek: Number(form.meatMealsPerWeek),
          remoteWorkDaysPerWeek: Number(form.remoteWorkDaysPerWeek),
        },
        transactions,
      };

      const res = await authedRequest("/api/ai/assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setResult(res.output);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="glass-panel rounded-3xl border border-white/70 p-6 shadow-soft">
        <p className="text-xs uppercase tracking-[0.2em] text-accent">Advanced Level</p>
        <h1 className="mt-2 font-display text-3xl text-ink">Fully Automated AI-Based System</h1>
        <p className="mt-2 text-sm text-ink/75">
          Lifestyle prediction, geo-based emission factor detection, and bank transaction analysis in one module.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <form onSubmit={onSubmit} className="glass-panel rounded-2xl border border-white/70 p-5 shadow-soft">
          <h2 className="font-display text-2xl text-ink">AI Input</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="Country code" name="countryCode" value={form.countryCode} onChange={onChange} />
            <Field label="Latitude" name="latitude" value={form.latitude} onChange={onChange} />
            <Field label="Longitude" name="longitude" value={form.longitude} onChange={onChange} />
            <Field label="Car miles / month" name="carMilesPerMonth" value={form.carMilesPerMonth} onChange={onChange} />
            <Field label="Flights / year" name="flightsPerYear" value={form.flightsPerYear} onChange={onChange} />
            <Field label="Home kWh / month" name="homeKwhPerMonth" value={form.homeKwhPerMonth} onChange={onChange} />
            <Field label="Meat meals / week" name="meatMealsPerWeek" value={form.meatMealsPerWeek} onChange={onChange} />
            <Field
              label="Remote work days / week"
              name="remoteWorkDaysPerWeek"
              value={form.remoteWorkDaysPerWeek}
              onChange={onChange}
            />
          </div>

          <label className="mt-4 block">
            <span className="mb-1.5 block text-sm font-medium text-ink/90">Bank transactions JSON ({parsedCount})</span>
            <textarea
              name="transactionsJson"
              value={form.transactionsJson}
              onChange={onChange}
              rows={8}
              className="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-xs outline-none ring-accent/30 focus:ring-4"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Running model..." : "Run AI Assessment"}
          </button>
          {error ? <p className="mt-3 rounded-lg bg-red-50 p-2.5 text-sm text-red-700">{error}</p> : null}
        </form>

        <div className="glass-panel rounded-2xl border border-white/70 p-5 shadow-soft">
          <h2 className="font-display text-2xl text-ink">AI Output</h2>
          {!result ? <p className="mt-3 text-sm text-ink/70">Run the assessment to view predictions.</p> : null}
          {result ? (
            <div className="mt-4 space-y-4 text-sm">
              <Metric label="Region factor" value={`${result.locationFactor.region} (${result.locationFactor.factorKgPerKwh} kg/kWh)`} />
              <Metric label="Lifestyle segment" value={`${result.lifestyle.segment} (score ${result.lifestyle.ecoScore})`} />
              <Metric label="Transaction kg CO2e" value={`${result.transactionAnalysis.summary.totalKgCo2e}`} />
              <Metric
                label="Portfolio signal"
                value={`${result.portfolioSignal.profile} (${result.portfolioSignal.weightedImpactKg} kg)`}
              />
              <div className="rounded-xl border border-ink/15 bg-white/70 p-3">
                <p className="text-xs uppercase tracking-[0.12em] text-ink/60">Recommendations</p>
                <ul className="mt-2 list-disc pl-4 text-sm text-ink/80">
                  {(result.lifestyle.recommendations || []).map((text) => (
                    <li key={text}>{text}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Field({ label, name, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink/90">{label}</span>
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm outline-none ring-accent/30 focus:ring-4"
      />
    </label>
  );
}

function Metric({ label, value }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-ink/10 bg-white/70 p-3">
      <span className="text-ink/75">{label}</span>
      <span className="font-semibold text-ink">{value}</span>
    </div>
  );
}
