
import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";

export default function HomePage() {
  const [city, setCity] = useState("Chennai");
  const navigate = useNavigate();

  const handleExplore = useCallback(() => {
    navigate("/booking");
  }, [navigate]);

  const steps = [
    {
      number: "01",
      title: "Discover",
      description:
        "Explore parking facilities across malls, metro stations, airports and more.",
    },
    {
      number: "02",
      title: "Reserve",
      description:
        "Choose your vehicle and parking duration. SmartPark automatically finds a compatible space.",
    },
    {
      number: "03",
      title: "Arrive",
      description:
        "Get your booking confirmation and allocated parking details before you arrive.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#101827]">
      <Navbar city={city} onCityChange={setCity} />

      <main>
        {/* HERO */}
        <HeroSection
          city={city}
          onExplore={handleExplore}
        />

        {/* HOW IT WORKS */}
        <section
          id="how-it-works"
          className="scroll-mt-24 bg-white px-6 py-28 md:py-36"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
                Simple by design
              </p>

              <h2 className="mt-5 text-4xl font-semibold tracking-[-0.05em] md:text-6xl">
                Parking, made simple.
              </h2>

              <p className="mt-6 text-lg leading-relaxed text-gray-500">
                From finding your destination to receiving your
                parking allocation, SmartPark makes every step easier.
              </p>
            </div>

            <div className="mt-20 grid gap-12 md:grid-cols-3">
              {steps.map((step) => (
                <article
                  key={step.number}
                  className="border-t border-gray-200 pt-8"
                >
                  <p className="text-sm font-semibold text-blue-600">
                    {step.number}
                  </p>

                  <h3 className="mt-5 text-2xl font-semibold tracking-tight">
                    {step.title}
                  </h3>

                  <p className="mt-4 leading-relaxed text-gray-500">
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* CALL TO ACTION */}
        <section className="px-6 pb-28">
          <div className="mx-auto max-w-7xl rounded-[2rem] bg-[#101827] px-8 py-16 text-center text-white md:px-16 md:py-20">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
              Your journey starts here
            </p>

            <h2 className="mt-5 text-4xl font-semibold tracking-[-0.05em] md:text-6xl">
              Less searching.
              <br />
              More living.
            </h2>

            <p className="mx-auto mt-6 max-w-xl leading-relaxed text-gray-400">
              Discover convenient parking spaces across {city}
              and make your next journey effortless.
            </p>

            <button
              type="button"
              onClick={handleExplore}
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-blue-600 px-8 py-4 font-semibold transition-all duration-300 hover:scale-105 hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
            >
              Find parking
              <ArrowRight size={18} />
            </button>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer id="about" className="scroll-mt-24 bg-[#101827] text-white">
        <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
          <div className="flex flex-col justify-between gap-10 md:flex-row">
            <div>
              <Link
                to="/"
                className="text-3xl font-bold tracking-tight"
                aria-label="SmartPark home"
              >
                SmartPark<span className="text-blue-500">.</span>
              </Link>

              <p className="mt-4 max-w-sm leading-relaxed text-gray-400">
                A smarter way to discover, reserve and manage
                parking spaces across your city.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-12">
              <div>
                <h4 className="font-semibold">Explore</h4>

                <div className="mt-5 flex flex-col gap-3 text-sm text-gray-400">
                  <Link
                    to="/booking"
                    className="transition hover:text-white"
                  >
                    Parking facilities
                  </Link>

                  <a
                    href="#how-it-works"
                    className="transition hover:text-white"
                  >
                    How it works
                  </a>
                </div>
              </div>

              <div>
                <h4 className="font-semibold">SmartPark</h4>

                <div className="mt-5 flex flex-col gap-3 text-sm text-gray-400">
                  <a
                    href="#about"
                    className="transition hover:text-white"
                  >
                    About us
                  </a>

                  <Link
                    to="/booking"
                    className="transition hover:text-white"
                  >
                    Get started
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/10 pt-7 text-sm text-gray-300 sm:flex-row">
            <p style={{ color: "#FFFFFF" }}>
              © 2026 SmartPark. All rights reserved.
            </p>

            <p style={{ color: "#FFFFFF" }}>
              Designed for smarter mobility.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
 