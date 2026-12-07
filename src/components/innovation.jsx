import BorderGlow from "./BorderGlow";

const pillars = ["Natural.", "Personal.", "Intelligent."];

export default function Innovation() {
  return (
    <section className="py-10 px-6 sm:px-8 lg:px-12 text-center">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl leading-tight text-zinc-950">
          Innovation{" "}
          <span className="block bg-gradient-to-r from-blue-950 via-blue-900 to-teal-600 bg-clip-text text-transparent">
            without limits
          </span>
        </h2>

        <div className="mt-6 grid sm:grid-cols-3 gap-5">
          {pillars.map((word) => (
            <BorderGlow
              key={word}
              className="hover:-translate-y-0.5"
              borderRadius={16}
              edgeSensitivity={25}
              glowRadius={35}
              glowIntensity={1}
              coneSpread={25}
            >
              <div className="py-5 px-5 font-editorial text-xl sm:text-2xl text-zinc-950">
                {word}
              </div>
            </BorderGlow>
          ))}
        </div>
      </div>
    </section>
  );
}
