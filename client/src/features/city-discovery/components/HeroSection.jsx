
import { ArrowRight, MapPin } from "lucide-react";

export default function HeroSection({ city = "Chennai", onExplore }) {
  const handleExplore = () => {
    if (typeof onExplore === "function") {
      onExplore();
    }
  };

  return (
    <section className="relative isolate flex min-h-[620px] items-center overflow-hidden bg-[#101827] md:min-h-[720px]">

      {/* Background Image */}
      <img
        src="https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=70"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        loading="eager"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
      />

      {/* Background Overlay */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#101827] via-[#101827]/85 to-[#101827]/30"
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-7xl px-6 py-28 lg:px-10 lg:py-36">
        <div className="max-w-3xl">

          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-blue-100 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-green-400" />
            The future of urban parking
          </div>

          {/* Main Heading */}
          <h1 className="mt-8 text-5xl font-semibold leading-[1.08] tracking-[-0.065em] text-white sm:text-6xl md:text-7xl lg:text-8xl">
            Your city.
            <br />
            Your space.
            <br />
            <span className="text-blue-400">Your time.</span>
          </h1>

          {/* Description */}
          <p className="mt-8 max-w-xl text-base leading-relaxed text-gray-300 sm:text-lg md:text-xl">
            Discover smarter parking across your city. Find your space,
            reserve automatically and arrive without the hassle.
          </p>

          {/* Actions */}
          <div className="mt-10 flex flex-wrap items-center gap-5">

            <button
              type="button"
              onClick={handleExplore}
              className="inline-flex items-center gap-3 rounded-full bg-blue-600 px-8 py-4 font-semibold text-white shadow-lg shadow-blue-600/20 transition-all duration-300 hover:scale-105 hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
            >
              Find parking
              <ArrowRight size={19} />
            </button>

            <div className="inline-flex items-center gap-2 text-sm text-gray-300">
              <MapPin size={17} className="text-blue-400" />
              <span>Exploring {city}</span>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
