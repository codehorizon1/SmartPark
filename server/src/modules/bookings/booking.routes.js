
import { Router } from "express";
import mongoose from "mongoose";

import Booking from "./booking.model.js";
import Wallet from "../wallet/wallet.model.js";
import WalletTransaction from "../wallet/wallet-transaction.model.js";
import User from "../users/user.model.js";

import { authenticate } from "../../middleware/auth.middleware.js";

import {
  sendBookingConfirmation,
  sendBookingCancellation,
} from "../notifications/email.service.js";

const router = Router();

router.use(authenticate);

// POST /api/bookings
// Create a booking and optionally pay using the wallet
router.post("/", async (req, res) => {
  const {
    facilityId,
    facilityName,
    city,
    address,
    slotId,
    floorName,
    vehicleType,
    startTime,
    endTime,
    durationHours,
    amount,
    paymentMethod = "pay-at-location",
  } = req.body;

  if (
    !facilityId ||
    !facilityName ||
    !city ||
    !slotId ||
    !vehicleType ||
    !startTime ||
    !endTime ||
    durationHours == null ||
    amount == null
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide all required booking details.",
    });
  }

  const start = new Date(startTime);
  const end = new Date(endTime);
  const price = Number(amount);
  const duration = Number(durationHours);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    start <= new Date() ||
    end <= start
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid future booking time.",
    });
  }

  if (
    !Number.isFinite(price) ||
    price <= 0 ||
    !Number.isFinite(duration) ||
    duration < 1
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid booking amount or duration.",
    });
  }

  const allowedVehicles = ["Car", "SUV", "Motorcycle", "EV"];

  if (!allowedVehicles.includes(vehicleType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid vehicle type.",
    });
  }

  if (!["wallet", "pay-at-location"].includes(paymentMethod)) {
    return res.status(400).json({
      success: false,
      message: "Unsupported payment method.",
    });
  }

  const session = await mongoose.startSession();

  try {
    let createdBooking;

    await session.withTransaction(async () => {
      const conflictingBooking = await Booking.findOne({
        facilityId,
        slotId,
        status: "confirmed",
        startTime: { $lt: end },
        endTime: { $gt: start },
      }).session(session);

      if (conflictingBooking) {
        const error = new Error(
          "This parking slot is already booked for that time."
        );
        error.statusCode = 409;
        throw error;
      }

      let paymentStatus = "pending";

      if (paymentMethod === "wallet") {
        const wallet = await Wallet.findOne({
          userId: req.user.userId,
        }).session(session);

        if (!wallet || !wallet.isActive) {
          const error = new Error("Your wallet is unavailable.");
          error.statusCode = 400;
          throw error;
        }

        if (wallet.balance < price) {
          const error = new Error(
            "Insufficient wallet balance. Please add demo credits."
          );
          error.statusCode = 400;
          throw error;
        }

        wallet.balance -= price;
        await wallet.save({ session });

        await WalletTransaction.create(
          [
            {
              userId: req.user.userId,
              walletId: wallet._id,
              type: "debit",
              amount: price,
              description: `Parking payment - ${facilityName}`,
              reference: `BOOKING-${new mongoose.Types.ObjectId()}`,
              status: "completed",
              balanceAfter: wallet.balance,
            },
          ],
          { session }
        );

        paymentStatus = "paid";
      }

      const [booking] = await Booking.create(
        [
          {
            userId: req.user.userId,
            facilityId,
            facilityName,
            city,
            address: address || "",
            slotId,
            floorName: floorName || "",
            vehicleType,
            startTime: start,
            endTime: end,
            durationHours: duration,
            amount: price,
            paymentMethod,
            paymentStatus,
            status: "confirmed",
          },
        ],
        { session }
      );

      createdBooking = booking;
    });

    // Send booking confirmation email
    let emailSent = false;

    try {
      const user = await User.findById(req.user.userId).select("email");

      if (user?.email) {
        await sendBookingConfirmation({
          to: user.email,
          booking: createdBooking,
        });

        emailSent = true;
      }
    } catch (emailError) {
      console.error(
        "Booking confirmation email failed:",
        emailError.message
      );
    }

    return res.status(201).json({
      success: true,
      message:
        paymentMethod === "wallet"
          ? "Booking confirmed. Wallet payment successful."
          : "Parking booked successfully. Payment is pending.",
      booking: createdBooking,
      emailSent,
    });
  } catch (error) {
    console.error("Booking creation error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Unable to create your booking.",
    });
  } finally {
    await session.endSession();
  }
});

// GET /api/bookings
// Retrieve the logged-in user's booking history
router.get("/", async (req, res) => {
  try {
    const bookings = await Booking.find({
      userId: req.user.userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Booking history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve booking history.",
    });
  }
});

// PATCH /api/bookings/:id/cancel
// Cancel booking and refund wallet payments
router.patch("/:id/cancel", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid booking ID.",
    });
  }

  const session = await mongoose.startSession();

  try {
    let cancelledBooking;

    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: req.params.id,
        userId: req.user.userId,
      }).session(session);

      if (!booking) {
        const error = new Error("Booking not found.");
        error.statusCode = 404;
        throw error;
      }

      if (booking.status !== "confirmed") {
        const error = new Error(
          "Only confirmed bookings can be cancelled."
        );
        error.statusCode = 400;
        throw error;
      }

      if (new Date(booking.startTime) <= new Date()) {
        const error = new Error(
          "This booking can no longer be cancelled because its start time has passed."
        );
        error.statusCode = 400;
        throw error;
      }

      // Refund wallet payment
      if (
        booking.paymentMethod === "wallet" &&
        booking.paymentStatus === "paid"
      ) {
        const wallet = await Wallet.findOne({
          userId: req.user.userId,
        }).session(session);

        if (!wallet || !wallet.isActive) {
          const error = new Error(
            "Wallet unavailable. Cancellation could not be completed."
          );
          error.statusCode = 400;
          throw error;
        }

        wallet.balance += booking.amount;
        await wallet.save({ session });

        await WalletTransaction.create(
          [
            {
              userId: req.user.userId,
              walletId: wallet._id,
              type: "refund",
              amount: booking.amount,
              description: `Refund for cancelled booking - ${booking.bookingReference}`,
              reference: `CANCEL-${booking.bookingReference}`,
              status: "completed",
              balanceAfter: wallet.balance,
            },
          ],
          { session }
        );

        booking.paymentStatus = "refunded";
      }

      booking.status = "cancelled";
      booking.cancelledAt = new Date();

      await booking.save({ session });

      cancelledBooking = booking;
    });

    // Send cancellation confirmation email
    let emailSent = false;

    try {
      const user = await User.findById(req.user.userId).select("email");

      if (user?.email) {
        await sendBookingCancellation({
          to: user.email,
          booking: cancelledBooking,
        });

        emailSent = true;
      }
    } catch (emailError) {
      console.error(
        "Booking cancellation email failed:",
        emailError.message
      );
    }

    return res.status(200).json({
      success: true,
      message:
        cancelledBooking.paymentStatus === "refunded"
          ? "Booking cancelled successfully. Wallet refund completed."
          : "Booking cancelled successfully.",
      booking: cancelledBooking,
      emailSent,
    });
  } catch (error) {
    console.error("Booking cancellation error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Unable to cancel your booking.",
    });
  } finally {
    await session.endSession();
  }
});

// GET /api/bookings/:id
// Retrieve one booking belonging to the logged-in user
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID.",
      });
    }

    const booking = await Booking.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    return res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    console.error("Booking retrieval error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve booking.",
    });
  }
});

export default router;
