import BorderGlow from "./BorderGlow";

export default function SiemeStandard() {
  return (
    <section id="sieme-standard" className="py-10 px-6 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl text-zinc-950">
          The SIEME Standard
        </h2>

        <BorderGlow
          className="mt-6 hover:-translate-y-0.5"
          borderRadius={16}
          edgeSensitivity={30}
          glowRadius={40}
          glowIntensity={1}
          coneSpread={25}
        >
          <div className="p-6 sm:p-8">
            <p className="text-base sm:text-lg text-zinc-700 leading-relaxed">
              From immersive automotive experiences to intelligent lifestyle solutions,
              SIEME seamlessly blends cutting-edge innovation with timeless design,
              creating products that feel luxurious, perform flawlessly, and endure beautifully.
            </p>
          </div>
        </BorderGlow>
      </div>
    </section>
  );
}
