
import { useEffect, useRef, useState } from "react";
import {
  MapPin,
  ChevronDown,
  Search,
  Check,
  X,
} from "lucide-react";

const CITIES = [
  "Chennai",
  "Bengaluru",
  "Hyderabad",
  "Mumbai",
  "Delhi",
];

export default function CitySelector({
  city = "Chennai",
  onChange,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const containerRef = useRef(null);
  const searchRef = useRef(null);

  const filteredCities = CITIES.filter((item) =>
    item.toLowerCase().includes(search.trim().toLowerCase())
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        setSearch("");
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Focus search when dropdown opens
  useEffect(() => {
    if (isOpen) {
      searchRef.current?.focus();
    }
  }, [isOpen]);

  const handleCitySelect = (selectedCity) => {
    if (selectedCity === city) {
      setIsOpen(false);
      setSearch("");
      return;
    }

    if (typeof onChange === "function") {
      onChange(selectedCity);
    }

    setIsOpen(false);
    setSearch("");
  };

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
    >
      {/* Selector Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={`Selected city: ${city}. Change city`}
        className="inline-flex items-center gap-3 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
      >
        <MapPin
          size={17}
          className="text-blue-600"
        />

        <span>{city}</span>

        <ChevronDown
          size={16}
          className={`text-gray-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Choose your city"
          className="absolute right-0 top-full z-50 mt-3 w-[min(300px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl shadow-gray-900/10"
        >
          {/* Dropdown Header */}
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Choose your city
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Explore parking near you
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setSearch("");
              }}
              aria-label="Close city selector"
              className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-800"
            >
              <X size={17} />
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-3">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              ref={searchRef}
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search city..."
              aria-label="Search cities"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          {/* City Options */}
          <div className="max-h-60 space-y-1 overflow-y-auto">
            {filteredCities.length > 0 ? (
              filteredCities.map((item) => {
                const isSelected = item === city;

                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleCitySelect(item)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm transition ${
                      isSelected
                        ? "bg-blue-50 font-semibold text-blue-700"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <MapPin
                        size={16}
                        className={
                          isSelected
                            ? "text-blue-600"
                            : "text-gray-400"
                        }
                      />

                      {item}
                    </span>

                    {isSelected && (
                      <Check
                        size={17}
                        className="text-blue-600"
                      />
                    )}
                  </button>
                );
              })
            ) : (
              <p className="px-3 py-6 text-center text-sm text-gray-500">
                No matching city found.
              </p>
            )}
          </div>

          <div className="mt-3 border-t border-gray-100 pt-3">
            <p className="text-center text-xs text-gray-400">
              SmartPark · Available demo cities
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
