
/**
 * SmartPark - Intelligent Parking Allocation Engine
 *
 * Allocation priority:
 * 1. Lowest floor first
 * 2. Section A, B, C, D
 * 3. Lowest available slot number
 *
 * Validation:
 * - Vehicle compatibility
 * - Sensor occupancy
 * - Booking date and time
 * - Existing reservation conflicts
 * - Facility-specific reservations
 */

const VEHICLE_SLOT_COMPATIBILITY = {
  Car: ["CAR", "EV"],
  SUV: ["SUV"],
  Motorcycle: ["BIKE"],
  EV: ["EV"],
};

// ========================================
// TIME OVERLAP CHECK
// ========================================

function isTimeOverlapping(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

// ========================================
// GENERATE SIMULATED PARKING SPACES
// ========================================

export function generateParkingSlots(totalSlots = 32) {
  const slots = [];

  const safeTotal = Math.max(
    0,
    Math.floor(Number(totalSlots) || 0)
  );

  for (let index = 0; index < safeTotal; index++) {
    const row = String.fromCharCode(
      65 + Math.floor(index / 8)
    );

    const number = (index % 8) + 1;

    let type = "CAR";

    if (index % 11 === 0) {
      type = "EV";
    } else if (index % 7 === 0) {
      type = "SUV";
    } else if (index % 5 === 0) {
      type = "BIKE";
    }

    // Simulated sensor occupancy
    const occupied = index % 6 === 0;

    slots.push({
      id: `${row}${String(number).padStart(2, "0")}`,
      row,
      number,
      type,
      status: occupied ? "occupied" : "available",
      reservations: [],
    });
  }

  return slots;
}

// ========================================
// BOOKING TIME VALIDATION
// ========================================

function validateBookingTime(startTime, endTime) {
  const start = new Date(startTime);
  const end = new Date(endTime);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    return {
      valid: false,
      message: "Please provide valid booking dates and times.",
    };
  }

  if (start.getTime() <= Date.now()) {
    return {
      valid: false,
      message: "Booking arrival time must be in the future.",
    };
  }

  if (start.getTime() >= end.getTime()) {
    return {
      valid: false,
      message: "Departure must be after arrival.",
    };
  }

  return {
    valid: true,
    start,
    end,
  };
}

// ========================================
// SLOT SORTING
// ========================================

function compareSlots(a, b) {
  const floorA = Number(a.floorPriority ?? 1);
  const floorB = Number(b.floorPriority ?? 1);

  if (floorA !== floorB) {
    return floorA - floorB;
  }

  const rowA = String(a.row ?? "");
  const rowB = String(b.row ?? "");

  const rowComparison = rowA.localeCompare(rowB);

  if (rowComparison !== 0) {
    return rowComparison;
  }

  return Number(a.number ?? 0) - Number(b.number ?? 0);
}

// ========================================
// RESERVATION VALIDATION
// ========================================

function hasReservationConflict({
  slot,
  reservations,
  startTime,
  endTime,
  facilityId,
}) {
  const slotReservations = [
    ...(Array.isArray(slot.reservations)
      ? slot.reservations
      : []),

    ...reservations.filter(
      (reservation) =>
        reservation.slotId === slot.id &&
        (
          !facilityId ||
          !reservation.facilityId ||
          reservation.facilityId === facilityId
        )
    ),
  ];

  return slotReservations.some((reservation) => {
    const existingStart = new Date(
      reservation.startTime
    ).getTime();

    const existingEnd = new Date(
      reservation.endTime
    ).getTime();

    if (
      !Number.isFinite(existingStart) ||
      !Number.isFinite(existingEnd) ||
      existingStart >= existingEnd
    ) {
      return false;
    }

    return isTimeOverlapping(
      startTime,
      endTime,
      existingStart,
      existingEnd
    );
  });
}

// ========================================
// MAIN AUTOMATIC ALLOCATION FUNCTION
// ========================================

export function allocateParkingSlot({
  slots,
  vehicleType,
  startTime,
  endTime,
  reservations = [],
  facilityId,
}) {
  // Validate parking spaces
  if (!Array.isArray(slots) || slots.length === 0) {
    return {
      success: false,
      reason: "NO_PARKING_SLOTS",
      message: "No parking spaces are configured.",
    };
  }

  // Validate vehicle
  const compatibleTypes =
    VEHICLE_SLOT_COMPATIBILITY[vehicleType];

  if (!compatibleTypes) {
    return {
      success: false,
      reason: "INVALID_VEHICLE_TYPE",
      message: "Unsupported vehicle type.",
    };
  }

  // Validate reservation time
  const timeValidation = validateBookingTime(
    startTime,
    endTime
  );

  if (!timeValidation.valid) {
    return {
      success: false,
      reason: "INVALID_TIME_RANGE",
      message: timeValidation.message,
    };
  }

  const { start, end } = timeValidation;

  // Normalize reservation collection
  const safeReservations = Array.isArray(reservations)
    ? reservations
    : [];

  // Ignore malformed slots and sort valid ones
  const sortedSlots = slots
    .filter(
      (slot) =>
        slot &&
        typeof slot.id === "string" &&
        typeof slot.type === "string"
    )
    .sort(compareSlots);

  // ========================================
  // SEARCH FOR FIRST SUITABLE PARKING SPACE
  // ========================================

  for (const slot of sortedSlots) {
    // Vehicle compatibility
    if (!compatibleTypes.includes(slot.type)) {
      continue;
    }

    // Sensor occupancy
    if (slot.status !== "available") {
      continue;
    }

    // Existing reservation conflict
    const conflict = hasReservationConflict({
      slot,
      reservations: safeReservations,
      startTime: start.getTime(),
      endTime: end.getTime(),
      facilityId,
    });

    if (conflict) {
      continue;
    }

    // ========================================
    // SUCCESSFUL ALLOCATION
    // ========================================

    return {
      success: true,

      slot: {
        id: slot.id,
        row: slot.row,
        number: slot.number,
        type: slot.type,

        floorId: slot.floorId ?? null,
        floorName: slot.floorName ?? "Floor 1",
        level: slot.level ?? "Ground Floor",
        floorPriority: slot.floorPriority ?? 1,
      },

      message: `Parking slot ${slot.id} allocated successfully on ${slot.floorName ?? "Floor 1"}.`,
    };
  }

  // ========================================
  // NO COMPATIBLE SLOT AVAILABLE
  // ========================================

  return {
    success: false,
    reason: "NO_COMPATIBLE_SLOTS",
    message:
      "No compatible parking spaces are available across the parking floors for this time.",
  };
}
