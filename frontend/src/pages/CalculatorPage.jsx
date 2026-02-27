import { useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";

const initialValues = {
  electricityKwh: "",
  gasTherms: "",
  carMiles: "",
  flightMiles: "",
};

function prettyKg(value) {
  return `${Number(value).toFixed(1)} kg CO2e`;
}

function prettyTon(value) {
  return `${(Number(value) / 1000).toFixed(2)} t CO2e`;
}

export default function CalculatorPage() {
  const [formValues, setFormValues] = useState(initialValues);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, authedRequest } = useAuth();

  const hasValues = useMemo(
    () => Object.values(formValues).some((value) => value !== ""),
    [formValues]
  );

  function onChange(event) {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSaveMessage("");

    const payload = {
      electricityKwh: formValues.electricityKwh === "" ? 0 : Number(formValues.electricityKwh),
      gasTherms: formValues.gasTherms === "" ? 0 : Number(formValues.gasTherms),
      carMiles: formValues.carMiles === "" ? 0 : Number(formValues.carMiles),
      flightMiles: formValues.flightMiles === "" ? 0 : Number(formValues.flightMiles),
    };

    try {
      const response = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.error || "Unable to calculate footprint.");
      }
      setResult(data.data);

      if (isAuthenticated) {
        await authedRequest("/api/records", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        setSaveMessage("Saved to your dashboard history.");
      } else {
        setSaveMessage("Login to save this result to your dashboard.");
      }
    } catch (apiError) {
      setResult(null);
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  }

  function onReset() {
    setFormValues(initialValues);
    setResult(null);
    setError("");
    setSaveMessage("");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <form onSubmit={onSubmit} className="glass-panel rounded-3xl border border-white/70 p-6 shadow-soft">
        <h1 className="font-display text-3xl text-ink">Footprint Calculator</h1>
        <p className="mt-2 text-sm text-ink/70">Enter monthly activity to generate your report.</p>

        <div className="mt-6 space-y-4">
          <InputField label="Electricity (kWh)" name="electricityKwh" value={formValues.electricityKwh} onChange={onChange} />
          <InputField label="Natural gas (therms)" name="gasTherms" value={formValues.gasTherms} onChange={onChange} />
          <InputField label="Car travel (miles)" name="carMiles" value={formValues.carMiles} onChange={onChange} />
          <InputField label="Flights (miles)" name="flightMiles" value={formValues.flightMiles} onChange={onChange} />
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="submit" disabled={loading} className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white">
            {loading ? "Calculating..." : "Calculate"}
          </button>
          <button type="button" onClick={onReset} className="rounded-xl border border-ink/20 px-4 py-2.5 text-sm font-semibold text-ink">
            Reset
          </button>
        </div>
      </form>

      <section className="glass-panel rounded-3xl border border-white/70 p-6 shadow-soft">
        <h2 className="font-display text-2xl text-ink">Report</h2>
        {error ? <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        {saveMessage ? <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{saveMessage}</p> : null}
        {!result && !error ? (
          <p className="mt-4 text-sm text-ink/70">
            {hasValues ? "Click Calculate to get your report." : "Fill in fields to begin."}
          </p>
        ) : null}
        {result ? (
          <div className="mt-4 space-y-3">
            <Row label="Electricity" value={prettyKg(result.monthly.electricity)} />
            <Row label="Natural gas" value={prettyKg(result.monthly.naturalGas)} />
            <Row label="Car travel" value={prettyKg(result.monthly.carTravel)} />
            <Row label="Flights" value={prettyKg(result.monthly.flights)} />
            <Row label="Monthly total" value={`${prettyKg(result.monthlyTotal)} (${prettyTon(result.monthlyTotal)})`} strong />
            <Row label="Annual total" value={`${prettyKg(result.annualTotal)} (${prettyTon(result.annualTotal)})`} strong />
          </div>
        ) : null}
      </section>
    </div>
  );
}

function InputField({ label, name, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink/90">{label}</span>
      <input
        type="number"
        min="0"
        step="any"
        name={name}
        value={value}
        onChange={onChange}
        placeholder="0"
        className="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm outline-none ring-accent/30 focus:ring-4"
      />
    </label>
  );
}

function Row({ label, value, strong = false }) {
  return (
    <div className="flex items-center justify-between border-b border-ink/10 pb-2 last:border-0">
      <span className={strong ? "font-semibold text-ink" : "text-ink/80"}>{label}</span>
      <span className={strong ? "font-semibold text-ink" : "text-ink"}>{value}</span>
    </div>
  );
}
