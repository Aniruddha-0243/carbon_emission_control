import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";

export default function AdminPage() {
  const { authedRequest } = useAuth();
  const [users, setUsers] = useState([]);
  const [records, setRecords] = useState([]);
  const [aiReports, setAiReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([
      authedRequest("/api/admin/users"),
      authedRequest("/api/admin/records"),
      authedRequest("/api/admin/ai-reports"),
    ])
      .then(([usersRes, recordsRes, aiRes]) => {
        setUsers(usersRes.users || []);
        setRecords(recordsRes.records || []);
        setAiReports(aiRes.reports || []);
      })
      .catch((apiError) => setError(apiError.message))
      .finally(() => setLoading(false));
  }, [authedRequest]);

  return (
    <section className="space-y-6">
      <div className="glass-panel rounded-3xl border border-white/70 p-6 shadow-soft">
        <p className="text-xs uppercase tracking-[0.2em] text-accent">Admin</p>
        <h1 className="mt-2 font-display text-3xl text-ink">Platform Admin Panel</h1>
        <p className="mt-2 text-sm text-ink/70">View all registered users and all saved footprint records.</p>
      </div>

      {loading ? <p className="text-sm text-ink/70">Loading admin data...</p> : null}
      {error ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

      {!loading && !error ? (
        <>
          <div className="glass-panel rounded-2xl border border-white/70 p-5">
            <h2 className="font-display text-2xl text-ink">Users</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-ink/15 text-left text-ink/70">
                    <th className="py-2 pr-4">ID</th>
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Role</th>
                    <th className="py-2 pr-0">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-ink/10">
                      <td className="py-2 pr-4">{user.id}</td>
                      <td className="py-2 pr-4">{user.name}</td>
                      <td className="py-2 pr-4">{user.email}</td>
                      <td className="py-2 pr-4">{user.role}</td>
                      <td className="py-2 pr-0">{new Date(user.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-panel rounded-2xl border border-white/70 p-5">
            <h2 className="font-display text-2xl text-ink">All Records</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-ink/15 text-left text-ink/70">
                    <th className="py-2 pr-4">Record ID</th>
                    <th className="py-2 pr-4">User</th>
                    <th className="py-2 pr-4">Monthly</th>
                    <th className="py-2 pr-4">Annual</th>
                    <th className="py-2 pr-0">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((row) => (
                    <tr key={row.id} className="border-b border-ink/10">
                      <td className="py-2 pr-4">{row.id}</td>
                      <td className="py-2 pr-4">
                        {row.user_name} ({row.user_email})
                      </td>
                      <td className="py-2 pr-4">{Number(row.monthly_total).toFixed(1)} kg CO2e</td>
                      <td className="py-2 pr-4">{Number(row.annual_total).toFixed(1)} kg CO2e</td>
                      <td className="py-2 pr-0">{new Date(row.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-panel rounded-2xl border border-white/70 p-5">
            <h2 className="font-display text-2xl text-ink">AI Reports</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-ink/15 text-left text-ink/70">
                    <th className="py-2 pr-4">Report ID</th>
                    <th className="py-2 pr-4">User</th>
                    <th className="py-2 pr-4">Weighted Impact</th>
                    <th className="py-2 pr-4">Profile</th>
                    <th className="py-2 pr-0">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {aiReports.map((row) => (
                    <tr key={row.id} className="border-b border-ink/10">
                      <td className="py-2 pr-4">{row.id}</td>
                      <td className="py-2 pr-4">
                        {row.user_name} ({row.user_email})
                      </td>
                      <td className="py-2 pr-4">{Number(row.weighted_impact_kg).toFixed(2)} kg</td>
                      <td className="py-2 pr-4">{row.profile}</td>
                      <td className="py-2 pr-0">{new Date(row.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}
