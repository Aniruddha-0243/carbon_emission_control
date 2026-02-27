import { Activity, Database, FolderKanban, Save, Trash2, UserCheck, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";

function kg(value) {
  return `${Number(value).toFixed(1)} kg`;
}

const editDefaults = {
  id: null,
  electricityKwh: "",
  gasTherms: "",
  carMiles: "",
  flightMiles: "",
};

export default function DashboardPage() {
  const { user, authedRequest } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMsg, setActionMsg] = useState("");
  const [editForm, setEditForm] = useState(editDefaults);
  const [saving, setSaving] = useState(false);

  async function loadRecords() {
    setLoading(true);
    setError("");
    try {
      const res = await authedRequest("/api/records");
      setRecords(res.records || []);
    } catch (recordsError) {
      setError(recordsError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authedRequest]);

  const summary = useMemo(() => {
    if (records.length === 0) {
      return {
        totalReports: 0,
        avgMonthly: 0,
        latestMonthly: 0,
      };
    }
    const totalMonthly = records.reduce((sum, row) => sum + Number(row.monthly_total || 0), 0);
    return {
      totalReports: records.length,
      avgMonthly: totalMonthly / records.length,
      latestMonthly: Number(records[0].monthly_total || 0),
    };
  }, [records]);

  const cards = [
    { title: "Saved reports", value: String(summary.totalReports), icon: FolderKanban, badge: "Stored" },
    { title: "Avg monthly", value: kg(summary.avgMonthly), icon: Activity, badge: "Calculated" },
    { title: "Latest monthly", value: kg(summary.latestMonthly), icon: Database, badge: "Most recent" },
  ];

  function startEdit(row) {
    setEditForm({
      id: row.id,
      electricityKwh: String(Number(row.electricity_kwh).toFixed(1)),
      gasTherms: String(Number(row.gas_therms).toFixed(1)),
      carMiles: String(Number(row.car_miles).toFixed(1)),
      flightMiles: String(Number(row.flight_miles).toFixed(1)),
    });
    setActionMsg("");
  }

  function closeEdit() {
    setEditForm(editDefaults);
  }

  function onEditChange(event) {
    const { name, value } = event.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  }

  async function submitEdit(event) {
    event.preventDefault();
    if (!editForm.id) return;

    setSaving(true);
    setError("");
    try {
      await authedRequest(`/api/records/${editForm.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          electricityKwh: Number(editForm.electricityKwh || 0),
          gasTherms: Number(editForm.gasTherms || 0),
          carMiles: Number(editForm.carMiles || 0),
          flightMiles: Number(editForm.flightMiles || 0),
        }),
      });
      setActionMsg("Record updated.");
      closeEdit();
      await loadRecords();
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecord(id) {
    const confirmDelete = window.confirm("Delete this record?");
    if (!confirmDelete) return;

    setError("");
    try {
      await authedRequest(`/api/records/${id}`, { method: "DELETE" });
      setActionMsg("Record deleted.");
      await loadRecords();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <section className="space-y-6">
      <div className="glass-panel rounded-3xl border border-white/70 p-6 shadow-soft">
        <p className="text-xs uppercase tracking-[0.2em] text-accent">Private Dashboard</p>
        <h1 className="mt-2 font-display text-3xl text-ink">Welcome, {user?.name || "Member"}</h1>
        <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-ink/10 px-3 py-1 text-xs text-ink/80">
          <UserCheck className="h-4 w-4 text-accent" /> {user?.email}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => (
          <article key={card.title} className="glass-panel rounded-2xl border border-white/70 p-5">
            <card.icon className="h-6 w-6 text-accent" />
            <p className="mt-2 text-sm text-ink/75">{card.title}</p>
            <p className="text-2xl font-semibold text-ink">{card.value}</p>
            <p className="mt-2 inline-flex rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
              {card.badge}
            </p>
          </article>
        ))}
      </div>

      <div className="glass-panel rounded-2xl border border-white/70 p-5">
        <h2 className="font-display text-2xl text-ink">Saved Calculator Data</h2>
        {loading ? <p className="mt-3 text-sm text-ink/70">Loading records...</p> : null}
        {error ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        {actionMsg ? <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{actionMsg}</p> : null}
        {!loading && !error && records.length === 0 ? (
          <p className="mt-3 text-sm text-ink/70">No records yet. Run a calculation to save your first entry.</p>
        ) : null}
        {!loading && !error && records.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink/15 text-left text-ink/70">
                  <th className="py-2 pr-4 font-semibold">Date</th>
                  <th className="py-2 pr-4 font-semibold">Electricity</th>
                  <th className="py-2 pr-4 font-semibold">Gas</th>
                  <th className="py-2 pr-4 font-semibold">Car</th>
                  <th className="py-2 pr-4 font-semibold">Flight</th>
                  <th className="py-2 pr-4 font-semibold">Monthly</th>
                  <th className="py-2 pr-4 font-semibold">Annual</th>
                  <th className="py-2 pr-0 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((row) => (
                  <tr key={row.id} className="border-b border-ink/10 text-ink/85">
                    <td className="py-2 pr-4">{new Date(row.created_at).toLocaleString()}</td>
                    <td className="py-2 pr-4">{Number(row.electricity_kwh).toFixed(1)} kWh</td>
                    <td className="py-2 pr-4">{Number(row.gas_therms).toFixed(1)} therms</td>
                    <td className="py-2 pr-4">{Number(row.car_miles).toFixed(1)} mi</td>
                    <td className="py-2 pr-4">{Number(row.flight_miles).toFixed(1)} mi</td>
                    <td className="py-2 pr-4">{kg(row.monthly_total)} CO2e</td>
                    <td className="py-2 pr-4">{kg(row.annual_total)} CO2e</td>
                    <td className="py-2 pr-0">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(row)}
                          className="rounded-lg border border-ink/20 px-2 py-1 text-xs text-ink hover:bg-ink/5"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRecord(row.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {editForm.id ? (
        <div className="glass-panel rounded-2xl border border-white/70 p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-2xl text-ink">Edit Record #{editForm.id}</h3>
            <button type="button" onClick={closeEdit} className="rounded-lg p-1 text-ink/70 hover:bg-ink/10">
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={submitEdit} className="grid gap-3 md:grid-cols-2">
            <Field label="Electricity (kWh)" name="electricityKwh" value={editForm.electricityKwh} onChange={onEditChange} />
            <Field label="Gas (therms)" name="gasTherms" value={editForm.gasTherms} onChange={onEditChange} />
            <Field label="Car (miles)" name="carMiles" value={editForm.carMiles} onChange={onEditChange} />
            <Field label="Flight (miles)" name="flightMiles" value={editForm.flightMiles} onChange={onEditChange} />
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </section>
  );
}

function Field({ label, name, value, onChange }) {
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
        className="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm outline-none ring-accent/30 focus:ring-4"
      />
    </label>
  );
}
