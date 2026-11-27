
import { useEffect, useMemo, useState } from "react";
import {
  MapPin,
  CalendarDays,
  Clock,
  CarFront,
  Bike,
  Zap,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Wallet,
  Banknote,
} from "lucide-react";

import walletService from "../../../wallet/services/walletService";

const vehicleOptions = [
  {
    value: "Car",
    label: "Car",
    description: "Standard car",
    icon: CarFront,
  },
  {
    value: "SUV",
    label: "SUV",
    description: "Large vehicle",
    icon: CarFront,
  },
  {
    value: "Motorcycle",
    label: "Bike",
    description: "Two wheeler",
    icon: Bike,
  },
  {
    value: "EV",
    label: "Electric",
    description: "Electric vehicle",
    icon: Zap,
  },
];

// DATE AND TIME HELPERS

function formatLocalDateTime(date) {
  const pad = (value) => String(value).padStart(2, "0");

  return {
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}

function addHours(date, hours) {
  const result = new Date(date.getTime() + hours * 60 * 60 * 1000);
  return formatLocalDateTime(result);
}

function createDateTime(date, time) {
  if (!date || !time) return null;

  const result = new Date(`${date}T${time}`);

  return Number.isNaN(result.getTime()) ? null : result;
}

function getToday() {
  return formatLocalDateTime(new Date()).date;
}

// BOOKING FORM

export default function BookingForm({
  facility,
  onSubmit,
  loading = false,
}) {
  // INITIAL ARRIVAL AND DEPARTURE

  const [initialValues] = useState(() => {
    const arrival = new Date(Date.now() + 60 * 60 * 1000);
    const departure = addHours(arrival, 2);

    return {
      arrival: formatLocalDateTime(arrival),
      departure,
    };
  });

  const [vehicleType, setVehicleType] = useState("Car");

  const [arrivalDate, setArrivalDate] = useState(
    initialValues.arrival.date
  );

  const [arrivalTime, setArrivalTime] = useState(
    initialValues.arrival.time
  );

  const [departureDate, setDepartureDate] = useState(
    initialValues.departure.date
  );

  const [departureTime, setDepartureTime] = useState(
    initialValues.departure.time
  );

  const [paymentMethod, setPaymentMethod] = useState("pay-at-location");

  const [walletBalance, setWalletBalance] = useState(null);
  const [walletLoading, setWalletLoading] = useState(true);

  const [error, setError] = useState("");

  // LOAD WALLET BALANCE

  useEffect(() => {
    let active = true;

    walletService
      .getWallet()
      .then((response) => {
        if (!active) return;

        const wallet = response.wallet || response;

        setWalletBalance(Number(wallet.balance || 0));
      })
      .catch((error) => {
        console.error("Wallet balance error:", error);

        if (active) {
          setWalletBalance(null);
        }
      })
      .finally(() => {
        if (active) {
          setWalletLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // CURRENT DATE AND TIME

  const today = getToday();
  const currentTime = formatLocalDateTime(new Date()).time;

  const isArrivalToday = arrivalDate === today;
  const isDepartureSameDay = departureDate === arrivalDate;

  // DATE-TIME VALUES

  const arrivalDateTime = useMemo(
    () => createDateTime(arrivalDate, arrivalTime),
    [arrivalDate, arrivalTime]
  );

  const departureDateTime = useMemo(
    () => createDateTime(departureDate, departureTime),
    [departureDate, departureTime]
  );

  // HOURLY RATE

  const hourlyRate = useMemo(() => {
    const rate = Number(facility?.pricePerHour ?? 40);

    return Number.isFinite(rate) && rate >= 0 ? rate : 40;
  }, [facility]);

  // BOOKING DURATION

  const bookingDuration = useMemo(() => {
    if (
      !arrivalDateTime ||
      !departureDateTime ||
      departureDateTime <= arrivalDateTime
    ) {
      return 0;
    }

    const durationMilliseconds =
      departureDateTime.getTime() - arrivalDateTime.getTime();

    return Math.ceil(
      durationMilliseconds / (1000 * 60 * 60)
    );
  }, [arrivalDateTime, departureDateTime]);

  // PRICE CALCULATION

  const estimatedPrice = bookingDuration * hourlyRate;

  // VALIDATION

  const validationMessage = useMemo(() => {
    if (!facility) {
      return "Please select a parking facility.";
    }

    if (!arrivalDate || !arrivalTime || !departureDate || !departureTime) {
      return "Please complete all date and time fields.";
    }

    if (!arrivalDateTime || !departureDateTime) {
      return "Please enter valid booking dates and times.";
    }

    const now = Date.now();

    if (arrivalDateTime.getTime() <= now) {
      return "Arrival time must be in the future.";
    }

    if (departureDateTime.getTime() <= arrivalDateTime.getTime()) {
      return "Departure must be after arrival.";
    }

    if (paymentMethod === "wallet" && walletLoading) {
      return "Checking your wallet balance. Please wait.";
    }

    if (paymentMethod === "wallet" && walletBalance === null) {
      return "Unable to verify wallet balance. Please refresh and try again.";
    }

    if (
      paymentMethod === "wallet" &&
      walletBalance < estimatedPrice
    ) {
      return "Insufficient wallet balance. Please add money or choose Pay At Location.";
    }

    return "";
  }, [
    facility,
    arrivalDate,
    arrivalTime,
    departureDate,
    departureTime,
    arrivalDateTime,
    departureDateTime,
    paymentMethod,
    walletBalance,
    walletLoading,
    estimatedPrice,
  ]);

  // ARRIVAL HANDLER

  const updateArrival = (newDate, newTime) => {
    const nextDate = newDate ?? arrivalDate;
    const nextTime = newTime ?? arrivalTime;

    setArrivalDate(nextDate);
    setArrivalTime(nextTime);
    setError("");

    const newArrival = createDateTime(nextDate, nextTime);

    const currentDeparture = createDateTime(
      departureDate,
      departureTime
    );

    if (
      newArrival &&
      (!currentDeparture || currentDeparture <= newArrival)
    ) {
      const suggestedDeparture = addHours(newArrival, 2);

      setDepartureDate(suggestedDeparture.date);
      setDepartureTime(suggestedDeparture.time);
    }
  };

  const handleArrivalDateChange = (event) => {
    updateArrival(event.target.value, arrivalTime);
  };

  const handleArrivalTimeChange = (event) => {
    updateArrival(arrivalDate, event.target.value);
  };

  // DEPARTURE HANDLERS

  const handleDepartureDateChange = (event) => {
    const newDate = event.target.value;

    setDepartureDate(newDate);
    setError("");

    const newDeparture = createDateTime(
      newDate,
      departureTime
    );

    if (
      newDeparture &&
      arrivalDateTime &&
      newDeparture <= arrivalDateTime
    ) {
      const suggestedDeparture = addHours(arrivalDateTime, 2);

      setDepartureDate(suggestedDeparture.date);
      setDepartureTime(suggestedDeparture.time);
    }
  };

  const handleDepartureTimeChange = (event) => {
    setDepartureTime(event.target.value);
    setError("");
  };

  // VEHICLE SELECTION

  const handleVehicleChange = (value) => {
    setVehicleType(value);
    setError("");
  };

  // PAYMENT SELECTION

  const handlePaymentChange = (method) => {
    setPaymentMethod(method);
    setError("");
  };

  // SUBMIT BOOKING

  const handleSubmit = (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    if (typeof onSubmit !== "function") {
      setError("Booking service is not connected yet.");
      return;
    }

    onSubmit({
      facilityId: facility.id,
      facilityName: facility.name,
      vehicleType,
      startTime: arrivalDateTime.toISOString(),
      endTime: departureDateTime.toISOString(),
      estimatedPrice,
      durationHours: bookingDuration,
      paymentMethod,
    });
  };

  // INPUT STYLES

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-[#F8F9FB] px-4 py-3.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60";

  const displayedError = error || validationMessage;

  return (
    <section className="w-full overflow-hidden rounded-3xl border border-gray-200 bg-white">

      {/* HEADER */}

      <div className="border-b border-gray-100 p-6 md:p-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
          <Sparkles size={15} />
          Reserve your space
        </div>

        <h2 className="mt-4 text-3xl font-semibold tracking-tight">
          Plan your parking.
        </h2>

        <p className="mt-3 text-sm text-gray-500">
          Tell us about your journey. We'll find the right
          parking space for you.
        </p>

        {/* SELECTED FACILITY */}

        {facility && (
          <div className="mt-7 flex items-center gap-3 rounded-2xl bg-blue-50 p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white">
              <MapPin className="text-blue-600" size={21} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-gray-500">
                Selected facility
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {facility.name}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {facility.address || "Address unavailable"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* BOOKING FORM */}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-8 p-6 md:p-8"
      >

        {/* VEHICLE SELECTION */}

        <div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">
              Choose your vehicle
            </h3>

            <span className="text-xs text-gray-400">
              Select one
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {vehicleOptions.map((vehicle) => {
              const Icon = vehicle.icon;
              const active = vehicleType === vehicle.value;

              return (
                <button
                  key={vehicle.value}
                  type="button"
                  onClick={() => handleVehicleChange(vehicle.value)}
                  aria-pressed={active}
                  disabled={loading}
                  className={`rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                    active
                      ? "border-blue-600 bg-blue-50 ring-2 ring-blue-600/10"
                      : "border-gray-200 bg-white hover:border-gray-400"
                  }`}
                >
                  <Icon
                    size={23}
                    className={active ? "text-blue-600" : "text-gray-500"}
                  />

                  <p className="mt-4 text-sm font-semibold">
                    {vehicle.label}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {vehicle.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* ARRIVAL DETAILS */}

        <div>
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays size={18} className="text-blue-600" />

            <h3 className="font-semibold">
              Arrival details
            </h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="arrival-date"
                className="mb-2 block text-sm text-gray-600"
              >
                Arrival date
              </label>

              <input
                id="arrival-date"
                type="date"
                required
                min={today}
                value={arrivalDate}
                onChange={handleArrivalDateChange}
                disabled={loading}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="arrival-time"
                className="mb-2 block text-sm text-gray-600"
              >
                Arrival time
              </label>

              <input
                id="arrival-time"
                type="time"
                required
                min={isArrivalToday ? currentTime : undefined}
                value={arrivalTime}
                onChange={handleArrivalTimeChange}
                disabled={loading}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* DEPARTURE DETAILS */}

        <div>
          <div className="mb-4 flex items-center gap-2">
            <Clock size={18} className="text-blue-600" />

            <h3 className="font-semibold">
              Departure details
            </h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="departure-date"
                className="mb-2 block text-sm text-gray-600"
              >
                Departure date
              </label>

              <input
                id="departure-date"
                type="date"
                required
                min={arrivalDate || today}
                value={departureDate}
                onChange={handleDepartureDateChange}
                disabled={loading}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="departure-time"
                className="mb-2 block text-sm text-gray-600"
              >
                Departure time
              </label>

              <input
                id="departure-time"
                type="time"
                required
                min={
                  isDepartureSameDay
                    ? arrivalTime
                    : undefined
                }
                value={departureTime}
                onChange={handleDepartureTimeChange}
                disabled={loading}
                className={inputClass}
              />
            </div>
          </div>

          <p className="mt-3 text-xs text-gray-400">
            Overnight parking is supported. Select a later departure
            date when needed.
          </p>
        </div>

        {/* PAYMENT METHOD */}

        <div>
          <div className="mb-4">
            <h3 className="font-semibold text-gray-900">
              Choose payment method
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Select how you want to pay for your parking.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">

            {/* SMARTPARK WALLET */}

            <button
              type="button"
              onClick={() => handlePaymentChange("wallet")}
              disabled={loading || walletLoading || walletBalance === null}
              aria-pressed={paymentMethod === "wallet"}
              className={`rounded-2xl border p-5 text-left transition ${
                paymentMethod === "wallet"
                  ? "border-blue-600 bg-blue-50 ring-2 ring-blue-600/10"
                  : "border-gray-200 hover:border-gray-400"
              } disabled:cursor-not-allowed disabled:opacity-60`}
            >
              <Wallet size={23} className="mb-3 text-blue-600" />

              <p className="font-semibold text-gray-900">
                SmartPark Wallet
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {walletLoading
                  ? "Checking balance..."
                  : walletBalance === null
                    ? "Balance unavailable"
                    : `Available: ₹${walletBalance.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}`}
              </p>

              {paymentMethod === "wallet" && (
                <p className="mt-3 text-xs font-semibold text-blue-600">
                  ✓ Selected
                </p>
              )}
            </button>

            {/* PAY AT LOCATION */}

            <button
              type="button"
              onClick={() => handlePaymentChange("pay-at-location")}
              disabled={loading}
              aria-pressed={paymentMethod === "pay-at-location"}
              className={`rounded-2xl border p-5 text-left transition ${
                paymentMethod === "pay-at-location"
                  ? "border-blue-600 bg-blue-50 ring-2 ring-blue-600/10"
                  : "border-gray-200 hover:border-gray-400"
              }`}
            >
              <Banknote size={23} className="mb-3 text-green-600" />

              <p className="font-semibold text-gray-900">
                Pay At Location
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Pay when you arrive at the parking facility.
              </p>

              {paymentMethod === "pay-at-location" && (
                <p className="mt-3 text-xs font-semibold text-blue-600">
                  ✓ Selected
                </p>
              )}
            </button>
          </div>

          {paymentMethod === "wallet" && walletBalance !== null && (
            <div className="mt-3 rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
              <div className="flex justify-between gap-3">
                <span>Wallet balance</span>
                <strong>
                  ₹{walletBalance.toLocaleString("en-IN")}
                </strong>
              </div>

              <div className="mt-2 flex justify-between gap-3">
                <span>Parking charges</span>
                <strong>
                  ₹{estimatedPrice.toLocaleString("en-IN")}
                </strong>
              </div>

              <div className="mt-3 flex justify-between gap-3 border-t border-blue-200 pt-3 font-semibold">
                <span>Balance after payment</span>
                <span>
                  ₹{Math.max(0, walletBalance - estimatedPrice).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* PRICE ESTIMATE */}

        <div className="rounded-2xl bg-[#F8F9FB] p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-500">
                Estimated parking charges
              </p>

              <p className="mt-1 text-xs text-gray-400">
                ₹{hourlyRate} per hour · {bookingDuration} hours
              </p>
            </div>

            <p className="text-2xl font-bold text-gray-900">
              ₹{estimatedPrice.toLocaleString("en-IN")}
            </p>
          </div>

          <p className="mt-3 text-xs text-gray-400">
            Partial hours are rounded up. Final charges may differ
            based on the facility's pricing rules.
          </p>
        </div>

        {/* VALIDATION ERROR */}

        {displayedError && (
          <div
            role="alert"
            aria-live="polite"
            className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600"
          >
            {displayedError}
          </div>
        )}

        {/* SUBMIT */}

        <button
          type="submit"
          disabled={loading || Boolean(validationMessage)}
          className="flex w-full items-center justify-center gap-3 rounded-full bg-blue-600 py-4 font-semibold text-white transition-all duration-200 hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {loading
            ? "Finding your parking..."
            : paymentMethod === "wallet"
              ? "Book & Pay with Wallet"
              : "Find my parking"}

          {!loading && <ArrowRight size={19} />}
        </button>

        <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
          <ShieldCheck size={15} />
          Secure booking · Automatic slot allocation
        </div>
      </form>
    </section>
  );
}
