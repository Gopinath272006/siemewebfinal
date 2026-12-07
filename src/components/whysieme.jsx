import BorderGlow from "./BorderGlow";

const promiseItems = [
  "To transform innovation into emotion.",
  "To turn precision into performance.",
  "To elevate everyday experiences into something truly extraordinary.",
];

export default function WhySieme() {
  return (
    <section id="our-promise" className="py-10 px-6 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl sm:text-4xl text-zinc-950">
          Our Promise
        </h2>

        <BorderGlow
          className="mt-6 hover:-translate-y-0.5"
          borderRadius={20}
          edgeSensitivity={30}
          glowRadius={40}
          glowIntensity={1}
          coneSpread={25}
        >
          <div className="p-6 sm:p-8 grid sm:grid-cols-3 gap-4">
            {promiseItems.map((text) => (
              <div
                key={text}
                className="rounded-xl bg-zinc-50/80 border border-zinc-200/80 p-5 flex items-center"
              >
                <p className="text-sm sm:text-base font-medium text-zinc-700 leading-relaxed">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </BorderGlow>
      </div>
    </section>
  );
}
