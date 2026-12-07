export default function DiscoverCue({ href = "#brand-showcase" }) {
  return (
    <div className="mt-8 flex justify-center">
      <a
        href={href}
        className="group inline-flex flex-col items-center gap-1.5 px-4 py-2 rounded-xl text-xs uppercase tracking-[0.2em] font-semibold text-zinc-600 hover:text-teal-600 transition-colors"
      >
        <span>Discover SIEME</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5 text-teal-600 animate-discover-bob"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </a>
    </div>
  );
}
