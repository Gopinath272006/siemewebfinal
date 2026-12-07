import BorderGlow from "./BorderGlow";

export default function Vision() {
  return (
    <section id="vision" className="py-10 px-6 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl text-zinc-950">
          Our Vision
        </h2>

        <BorderGlow
          className="mt-6 hover:-translate-y-0.5"
          borderRadius={20}
          edgeSensitivity={30}
          glowRadius={40}
          glowIntensity={1}
          coneSpread={25}
        >
          <div className="p-6 sm:p-8">
            <p className="text-base sm:text-lg text-zinc-700 leading-relaxed">
              To become the world's most admired intelligent luxury technology brand, making exceptional innovation accessible to every individual while redefining what affordable premium truly means.
            </p>
          </div>
        </BorderGlow>
      </div>
    </section>
  );
}
