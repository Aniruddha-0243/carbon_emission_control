import { Leaf, LogIn, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const links = [
  { to: "/", label: "Home" },
  { to: "/modules", label: "Modules" },
  { to: "/calculator", label: "Calculator" },
  { to: "/ai-lab", label: "AI Lab" },
  { to: "/insights", label: "Insights" },
  { to: "/dashboard", label: "Dashboard" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, logout, user } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 font-display text-xl text-ink">
          <Leaf className="h-5 w-5 text-accent" />
          Carbon Suite
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm transition ${
                  isActive ? "bg-ink text-white" : "text-ink/80 hover:bg-ink/10"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          {isAuthenticated && user?.role === "admin" ? (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm transition ${
                  isActive ? "bg-ink text-white" : "text-ink/80 hover:bg-ink/10"
                }`
              }
            >
              Admin
            </NavLink>
          ) : null}
          {isAuthenticated ? (
            <button
              type="button"
              onClick={logout}
              className="ml-2 inline-flex items-center gap-1 rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink hover:bg-ink/5"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          ) : (
            <div className="ml-2 flex items-center gap-2">
              <Link
                to="/signup"
                className="inline-flex items-center gap-1 rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink hover:bg-ink/5"
              >
                Sign Up
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-2 text-sm text-white hover:bg-emerald-800"
              >
                <LogIn className="h-4 w-4" /> Login
              </Link>
            </div>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-ink hover:bg-ink/10 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-ink/10 bg-white px-5 py-3 md:hidden">
          <div className="grid gap-2">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm ${
                    isActive ? "bg-ink text-white" : "text-ink/80 hover:bg-ink/10"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            {isAuthenticated && user?.role === "admin" ? (
              <NavLink
                to="/admin"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm ${
                    isActive ? "bg-ink text-white" : "text-ink/80 hover:bg-ink/10"
                  }`
                }
              >
                Admin
              </NavLink>
            ) : null}
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  setOpen(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-ink/20 px-3 py-2 text-left text-sm text-ink"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            ) : (
              <div className="grid gap-2">
                <NavLink
                  to="/signup"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center gap-1 rounded-lg border border-ink/20 px-3 py-2 text-sm text-ink"
                >
                  Sign Up
                </NavLink>
                <NavLink
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-2 text-sm text-white"
                >
                  <LogIn className="h-4 w-4" /> Login
                </NavLink>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
