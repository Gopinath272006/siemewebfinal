import { Link } from "react-router-dom";
import SeoHead from "../components/SeoHead";

export default function NotFound() {
  return (
    <>
      <SeoHead
        title="Page Not Found"
        description="The page you requested could not be found on SIEME."
        path="/404"
        noIndex
      />
      <div className="px-6 sm:px-8 lg:px-12 py-16 flex items-center justify-center">
        <div className="max-w-md w-full glass-card rounded-2xl p-8 text-center animate-fade-in-up space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-600 font-semibold">
            404 — Not Found
          </p>
          <h1 className="text-3xl sm:text-4xl text-zinc-950">
            Page not found
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed">
            The page you are looking for doesn&apos;t exist or has moved.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="px-6 py-3 rounded-xl bg-blue-950 hover:bg-teal-600 text-white text-sm font-semibold transition shadow-[0_8px_24px_-6px_rgba(13,148,136,0.65)]"
            >
              Back to Home
            </Link>
            <Link
              to="/business-solutions"
              className="px-6 py-3 rounded-xl border border-zinc-300 hover:bg-zinc-950 hover:text-white text-zinc-900 text-sm font-semibold transition"
            >
              Business Solutions
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
