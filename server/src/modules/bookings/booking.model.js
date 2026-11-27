
import mongoose from "mongoose";
import { randomBytes } from "crypto";

const bookingSchema = new mongoose.Schema(
  {
    // User who owns this booking
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Unique booking reference
    bookingReference: {
      type: String,
      unique: true,
      default: () => `SP-${randomBytes(4).toString("hex").toUpperCase()}`,
    },

    // Parking facility details
    facilityId: {
      type: String,
      required: true,
      trim: true,
    },
    facilityName: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      default: "",
      trim: true,
    },

    // Allocated parking slot
    slotId: {
      type: String,
      required: true,
      trim: true,
    },
    floorName: {
      type: String,
      default: "",
    },

    // Vehicle information
    vehicleType: {
      type: String,
      enum: ["Car", "SUV", "Motorcycle", "EV"],
      required: true,
    },

    // Reservation period
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
      validate: {
        validator(value) {
          return !this.startTime || value > this.startTime;
        },
        message: "End time must be after start time.",
      },
    },

    durationHours: {
      type: Number,
      required: true,
      min: 1,
    },

    // Booking amount
    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Booking and payment status
    status: {
      type: String,
      enum: ["confirmed", "completed", "cancelled"],
      default: "confirmed",
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded", "failed"],
      default: "pending",
    },

    paymentMethod: {
      type: String,
      enum: ["wallet", "online", "pay-at-location"],
      default: "pay-at-location",
    },

    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Efficient booking history queries
bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ facilityId: 1, slotId: 1, startTime: 1, endTime: 1 });

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
