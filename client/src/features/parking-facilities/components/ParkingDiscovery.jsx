
import { useEffect, useMemo, useRef, useState } from "react";

import {
  Search,
  SlidersHorizontal,
  MapPin,
  X,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  CarFront,
  Sparkles,
  ParkingCircle,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";

import { facilities } from "../data/facilities";
import ParkingCategoryFilter from "./ParkingCategoryFilter";
import FacilityCard from "./FacilityCard";
import { BookingExperience } from "../../bookings";

export default function ParkingDiscovery({ city = "Chennai" }) {
  const [category, setCategory] = useState("All Parking");
  const [search, setSearch] = useState("");
  const [detailsFacility, setDetailsFacility] = useState(null);
  const [bookingFacility, setBookingFacility] = useState(null);

  const detailsRef = useRef(null);
  const bookingRef = useRef(null);

  // ========================================
  // BROWSER HISTORY NAVIGATION
  // ========================================

  const pushViewToHistory = (view, facility = null) => {
    const params = new URLSearchParams();

    if (facility) {
      params.set("facility", String(facility.id));

      if (view === "booking") {
        params.set("step", "booking");
      }
    }

    const query = params.toString();
    const url = query
      ? `${window.location.pathname}?${query}`
      : window.location.pathname;

    window.history.pushState(
      {
        smartPark: true,
        view,
        facilityId: facility?.id ?? null,
      },
      "",
      url
    );
  };

  const restoreViewFromHistory = () => {
    const params = new URLSearchParams(window.location.search);
    const facilityId = params.get("facility");
    const step = params.get("step");

    if (!facilityId) {
      setBookingFacility(null);
      setDetailsFacility(null);
      return;
    }

    const facility = facilities.find(
      (item) => String(item.id) === facilityId
    );

    if (!facility) {
      setBookingFacility(null);
      setDetailsFacility(null);
      return;
    }

    setDetailsFacility(facility);

    if (step === "booking") {
      setBookingFacility(facility);
    } else {
      setBookingFacility(null);
    }
  };

  // ========================================
  // FILTER PARKING FACILITIES
  // ========================================

  const filteredFacilities = useMemo(() => {
    const normalizedCity = String(city || "Chennai")
      .trim()
      .toLowerCase();

    const normalizedSearch = search.trim().toLowerCase();

    return facilities.filter((facility) => {
      const matchesCity =
        String(facility.city || "").trim().toLowerCase() ===
        normalizedCity;

      const matchesCategory =
        category === "All Parking" ||
        facility.category === category;

      const searchableText = [
        facility.name,
        facility.address,
        facility.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        searchableText.includes(normalizedSearch);

      return matchesCity && matchesCategory && matchesSearch;
    });
  }, [city, category, search]);

  // ========================================
  // HANDLE BROWSER BACK AND FORWARD
  // ========================================

  useEffect(() => {
    const handlePopState = () => {
      restoreViewFromHistory();
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  // ========================================
  // RESET WHEN CITY CHANGES
  // ========================================

  useEffect(() => {
    setDetailsFacility(null);
    setBookingFacility(null);
  }, [city]);

  // ========================================
  // SCROLL TO FACILITY DETAILS
  // ========================================

  useEffect(() => {
    if (!detailsFacility || bookingFacility) return;

    detailsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [detailsFacility, bookingFacility]);

  // ========================================
  // SCROLL TO BOOKING
  // ========================================

  useEffect(() => {
    if (!bookingFacility) return;

    bookingRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [bookingFacility]);

  // ========================================
  // SEARCH AND FILTER HANDLERS
  // ========================================

  const handleCategoryChange = (value) => {
    setCategory(value);
    setDetailsFacility(null);
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setDetailsFacility(null);
  };

  const handleClearSearch = () => {
    setSearch("");
    setDetailsFacility(null);
  };

  const handleClearFilters = () => {
    setCategory("All Parking");
    setSearch("");
    setDetailsFacility(null);
  };

  // ========================================
  // FACILITY DETAILS
  // ========================================

  const handleFacilitySelect = (facility) => {
    pushViewToHistory("details", facility);

    setBookingFacility(null);
    setDetailsFacility(facility);
  };

  const handleBackToDiscovery = () => {
    if (window.history.state?.smartPark) {
      window.history.back();
      return;
    }

    setBookingFacility(null);
    setDetailsFacility(null);

    document.getElementById("explore")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // ========================================
  // START BOOKING
  // ========================================

  const handleStartBooking = () => {
    if (!detailsFacility) return;

    pushViewToHistory("booking", detailsFacility);
    setBookingFacility(detailsFacility);
  };

  const handleBackToDetails = () => {
    if (window.history.state?.smartPark) {
      window.history.back();
      return;
    }

    setBookingFacility(null);
  };

  // ========================================
  // MAIN RENDER
  // ========================================

  return (
    <section
      id="explore"
      className="scroll-mt-24 bg-[#f8f9fb] py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">

        {/* ========================================
            BOOKING EXPERIENCE
        ======================================== */}

        {bookingFacility ? (
          <div ref={bookingRef} className="scroll-mt-24">
            <BookingExperience
              facility={bookingFacility}
              onBack={handleBackToDetails}
            />
          </div>
        ) : detailsFacility ? (

          /* ========================================
              FULL FACILITY DETAILS PAGE
          ======================================== */

          <div
            ref={detailsRef}
            className="scroll-mt-24 animate-[fadeIn_0.35s_ease-out]"
          >

            {/* BACK NAVIGATION */}

            <button
              type="button"
              onClick={handleBackToDiscovery}
              className="mb-8 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:border-blue-200 hover:text-blue-600"
            >
              <ArrowLeft size={17} />
              All parking facilities
            </button>

            {/* HERO IMAGE */}

            <div className="relative min-h-[320px] overflow-hidden rounded-3xl bg-[#101827] md:min-h-[440px]">

              {detailsFacility.image ? (
                <img
                  src={detailsFacility.image}
                  alt={detailsFacility.name}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <ParkingCircle
                    size={80}
                    className="text-white/30"
                  />
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#080D18]/95 via-[#080D18]/30 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-7 text-white md:p-12">

                <div className="mb-5 flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-white/15 px-4 py-2 text-xs font-semibold backdrop-blur-md">
                    {detailsFacility.category}
                  </span>

                  <span className="rounded-full bg-green-500/15 px-4 py-2 text-xs font-semibold text-green-300 backdrop-blur-md">
                    Demo availability
                  </span>
                </div>

                <h1 className="max-w-3xl text-3xl font-bold tracking-tight md:text-5xl">
                  {detailsFacility.name}
                </h1>

                <p className="mt-4 flex items-center gap-2 text-sm text-gray-200 md:text-base">
                  <MapPin size={18} className="text-blue-400" />
                  {detailsFacility.address}, {detailsFacility.city}
                </p>
              </div>
            </div>

            {/* FACILITY QUICK INFORMATION */}

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">

              <div className="rounded-2xl border border-gray-200 bg-white p-6">
                <div className="flex items-center gap-3 text-gray-400">
                  <ParkingCircle size={19} />
                  <span className="text-sm">Demo free spaces</span>
                </div>

                <p className="mt-3 text-3xl font-bold text-green-600">
                  {detailsFacility.availableSlots ?? "—"}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Out of {detailsFacility.totalSlots ?? "—"} total spaces
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-6">
                <div className="flex items-center gap-3 text-gray-400">
                  <Clock size={19} />
                  <span className="text-sm">Parking price</span>
                </div>

                <p className="mt-3 text-3xl font-bold text-[#101827]">
                  ₹{detailsFacility.pricePerHour ?? "—"}
                  <span className="text-base font-medium text-gray-400">
                    {" "} / hour
                  </span>
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Estimated demo pricing
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-6">
                <div className="flex items-center gap-3 text-gray-400">
                  <Sparkles size={19} />
                  <span className="text-sm">Facility rating</span>
                </div>

                <p className="mt-3 text-3xl font-bold text-[#101827]">
                  {detailsFacility.rating ?? "—"}
                  <span className="ml-2 text-lg text-amber-500">
                    ★
                  </span>
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Sample listing rating
                </p>
              </div>
            </div>

            {/* DETAILS AND BOOKING */}

            <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_380px]">

              {/* LEFT CONTENT */}

              <div className="space-y-7">

                <div className="rounded-3xl border border-gray-200 bg-white p-7 md:p-9">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                    About this facility
                  </p>

                  <h2 className="mt-3 text-2xl font-semibold tracking-tight">
                    Parking made simpler.
                  </h2>

                  <p className="mt-4 max-w-2xl leading-relaxed text-gray-500">
                    Explore parking availability at {detailsFacility.name}.
                    SmartPark helps you find a compatible parking space
                    based on your vehicle and reservation duration.
                  </p>
                </div>

                {/* SMARTPARK FEATURES */}

                <div className="rounded-3xl border border-gray-200 bg-white p-7 md:p-9">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                    SmartPark experience
                  </p>

                  <h2 className="mt-3 text-2xl font-semibold tracking-tight">
                    Everything works together.
                  </h2>

                  <div className="mt-7 grid gap-6 sm:grid-cols-2">

                    <div className="flex gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Sparkles size={21} />
                      </div>

                      <div>
                        <h3 className="font-semibold">
                          Automatic allocation
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-gray-500">
                          SmartPark selects a compatible available slot
                          automatically.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                        <CheckCircle2 size={21} />
                      </div>

                      <div>
                        <h3 className="font-semibold">
                          Vehicle compatibility
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-gray-500">
                          Slot allocation considers the selected vehicle.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                        <CalendarDays size={21} />
                      </div>

                      <div>
                        <h3 className="font-semibold">
                          Time-based booking
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-gray-500">
                          Reservation times are checked before allocation.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                        <CarFront size={21} />
                      </div>

                      <div>
                        <h3 className="font-semibold">
                          Parking layout
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-gray-500">
                          View the allocated space on the parking layout.
                        </p>
                      </div>
                    </div>

                  </div>
                </div>

                {/* BOOKING PROCESS */}

                <div className="rounded-3xl border border-gray-200 bg-white p-7 md:p-9">
                  <h2 className="text-xl font-semibold">
                    How your reservation works
                  </h2>

                  <div className="mt-7 space-y-6">

                    <div className="flex gap-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                        1
                      </span>

                      <div>
                        <h3 className="font-semibold">
                          Select your vehicle
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          Choose your vehicle type and reservation time.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                        2
                      </span>

                      <div>
                        <h3 className="font-semibold">
                          Get your parking slot
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          SmartPark automatically allocates a compatible slot.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                        3
                      </span>

                      <div>
                        <h3 className="font-semibold">
                          View your parking ticket
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          Review your booking reference, allocated floor
                          and estimated charges.
                        </p>
                      </div>
                    </div>

                  </div>
                </div>
              </div>

              {/* RIGHT BOOKING CARD */}

              <aside className="lg:sticky lg:top-28">
                <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">

                  <div className="bg-[#101827] p-7 text-white">
                    <p className="text-xs font-bold uppercase tracking-[0.17em] text-blue-300">
                      Your destination
                    </p>

                    <h2 className="mt-3 text-2xl font-semibold">
                      Ready to park?
                    </h2>

                    <p className="mt-2 text-sm leading-relaxed text-gray-400">
                      Choose your vehicle and parking time.
                      We'll find a suitable space for you.
                    </p>
                  </div>

                  <div className="p-7">

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        Starting price
                      </span>

                      <span className="text-xl font-bold">
                        ₹{detailsFacility.pricePerHour ?? "—"}
                        <span className="text-sm font-medium text-gray-400">
                          /hr
                        </span>
                      </span>
                    </div>

                    <div className="my-6 border-t border-gray-100" />

                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <CheckCircle2
                          size={17}
                          className="text-green-500"
                        />
                        Automatic slot allocation
                      </div>

                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <CheckCircle2
                          size={17}
                          className="text-green-500"
                        />
                        Vehicle-compatible parking
                      </div>

                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <CheckCircle2
                          size={17}
                          className="text-green-500"
                        />
                        Multi-floor parking layout
                      </div>

                      <div className="flex items-center gap-3 text-sm text-gray-600">
                        <ShieldCheck
                          size={17}
                          className="text-blue-500"
                        />
                        Reservation time validation
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleStartBooking}
                      className="mt-8 flex w-full items-center justify-center gap-3 rounded-full bg-blue-600 px-6 py-4 text-sm font-bold text-white transition hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/20"
                    >
                      Book parking
                      <ArrowRight size={18} />
                    </button>

                    <p className="mt-4 text-center text-xs leading-relaxed text-gray-400">
                      Demo booking · No real payment is processed.
                    </p>
                  </div>
                </div>
              </aside>
            </div>

            {/* BOTTOM NAVIGATION */}

            <div className="mt-10 border-t border-gray-200 pt-7">
              <button
                type="button"
                onClick={handleBackToDiscovery}
                className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-blue-600"
              >
                <ArrowLeft size={17} />
                Back to all parking facilities
              </button>
            </div>
          </div>

        ) : (

          /* ========================================
              PARKING DISCOVERY HOME
          ======================================== */

          <>
            {/* SECTION HEADING */}

            <div className="max-w-3xl">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
                Explore your city
              </p>

              <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-[-0.05em] md:text-6xl">
                Parking that fits
                <br />
                <span className="text-gray-400">
                  your destination.
                </span>
              </h2>

              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-gray-500">
                Discover convenient parking spaces across {city}.
                From shopping malls to metro stations, find a place
                that works for your journey.
              </p>
            </div>

            {/* SEARCH AND FILTERS */}

            <div className="mt-12">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                <div className="relative w-full lg:max-w-md">
                  <Search
                    size={20}
                    className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="search"
                    value={search}
                    onChange={handleSearchChange}
                    placeholder="Search malls, metro stations..."
                    aria-label="Search parking facilities"
                    className="w-full rounded-full border border-gray-200 bg-white py-4 pl-14 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Clear search"
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-800"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <SlidersHorizontal size={18} />
                  <span>Discover by parking category</span>
                </div>
              </div>

              <div className="mt-8">
                <ParkingCategoryFilter
                  selected={category}
                  onChange={handleCategoryChange}
                />
              </div>
            </div>

            {/* RESULTS HEADER */}

            <div className="mb-7 mt-12 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">
                  Parking facilities
                </h3>

                <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                  <MapPin size={15} className="text-blue-600" />
                  Exploring {city}
                </p>
              </div>

              <span
                className="text-sm text-gray-500"
                aria-live="polite"
              >
                {filteredFacilities.length}{" "}
                {filteredFacilities.length === 1
                  ? "facility found"
                  : "facilities found"}
              </span>
            </div>

            {/* FACILITY GRID */}

            {filteredFacilities.length > 0 ? (
              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {filteredFacilities.map((facility) => (
                  <FacilityCard
                    key={facility.id}
                    facility={facility}
                    onSelect={handleFacilitySelect}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                  <Search size={27} className="text-blue-600" />
                </div>

                <h3 className="mt-6 text-xl font-semibold">
                  No parking facilities found
                </h3>

                <p className="mx-auto mt-3 max-w-md text-gray-500">
                  We couldn't find parking facilities matching
                  your selection in {city}.
                </p>

                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-7 rounded-full bg-[#101827] px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
                >
                  Clear filters
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
}
