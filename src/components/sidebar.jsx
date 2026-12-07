import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import SiemeLogo from "./SiemeLogo";

const navItems = [
  { to: "/", label: "Home", end: true },
  { to: "/business-solutions", label: "Business Solutions" },
  { to: "/intelligence", label: "Intelligence" },
  { to: "/about", label: "About Us" },
  { to: "/careers", label: "Careers" },
  { to: "/contact", label: "Contact" },
];

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile top bar */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-40 h-16 px-6 flex items-center justify-between bg-white/90 backdrop-blur-xl border-b border-zinc-200">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center"
        >
          <SiemeLogo className="h-6 w-auto" />
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="px-3 py-1.5 rounded-lg border border-zinc-300 text-xs uppercase tracking-widest text-zinc-800 hover:border-teal-600 transition cursor-pointer"
        >
          {mobileOpen ? "Close" : "Menu"}
        </button>
      </header>

      {/* Mobile slide-over backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-30 bg-black/40 backdrop-blur-sm"
        />
      )}

      {/* Fixed left sidebar */}
      <aside
        className={`fixed left-0 top-0 z-40 h-screen w-64 bg-white/95 backdrop-blur-2xl border-r border-zinc-200 p-7 flex flex-col justify-between transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center"
          >
            <SiemeLogo className="h-7 w-auto" />
          </Link>
          <p className="mt-2 text-[11px] uppercase tracking-[0.18em] text-teal-600 font-semibold">
            INTELLIGENCE ECOSYSTEM
          </p>

          <nav className="mt-10 space-y-1.5">
            {navItems.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-teal-50 text-teal-600 border border-teal-200 font-semibold"
                      : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 border border-transparent"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="pt-6 border-t border-zinc-200">
          <Link
            to="/contact#schedule-demo"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center py-3 px-4 rounded-xl bg-blue-950 hover:bg-teal-600 text-xs uppercase tracking-widest font-semibold text-white transition shadow-[0_8px_24px_-6px_rgba(13,148,136,0.7)]"
          >
            Book a Demo
          </Link>
        </div>
      </aside>
    </>
  );
}
