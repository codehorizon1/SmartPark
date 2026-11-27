
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  MapPin,
  CarFront,
  ArrowRight,
  Ticket,
  RefreshCw,
  ParkingSquare,
  CreditCard,
  CheckCircle2,
  XCircle,
  AlertCircle,
  X,
  Loader2,
  ReceiptText,
} from "lucide-react";

import bookingService from "../services/bookingService";
import BookingReceipt from "../components/BookingReceipt";

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "--";

  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const getStatusStyle = (status) => {
  switch (status) {
    case "confirmed":
      return "bg-emerald-50 text-emerald-700";
    case "completed":
      return "bg-blue-50 text-blue-700";
    case "cancelled":
      return "bg-red-50 text-red-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

const getPaymentStyle = (status) => {
  return status === "paid"
    ? "text-emerald-700"
    : status === "refunded"
      ? "text-blue-700"
      : "text-amber-700";
};

function BookingCard({
  booking,
  onCancel,
  cancelling,
  onViewReceipt,
}) {
  const canCancel =
    booking.status === "confirmed" &&
    new Date(booking.startTime) > new Date();

  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Booking reference
          </p>

          <h3 className="mt-1 text-lg font-bold text-[#101827]">
            {booking.bookingReference || "Reference unavailable"}
          </h3>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(
            booking.status
          )}`}
        >
          {booking.status || "Unknown"}
        </span>
      </div>

      <div className="my-5 border-t border-gray-100" />

      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <ParkingSquare size={22} />
        </div>

        <div className="min-w-0">
          <h4 className="text-base font-semibold text-[#101827]">
            {booking.facilityName}
          </h4>

          <p className="mt-1 flex items-start gap-1.5 text-sm text-gray-500">
            <MapPin size={15} className="mt-0.5 shrink-0" />
            {booking.address || booking.city}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs text-gray-400">
            <CalendarDays size={14} />
            Booking date
          </p>
          <p className="mt-1.5 text-sm font-semibold text-gray-800">
            {formatDate(booking.startTime)}
          </p>
        </div>

        <div>
          <p className="flex items-center gap-1.5 text-xs text-gray-400">
            <Clock3 size={14} />
            Time
          </p>
          <p className="mt-1.5 text-sm font-semibold text-gray-800">
            {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
          </p>
        </div>

        <div>
          <p className="flex items-center gap-1.5 text-xs text-gray-400">
            <CarFront size={14} />
            Vehicle
          </p>
          <p className="mt-1.5 text-sm font-semibold text-gray-800">
            {booking.vehicleType || "Not specified"}
          </p>
        </div>

        <div>
          <p className="flex items-center gap-1.5 text-xs text-gray-400">
            <ParkingSquare size={14} />
            Parking slot
          </p>
          <p className="mt-1.5 text-sm font-semibold text-gray-800">
            {booking.slotId || "--"}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-400">Floor</p>
          <p className="mt-1.5 text-sm font-semibold text-gray-800">
            {booking.floorName || "--"}
          </p>
        </div>

        <div>
          <p className="flex items-center gap-1.5 text-xs text-gray-400">
            <CreditCard size={14} />
            Payment
          </p>
          <p
            className={`mt-1.5 text-sm font-semibold capitalize ${getPaymentStyle(
              booking.paymentStatus
            )}`}
          >
            {booking.paymentStatus || "Pending"}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
        <div>
          <p className="text-xs text-gray-400">Total amount</p>
          <p className="mt-1 text-xl font-bold text-[#101827]">
            {formatCurrency(booking.amount)}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-gray-400">Payment method</p>
          <p className="mt-1 text-sm font-semibold capitalize text-gray-700">
            {(booking.paymentMethod || "Not specified").replaceAll("-", " ")}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={() => onViewReceipt(booking)}
          className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
        >
          <ReceiptText size={16} />
          View receipt
        </button>

        {canCancel && (
          <button
            type="button"
            onClick={() => onCancel(booking)}
            disabled={cancelling}
            className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <XCircle size={16} />
            Cancel booking
          </button>
        )}
      </div>
    </article>
  );
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [notice, setNotice] = useState(null);

  const [receiptBooking, setReceiptBooking] = useState(null);

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await bookingService.getBookingHistory();
      setBookings(response.bookings || []);
    } catch (err) {
      console.error("Booking history error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load your bookings. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const filteredBookings = useMemo(() => {
    if (activeFilter === "all") return bookings;

    return bookings.filter((booking) => {
      if (activeFilter === "upcoming") {
        return (
          booking.status === "confirmed" &&
          new Date(booking.endTime) > new Date()
        );
      }

      return booking.status === activeFilter;
    });
  }, [bookings, activeFilter]);

  const stats = useMemo(
    () => ({
      total: bookings.length,
      upcoming: bookings.filter(
        (booking) =>
          booking.status === "confirmed" &&
          new Date(booking.endTime) > new Date()
      ).length,
      completed: bookings.filter(
        (booking) => booking.status === "completed"
      ).length,
    }),
    [bookings]
  );

  const filters = [
    { label: "All bookings", value: "all" },
    { label: "Upcoming", value: "upcoming" },
    { label: "Completed", value: "completed" },
    { label: "Cancelled", value: "cancelled" },
  ];

  const handleCancelBooking = async () => {
    if (!cancelTarget || cancelling) return;

    try {
      setCancelling(true);
      setNotice(null);

      const response = await bookingService.cancelBooking(cancelTarget._id);

      setCancelTarget(null);

      await loadBookings();

      setNotice({
        type: "success",
        message:
          response.message ||
          "Your booking has been cancelled successfully.",
      });
    } catch (err) {
      console.error("Booking cancellation error:", err);

      setNotice({
        type: "error",
        message:
          err.response?.data?.message ||
          "Unable to cancel this booking. Please try again.",
      });
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
        {/* PAGE HEADER */}
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
              Your reservations
            </p>

            <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#101827] sm:text-5xl">
              My Bookings<span className="text-blue-600">.</span>
            </h1>

            <p className="mt-3 text-base text-gray-500">
              Manage your parking reservations in one place.
            </p>
          </div>

          <Link
            to="/booking"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            Find parking
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* NOTIFICATION */}
        {notice && (
          <div
            className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 ${
              notice.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {notice.type === "success" ? (
              <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
            ) : (
              <AlertCircle size={20} className="mt-0.5 shrink-0" />
            )}

            <p className="flex-1 text-sm font-medium">{notice.message}</p>

            <button
              type="button"
              onClick={() => setNotice(null)}
              className="rounded-full p-1 transition hover:bg-black/5"
              aria-label="Dismiss notification"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* STATISTICS */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total bookings
              </p>
              <Ticket size={21} className="text-blue-600" />
            </div>
            <p className="mt-4 text-3xl font-bold text-[#101827]">
              {loading ? "—" : stats.total}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">Upcoming</p>
              <CalendarDays size={21} className="text-emerald-600" />
            </div>
            <p className="mt-4 text-3xl font-bold text-[#101827]">
              {loading ? "—" : stats.upcoming}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">Completed</p>
              <CheckCircle2 size={21} className="text-blue-600" />
            </div>
            <p className="mt-4 text-3xl font-bold text-[#101827]">
              {loading ? "—" : stats.completed}
            </p>
          </div>
        </div>

        {/* BOOKING FILTERS */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-[#101827]">
            Your reservations
          </h2>

          <button
            type="button"
            onClick={loadBookings}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:border-blue-300 hover:text-blue-600 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setActiveFilter(filter.value)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                activeFilter === filter.value
                  ? "bg-[#101827] text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-blue-300"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="mt-8 space-y-4">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl border border-gray-200 bg-white"
              />
            ))}
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <AlertCircle size={30} className="mx-auto text-red-500" />
            <p className="mt-3 font-semibold text-red-700">{error}</p>
            <button
              type="button"
              onClick={loadBookings}
              className="mt-5 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredBookings.length === 0 && (
          <div className="mt-8 rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            {bookings.length === 0 ? (
              <>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <ParkingSquare size={30} />
                </div>

                <h3 className="mt-6 text-xl font-bold text-[#101827]">
                  No bookings yet
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                  Your parking reservations will appear here once you book
                  your first parking space.
                </p>

                <Link
                  to="/booking"
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Explore parking
                  <ArrowRight size={17} />
                </Link>
              </>
            ) : (
              <>
                <XCircle size={32} className="mx-auto text-gray-400" />
                <h3 className="mt-4 text-lg font-bold text-[#101827]">
                  No matching bookings
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Try selecting another booking filter.
                </p>
              </>
            )}
          </div>
        )}

        {/* BOOKING LIST */}
        {!loading && !error && filteredBookings.length > 0 && (
          <div className="mt-6 grid gap-5">
            {filteredBookings.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                onCancel={setCancelTarget}
                cancelling={cancelling}
                onViewReceipt={setReceiptBooking}
              />
            ))}
          </div>
        )}

        <div className="mt-12 flex items-center justify-center gap-2 text-xs text-gray-400">
          <CheckCircle2 size={15} className="text-emerald-600" />
          Your booking information is private to your account.
        </div>
      </div>

      {/* CANCELLATION CONFIRMATION MODAL */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#101827]/50 px-4 py-6 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <XCircle size={25} />
              </div>

              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                disabled={cancelling}
                className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            <h2
              id="cancel-dialog-title"
              className="mt-6 text-2xl font-bold text-[#101827]"
            >
              Cancel this booking?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to cancel your parking reservation at{" "}
              <span className="font-semibold text-gray-800">
                {cancelTarget.facilityName}
              </span>
              ?
            </p>

            <div className="mt-5 rounded-2xl bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Booking reference
              </p>
              <p className="mt-1 font-bold text-[#101827]">
                {cancelTarget.bookingReference}
              </p>
              <p className="mt-3 text-sm text-gray-600">
                {formatDate(cancelTarget.startTime)} ·{" "}
                {formatTime(cancelTarget.startTime)}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#101827]">
                {formatCurrency(cancelTarget.amount)}
              </p>
            </div>

            {cancelTarget.paymentMethod === "wallet" &&
              cancelTarget.paymentStatus === "paid" && (
                <p className="mt-4 text-sm leading-6 text-blue-700">
                  The amount will be returned to your SmartPark wallet after
                  successful cancellation.
                </p>
              )}

            <p className="mt-4 text-xs leading-5 text-gray-400">
              This action cannot be undone. A cancellation confirmation email
              will be sent if the cancellation succeeds.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                disabled={cancelling}
                className="rounded-full border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Keep booking
              </button>

              <button
                type="button"
                onClick={handleCancelBooking}
                disabled={cancelling}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancelling ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  "Yes, cancel booking"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOOKING RECEIPT MODAL */}
      {receiptBooking && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-[#101827]/60 px-4 py-8 backdrop-blur-sm">
          <div className="mx-auto max-w-3xl">
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                onClick={() => setReceiptBooking(null)}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow transition hover:bg-gray-100"
              >
                <X size={16} />
                Close receipt
              </button>
            </div>

            <BookingReceipt booking={receiptBooking} />
          </div>
        </div>
      )}
    </div>
  );
}
