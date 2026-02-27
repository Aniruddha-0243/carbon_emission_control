import { useState } from "react";
import { Link } from "react-router-dom";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [tokenHint, setTokenHint] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    setTokenHint("");
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await response.json();
      if (!response.ok || data.ok === false) {
        throw new Error(data.error || "Failed to process request.");
      }
      setMessage(data.message || "If your account exists, a reset token has been generated.");
      if (data.resetToken) {
        setTokenHint(data.resetToken);
      }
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
        <h1 className="mt-2 font-display text-3xl text-ink">Forgot Password</h1>
        <p className="mt-2 text-sm text-ink/70">Enter your email to generate a reset token.</p>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink/90">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5 text-sm outline-none ring-accent/30 focus:ring-4"
              placeholder="you@example.com"
            />
          </label>

          {error ? <p className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700">{error}</p> : null}
          {message ? <p className="rounded-lg bg-emerald-50 p-2.5 text-sm text-emerald-700">{message}</p> : null}
          {tokenHint ? (
            <p className="rounded-lg bg-amber-50 p-2.5 text-xs text-amber-800">
              Reset token (demo): <span className="font-semibold">{tokenHint}</span>
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Generating..." : "Generate Reset Token"}
          </button>
        </form>

        <p className="mt-4 text-xs text-ink/70">
          Already have a token?{" "}
          <Link to="/reset-password" className="font-semibold text-accent">
            Reset password
          </Link>
        </p>
      </div>
    </section>
  );
}
