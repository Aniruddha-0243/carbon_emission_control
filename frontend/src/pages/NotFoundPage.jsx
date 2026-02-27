import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="mx-auto max-w-xl text-center">
      <h1 className="font-display text-5xl text-ink">404</h1>
      <p className="mt-2 text-sm text-ink/70">The page you requested was not found.</p>
      <Link to="/" className="mt-5 inline-block rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white">
        Return Home
      </Link>
    </section>
  );
}
