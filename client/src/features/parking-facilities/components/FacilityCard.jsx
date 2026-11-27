
import {
  MapPin,
  Star,
  ArrowUpRight,
  ParkingCircle,
} from "lucide-react";

export default function FacilityCard({ facility, onSelect }) {
  if (!facility) return null;

  const totalSlots = Number(facility.totalSlots) || 0;
  const availableSlots = Number(facility.availableSlots) || 0;

  const safeAvailableSlots = Math.max(
    0,
    Math.min(totalSlots, availableSlots)
  );

  const occupancy =
    totalSlots > 0
      ? Math.round(
          ((totalSlots - safeAvailableSlots) / totalSlots) * 100
        )
      : 0;

  const handleExplore = () => {
    if (typeof onSelect === "function") {
      onSelect(facility);
    }
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">

      {/* Facility Image */}
      <div className="relative h-60 overflow-hidden bg-gray-100">
        {facility.image ? (
          <img
            src={facility.image}
            alt={`${facility.name || "Parking facility"} exterior`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ParkingCircle size={48} className="text-gray-300" />
          </div>
        )}

        {/* Category */}
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-4 py-2 text-xs font-semibold text-gray-800 backdrop-blur">
          {facility.category || "Parking"}
        </span>

        {/* Rating */}
        {facility.rating != null && (
          <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-white/95 px-3 py-2 text-sm font-semibold text-gray-800">
            <Star
              size={14}
              className="fill-amber-500 text-amber-500"
            />
            {facility.rating}
          </span>
        )}
      </div>

      {/* Facility Information */}
      <div className="flex flex-1 flex-col p-6">

        {/* Name and Address */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-xl font-semibold tracking-tight text-[#101827]">
              {facility.name || "Parking facility"}
            </h3>

            <p className="mt-2 flex items-start gap-1.5 text-sm text-gray-500">
              <MapPin size={14} className="mt-0.5 shrink-0" />
              <span>{facility.address || "Address unavailable"}</span>
            </p>
          </div>

          <ArrowUpRight
            size={20}
            className="shrink-0 text-gray-400 transition group-hover:text-blue-600"
          />
        </div>

        {/* Availability */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between gap-2 text-sm">
            <span className="text-gray-500">
              Demo availability
            </span>

            <span className="font-semibold text-green-600">
              {safeAvailableSlots} free
            </span>
          </div>

          <div
            className="h-1.5 overflow-hidden rounded-full bg-gray-100"
            role="progressbar"
            aria-label="Parking occupancy"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={occupancy}
          >
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-500"
              style={{ width: `${occupancy}%` }}
            />
          </div>

          <p className="mt-2 text-xs text-gray-400">
            {totalSlots > 0
              ? `${totalSlots} total parking spaces`
              : "Parking capacity unavailable"}
          </p>
        </div>

        {/* Pricing and Selection */}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-gray-100 pt-5 mt-6">
          <div>
            <p className="text-xs text-gray-500">
              Starting from
            </p>

            <p className="mt-1 text-2xl font-bold text-[#101827]">
              {facility.pricePerHour != null
                ? `₹${facility.pricePerHour}`
                : "—"}

              <span className="text-sm font-normal text-gray-500">
                {" "}/ hr
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={handleExplore}
            disabled={typeof onSelect !== "function"}
            aria-label={`Explore ${facility.name || "parking facility"}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#101827] px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Explore
            <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
