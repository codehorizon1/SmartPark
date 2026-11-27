
import { generateParkingSlots } from "../services/slotAllocation";

/**
 * SmartPark - Multi-Floor Parking Layout
 *
 * Default demo facility: Phoenix Marketcity, Chennai
 * Floors: 3
 * Sections per floor: 4
 * Spaces per floor: 32
 * Total spaces: 96
 *
 * Allocation priority:
 * Floor 1 -> Floor 2 -> Floor 3
 */

const FLOOR_CONFIG = [
  {
    id: "F1",
    name: "Floor 1",
    level: "Ground Floor",
    priority: 1,
    description: "Ground-level parking",
    code: "G",
    occupancyOffset: 0,
  },
  {
    id: "F2",
    name: "Floor 2",
    level: "Level 1",
    priority: 2,
    description: "First-level parking",
    code: "L1",
    occupancyOffset: 2,
  },
  {
    id: "F3",
    name: "Floor 3",
    level: "Basement 1",
    priority: 3,
    description: "Basement parking",
    code: "B1",
    occupancyOffset: 4,
  },
];

const SECTION_NAMES = ["A", "B", "C", "D"];

// ========================================
// CREATE FLOOR
// ========================================

function createFloor(config) {
  const generatedSlots = generateParkingSlots(32);

  const slots = generatedSlots.map((slot, index) => {
    const occupied =
      (index + config.occupancyOffset) % 6 === 0;

    return {
      ...slot,

      id: `${config.code}-${slot.id}`,

      status: occupied ? "occupied" : "available",

      floorId: config.id,
      floorName: config.name,
      level: config.level,
      floorPriority: config.priority,
    };
  });

  const sections = SECTION_NAMES.map((row) => ({
    id: row,
    name: `Section ${row}`,
    description: `${row} parking zone`,
    slots: slots.filter((slot) => slot.row === row),
  }));

  return {
    id: config.id,
    name: config.name,
    level: config.level,
    priority: config.priority,
    description: config.description,

    totalSlots: slots.length,
    sections,
    slots,

    get availableSlots() {
      return slots.filter(
        (slot) => slot.status === "available"
      ).length;
    },

    get occupiedSlots() {
      return slots.filter(
        (slot) => slot.status === "occupied"
      ).length;
    },
  };
}

// ========================================
// CREATE COMPLETE FACILITY LAYOUT
// ========================================

export function createParkingLayout({
  facilityId = "chennai-phoenix",
  facilityName = "Phoenix Marketcity",
  city = "Chennai",
} = {}) {
  const floors = FLOOR_CONFIG
    .map(createFloor)
    .sort((a, b) => a.priority - b.priority);

  const allSlots = floors.flatMap(
    (floor) => floor.slots
  );

  return {
    facilityId,
    facilityName,
    city,

    level: "Multi-level parking",

    floors,
    slots: allSlots,

    // Backward compatibility
    sections: floors[0]?.sections ?? [],

    totalSlots: allSlots.length,

    get availableSlots() {
      return allSlots.filter(
        (slot) => slot.status === "available"
      ).length;
    },

    get occupiedSlots() {
      return allSlots.filter(
        (slot) => slot.status === "occupied"
      ).length;
    },

    getFloor(floorId) {
      return floors.find(
        (floor) => floor.id === floorId
      );
    },
  };
}

// ========================================
// DEFAULT DEMO FACILITY
// ========================================

export const parkingLayout = createParkingLayout();

export default parkingLayout;
