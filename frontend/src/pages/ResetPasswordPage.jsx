import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token.trim(), password }),
      });
      const data = await response.json();
      if (!response.ok || data.ok === false) {
        throw new Error(data.error || "Reset failed.");
      }
      setMessage("Password reset successful. Redirecting to login...");
      setTimeout(() => navigate("/login"), 1200);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-md">
      <div className="glass-panel rounded-3xl border border-white/70 p-6 shadow-soft">
        <p className="text-xs uppercase tracking-[0.2em] text-accent">Account Recovery</p>
        <h1 className="mt-2 font-display text-3xl text-ink">Reset Password</h1>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink/90">Reset token</span>
            <input
              type="text"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              className="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm outline-none ring-accent/30 focus:ring-4"
              placeholder="Paste token"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink/90">New password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm outline-none ring-accent/30 focus:ring-4"
              placeholder="Minimum 6 characters"
            />
          </label>

          {error ? <p className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700">{error}</p> : null}
          {message ? <p className="rounded-lg bg-emerald-50 p-2.5 text-sm text-emerald-700">{message}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>

        <p className="mt-4 text-xs text-ink/70">
          Back to{" "}
          <Link to="/login" className="font-semibold text-accent">
            Login
          </Link>
        </p>
      </div>
    </section>
  );
}
