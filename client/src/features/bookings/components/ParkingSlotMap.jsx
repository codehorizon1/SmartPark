
import {
  CarFront,
  Zap,
  Bike,
  CheckCircle2,
  ParkingSquare,
  ArrowDown,
  MapPin,
} from "lucide-react";

import parkingLayout from "../data/parkingLayout";

const vehicleIcons = {
  CAR: CarFront,
  SUV: CarFront,
  EV: Zap,
  BIKE: Bike,
};

const statusStyles = {
  available: {
    container:
      "bg-emerald-50 border-emerald-200",
    text: "text-emerald-700",
    label: "Available",
  },
  occupied: {
    container: "bg-red-50 border-red-200",
    text: "text-red-600",
    label: "Occupied",
  },
  allocated: {
    container:
      "bg-blue-600 border-blue-600 shadow-lg shadow-blue-200",
    text: "text-white",
    label: "Allocated",
  },
};

// ========================================
// PARKING SLOT
// ========================================

function ParkingSlot({ slot, allocatedSlotId }) {
  if (!slot) return null;

  const isAllocated = slot.id === allocatedSlotId;

  const status = isAllocated
    ? "allocated"
    : slot.status;

  const style =
    statusStyles[status] || statusStyles.available;

  const VehicleIcon =
    vehicleIcons[slot.type] || CarFront;

  return (
    <div
      title={`${slot.id} · ${slot.type} · ${style.label}`}
      aria-label={`${slot.id}, ${slot.type}, ${style.label}`}
      className={`
        relative min-w-0 aspect-[0.82]
        rounded-xl border
        flex flex-col items-center justify-center gap-1
        transition-all duration-300
        ${style.container}
        ${
          isAllocated
            ? "ring-2 ring-blue-300 ring-offset-2"
            : ""
        }
      `}
    >
      <VehicleIcon
        size={19}
        strokeWidth={1.8}
        className={style.text}
      />

      <span className={`text-xs font-bold ${style.text}`}>
        {slot.id}
      </span>

      {isAllocated && (
        <CheckCircle2
          size={15}
          className="absolute -top-1.5 -right-1.5 text-white bg-blue-600 rounded-full"
        />
      )}
    </div>
  );
}

// ========================================
// PARKING SLOT MAP
// ========================================

export default function ParkingSlotMap({
  sections,
  allocatedSlotId = null,
  facility = null,
}) {
  const currentSections = Array.isArray(sections)
    ? sections
    : parkingLayout.sections;

  const validSections = currentSections.filter(
    (section) =>
      section &&
      Array.isArray(section.slots)
  );

  const allSlots = validSections.flatMap(
    (section) => section.slots.filter(Boolean)
  );

  // Identify the currently displayed floor
  const currentFloorId =
    allSlots.find((slot) => slot.floorId)?.floorId;

  const currentFloor =
    parkingLayout.floors.find(
      (floor) => floor.id === currentFloorId
    ) || parkingLayout.floors[0];

  // Facility information
  const facilityName =
    facility?.name ||
    parkingLayout.facilityName;

  const city =
    facility?.city ||
    parkingLayout.city;

  // Slot statistics
  const allocatedCount = allSlots.filter(
    (slot) => slot.id === allocatedSlotId
  ).length;

  const occupiedCount = allSlots.filter(
    (slot) =>
      slot.status === "occupied" &&
      slot.id !== allocatedSlotId
  ).length;

  const availableCount = allSlots.filter(
    (slot) =>
      slot.status === "available" &&
      slot.id !== allocatedSlotId
  ).length;

  return (
    <section
      className="w-full bg-white rounded-3xl border border-gray-200 overflow-hidden"
      aria-label="Parking layout"
    >
      {/* Header */}
      <div className="p-6 md:p-8 border-b border-gray-100">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">

          <div>
            <div className="flex items-center gap-2 text-blue-600 text-xs font-bold uppercase tracking-[0.18em]">
              <MapPin size={14} />
              Parking navigation
            </div>

            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight mt-3">
              {facilityName}
            </h2>

            <p className="text-sm text-gray-500 mt-2">
              {city}
              {currentFloor?.level
                ? ` · ${currentFloor.level}`
                : ""}
            </p>
          </div>

          <div className="bg-gray-50 rounded-2xl px-5 py-4">
            <p className="text-xs text-gray-500">
              Spaces on this floor
            </p>

            <p className="text-3xl font-bold mt-1">
              {allSlots.length}
            </p>
          </div>

        </div>

        {/* Current Floor */}
        <div className="mt-6 flex items-center justify-between gap-3">

          <div>
            <p className="text-sm font-semibold text-gray-800">
              {currentFloor?.name || "Parking floor"}
            </p>

            <p className="text-xs text-gray-500 mt-1">
              Automatically allocated parking layout
            </p>
          </div>

          <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-4 py-2 rounded-full">
            {currentFloor?.id || "Floor"}
          </span>

        </div>

        {/* Availability Statistics */}
        <div className="grid grid-cols-3 gap-3 mt-7">

          <div className="bg-emerald-50 rounded-2xl p-4">
            <p className="text-xs text-emerald-700">
              Available
            </p>

            <p className="text-2xl font-bold text-emerald-700 mt-1">
              {availableCount}
            </p>
          </div>

          <div className="bg-red-50 rounded-2xl p-4">
            <p className="text-xs text-red-600">
              Occupied
            </p>

            <p className="text-2xl font-bold text-red-600 mt-1">
              {occupiedCount}
            </p>
          </div>

          <div className="bg-blue-50 rounded-2xl p-4">
            <p className="text-xs text-blue-700">
              Allocated
            </p>

            <p className="text-2xl font-bold text-blue-700 mt-1">
              {allocatedCount}
            </p>
          </div>

        </div>
      </div>

      {/* Parking Layout */}
      <div className="p-5 md:p-8 bg-[#fafbfc]">

        {/* Entrance */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-3 px-7 py-3 bg-gray-900 text-white rounded-full">
            <ArrowDown size={17} />

            <span className="text-xs font-semibold tracking-widest">
              PARKING ENTRANCE
            </span>
          </div>
        </div>

        {/* Sections */}
        {validSections.length > 0 ? (
          <div className="space-y-8">

            {validSections.map((section) => (
              <div
                key={section.id}
                className="bg-white border border-gray-200 rounded-2xl p-4 md:p-6"
              >
                <div className="flex items-center justify-between mb-5">

                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {section.name || `Section ${section.id}`}
                    </h3>

                    <p className="text-xs text-gray-500 mt-1">
                      {section.description || "Parking zone"}
                    </p>
                  </div>

                  <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-3 py-2 rounded-full">
                    {section.slots.length} spaces
                  </span>

                </div>

                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 md:gap-3">

                  {section.slots.map((slot) => (
                    <ParkingSlot
                      key={slot.id}
                      slot={slot}
                      allocatedSlotId={allocatedSlotId}
                    />
                  ))}

                </div>
              </div>
            ))}

          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center">
            <ParkingSquare
              size={32}
              className="mx-auto text-gray-400"
            />

            <p className="font-semibold text-gray-800 mt-4">
              Parking layout unavailable
            </p>

            <p className="text-sm text-gray-500 mt-2">
              No parking sections are configured for this floor.
            </p>
          </div>
        )}

        {/* Driving Aisle */}
        <div className="flex items-center justify-center gap-4 py-7 mt-6 border-y border-dashed border-gray-300">

          <ArrowDown size={17} className="text-gray-400" />

          <span className="text-xs font-semibold tracking-[0.2em] text-gray-400">
            DRIVING AISLE
          </span>

          <ArrowDown size={17} className="text-gray-400" />

        </div>

        {/* Legend */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">

          {[
            {
              color: "bg-emerald-500",
              label: "Available",
            },
            {
              color: "bg-red-500",
              label: "Occupied",
            },
            {
              color: "bg-blue-600",
              label: "Allocated",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2"
            >
              <span
                className={`w-3 h-3 rounded-sm ${item.color}`}
              />

              <span className="text-xs text-gray-600 font-medium">
                {item.label}
              </span>
            </div>
          ))}

        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-5 border-t border-gray-100 flex items-center justify-between gap-3">

        <div className="flex items-center gap-2">
          <ParkingSquare
            size={17}
            className="text-blue-600"
          />

          <span className="text-xs text-gray-500">
            Multi-floor simulated parking layout
          </span>
        </div>

        <span className="text-xs text-gray-400">
          SmartPark
        </span>

      </div>

    </section>
  );
}
