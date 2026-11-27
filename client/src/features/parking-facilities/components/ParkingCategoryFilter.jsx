
import {
  LayoutGrid,
  ShoppingBag,
  TrainFront,
  Plane,
  Train,
  Hospital,
} from "lucide-react";

const categories = [
  { name: "All Parking", icon: LayoutGrid },
  { name: "Malls", icon: ShoppingBag },
  { name: "Metro", icon: TrainFront },
  { name: "Airports", icon: Plane },
  { name: "Railway Stations", icon: Train },
  { name: "Hospitals", icon: Hospital },
];

export default function ParkingCategoryFilter({
  selected = "All Parking",
  onChange,
}) {
  const handleCategoryChange = (category) => {
    if (typeof onChange === "function") {
      onChange(category);
    }
  };

  return (
    <div
      className="flex items-center gap-3 overflow-x-auto pb-4"
      role="group"
      aria-label="Filter parking by category"
    >
      {categories.map(({ name, icon: Icon }) => {
        const isActive = selected === name;

        return (
          <button
            key={name}
            type="button"
            onClick={() => handleCategoryChange(name)}
            aria-pressed={isActive}
            className={`
              inline-flex shrink-0 items-center justify-center gap-2
              whitespace-nowrap rounded-full px-5 py-3
              text-sm font-semibold
              transition-all duration-300
              focus-visible:outline focus-visible:outline-2
              focus-visible:outline-offset-2 focus-visible:outline-blue-500
              ${
                isActive
                  ? "bg-[#101827] text-white shadow-lg shadow-gray-900/10"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-blue-500 hover:bg-blue-50/50 hover:text-blue-600"
              }
            `}
          >
            <Icon
              size={17}
              strokeWidth={1.8}
              aria-hidden="true"
            />

            {name}
          </button>
        );
      })}
    </div>
  );
}
