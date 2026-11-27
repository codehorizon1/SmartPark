
import {
  Printer,
  CheckCircle2,
  MapPin,
  CalendarDays,
  Clock3,
  CarFront,
  ParkingSquare,
  CreditCard,
} from "lucide-react";

const formatDate = (value) => {
  if (!value) return "--";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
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

const escapeHTML = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

export default function BookingReceipt({ booking }) {
  if (!booking) return null;

  const statusColors = {
    confirmed: "#059669",
    completed: "#2563eb",
    cancelled: "#dc2626",
  };

  const detail = (label, value, icon) => `
    <div class="detail">
      <div class="detail-label">
        <span class="detail-icon">${icon}</span>
        ${escapeHTML(label)}
      </div>
      <div class="detail-value">${escapeHTML(value)}</div>
    </div>
  `;

  const calendarIcon = `
    <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>
  `;

  const clockIcon = `
    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
  `;

  const parkingIcon = `
    <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M10 17V7h4a3 3 0 0 1 0 6h-4"/></svg>
  `;

  const carIcon = `
    <svg viewBox="0 0 24 24"><path d="m5 11 2-5h10l2 5M3 11h18v8H3zM5 19v2m14-2v2M6 15h.01M18 15h.01"/></svg>
  `;

  const mapIcon = `
    <svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
  `;

  const cardIcon = `
    <svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>
  `;

  const printHTML = () => {
    const status = booking.status || "unknown";
    const statusColor = statusColors[status] || "#64748b";

    const facility = escapeHTML(booking.facilityName || "Parking facility");
    const address = escapeHTML(booking.address || booking.city || "Address unavailable");
    const reference = escapeHTML(booking.bookingReference || "SmartPark Reservation");
    const paymentMethod = escapeHTML(
      (booking.paymentMethod || "Not specified").replaceAll("-", " ")
    );
    const paymentStatus = escapeHTML(booking.paymentStatus || "Pending");

    const details = [
      detail("Parking date", formatDate(booking.startTime), calendarIcon),
      detail(
        "Parking time",
        `${formatTime(booking.startTime)} – ${formatTime(booking.endTime)}`,
        clockIcon
      ),
      detail("Parking slot", booking.slotId || "--", parkingIcon),
      detail("Floor", booking.floorName || "--", parkingIcon),
      detail("Vehicle type", booking.vehicleType || "--", carIcon),
      detail("Duration", `${booking.durationHours || "--"} hours`, clockIcon),
    ].join("");

    const amount = escapeHTML(formatCurrency(booking.amount));

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>SmartPark Booking Receipt - ${reference}</title>

        <style>
          @page {
            size: A4 portrait;
            margin: 0;
          }

          * {
            box-sizing: border-box;
          }

          html, body {
            margin: 0;
            padding: 0;
            background: #f3f4f6;
            color: #101827;
            font-family: Arial, Helvetica, sans-serif;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .page {
            width: 210mm;
            height: 297mm;
            padding: 11mm 12mm;
            margin: 0 auto;
            background: #fff;
            overflow: hidden;
          }

          .receipt {
            width: 100%;
            min-height: 100%;
            background: #fff;
            border: 1px solid #e5e7eb;
            border-radius: 11px;
            padding: 7mm 6mm;
          }

          .header {
            background: #101827;
            color: #fff;
            padding: 8mm 7mm;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }

          .brand {
            font-size: 23px;
            font-weight: 800;
            letter-spacing: -1px;
          }

          .brand-dot {
            color: #2563eb;
          }

          .tagline {
            margin-top: 5px;
            font-size: 13px;
            color: #d1d5db;
          }

          .receipt-title {
            text-align: right;
          }

          .receipt-title-label {
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 2px;
            color: #9ca3af;
          }

          .reference {
            margin-top: 5px;
            font-size: 14px;
            font-weight: 700;
          }

          .status-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8mm 0 6mm;
            border-bottom: 1px solid #edf0f4;
          }

          .section-label {
            color: #5b616b;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: .7px;
          }

          .status {
            display: flex;
            align-items: center;
            gap: 9px;
            margin-top: 10px;
            font-size: 13px;
            font-weight: 700;
            color: ${statusColor};
            text-transform: capitalize;
          }

          .check {
            width: 19px;
            height: 19px;
            border: 2px solid ${statusColor};
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
          }

          .booking-date {
            text-align: right;
            font-size: 12px;
            color: #6b7280;
          }

          .booking-date strong {
            display: block;
            margin-top: 4px;
            font-size: 14px;
            color: #263244;
          }

          .facility {
            padding: 6mm 0 5mm;
          }

          .facility-name {
            margin-top: 5px;
            font-size: 21px;
            font-weight: 800;
            letter-spacing: -.4px;
          }

          .address {
            display: flex;
            align-items: center;
            gap: 7px;
            margin-top: 6px;
            font-size: 14px;
            color: #374151;
          }

          .address svg {
            width: 17px;
            height: 17px;
            stroke: #2563eb;
            fill: none;
            stroke-width: 2;
          }

          .details-panel {
            border: 1px solid #edf0f4;
            border-radius: 20px;
            padding: 6mm 5mm;
            margin-bottom: 6mm;
          }

          .panel-title {
            font-size: 14px;
            font-weight: 700;
            margin-bottom: 5mm;
          }

          .details-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            column-gap: 8mm;
            row-gap: 4mm;
          }

          .detail-label {
            display: flex;
            align-items: center;
            gap: 8px;
            color: #6b7280;
            font-size: 12px;
          }

          .detail-icon svg {
            width: 16px;
            height: 16px;
            stroke: #2563eb;
            fill: none;
            stroke-width: 2;
            stroke-linecap: round;
            stroke-linejoin: round;
          }

          .detail-value {
            margin-top: 4px;
            font-size: 14px;
            font-weight: 700;
            color: #273244;
          }

          .payment-title {
            font-size: 14px;
            font-weight: 700;
            margin-bottom: 5mm;
          }

          .payment-method {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-bottom: 4mm;
            border-bottom: 1px solid #edf0f4;
            font-size: 14px;
          }

          .payment-label {
            display: flex;
            align-items: center;
            gap: 9px;
            color: #374151;
          }

          .payment-label svg {
            width: 17px;
            height: 17px;
            stroke: #64748b;
            fill: none;
            stroke-width: 2;
          }

          .payment-value {
            font-weight: 700;
            text-transform: capitalize;
          }

          .total {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-top: 4mm;
          }

          .total-label {
            font-size: 14px;
            font-weight: 700;
          }

          .payment-status {
            margin-top: 4px;
            font-size: 12px;
            color: #6b7280;
            text-transform: capitalize;
          }

          .amount {
            font-size: 26px;
            font-weight: 800;
          }

          .footer {
            margin-top: 7mm;
            border-top: 1px dashed #dfe3e8;
            padding-top: 6mm;
            text-align: center;
          }

          .thank-you {
            font-size: 15px;
            font-weight: 700;
          }

          .footer-copy {
            margin-top: 6px;
            font-size: 12px;
            line-height: 1.6;
            color: #374151;
          }

          .copyright {
            margin-top: 5px;
            font-size: 12px;
            color: #6b7280;
          }

          @media print {
            html, body {
              width: 210mm;
              height: 297mm;
              background: #fff;
            }

            .page {
              margin: 0;
              box-shadow: none;
              page-break-after: avoid;
            }
          }
        </style>
      </head>

      <body>
        <main class="page">
          <article class="receipt">
            <header class="header">
              <div>
                <div class="brand">SmartPark<span class="brand-dot">.</span></div>
                <div class="tagline">Your parking, simplified.</div>
              </div>

              <div class="receipt-title">
                <div class="receipt-title-label">BOOKING RECEIPT</div>
                <div class="reference">${reference}</div>
              </div>
            </header>

            <section class="status-row">
              <div>
                <div class="section-label">RESERVATION STATUS</div>
                <div class="status">
                  <span class="check">${status === "confirmed" ? "✓" : "•"}</span>
                  ${escapeHTML(status)}
                </div>
              </div>

              <div class="booking-date">
                Booking date
                <strong>${escapeHTML(formatDate(booking.createdAt))}</strong>
              </div>
            </section>

            <section class="facility">
              <div class="section-label">PARKING FACILITY</div>
              <div class="facility-name">${facility}</div>
              <div class="address">
                ${mapIcon}
                ${address}
              </div>
            </section>

            <section class="details-panel">
              <div class="panel-title">Reservation details</div>
              <div class="details-grid">${details}</div>
            </section>

            <section>
              <div class="payment-title">Payment summary</div>

              <div class="payment-method">
                <div class="payment-label">
                  ${cardIcon}
                  Payment method
                </div>
                <div class="payment-value">${paymentMethod}</div>
              </div>

              <div class="total">
                <div>
                  <div class="total-label">Total amount</div>
                  <div class="payment-status">Payment Status: ${paymentStatus}</div>
                </div>
                <div class="amount">${amount}</div>
              </div>
            </section>

            <footer class="footer">
              <div class="thank-you">Thank you for choosing SmartPark.</div>
              <div class="footer-copy">
                Please keep this receipt for your records. Present your booking reference when you arrive at the parking facility.
              </div>
              <div class="copyright">
                © 2026 SmartPark. Designed for smarter mobility.
              </div>
            </footer>
          </article>
        </main>
      </body>
      </html>
    `;

    const printWindow = window.open("", "_blank", "width=900,height=700");

    if (!printWindow) {
      alert("Please allow pop-ups to print your receipt.");
      return;
    }

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
    };
  };

  return (
    <section
      id="smartpark-receipt"
      className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="bg-[#101827] px-6 py-7 text-white sm:px-9">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              SmartPark<span className="text-blue-400">.</span>
            </h2>
            <p className="mt-1 text-sm text-gray-300">
              Your parking, simplified.
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
              Booking receipt
            </p>
            <p className="mt-1 text-sm font-semibold text-white">
              {booking.bookingReference || "SmartPark Reservation"}
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Reservation status
            </p>
            <div className="mt-2 flex items-center gap-2">
              <CheckCircle2 size={19} className="text-emerald-600" />
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">
                {booking.status || "Unknown"}
              </span>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs text-gray-400">Booking date</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">
              {formatDate(booking.createdAt)}
            </p>
          </div>
        </div>

        <div className="py-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Parking facility
          </p>
          <h3 className="mt-2 text-xl font-bold text-[#101827]">
            {booking.facilityName || "Parking facility"}
          </h3>
          <p className="mt-2 flex items-start gap-2 text-sm text-gray-500">
            <MapPin size={16} className="mt-0.5 shrink-0 text-blue-600" />
            {booking.address || booking.city || "Address unavailable"}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-gray-50 p-5 sm:p-6">
          <h4 className="text-sm font-bold text-[#101827]">
            Reservation details
          </h4>

          <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-4">
            <Detail icon={<CalendarDays size={17} />} label="Parking date" value={formatDate(booking.startTime)} />
            <Detail icon={<Clock3 size={17} />} label="Parking time" value={`${formatTime(booking.startTime)} – ${formatTime(booking.endTime)}`} />
            <Detail icon={<ParkingSquare size={17} />} label="Parking slot" value={booking.slotId || "--"} />
            <Detail icon={<ParkingSquare size={17} />} label="Floor" value={booking.floorName || "--"} />
            <Detail icon={<CarFront size={17} />} label="Vehicle type" value={booking.vehicleType || "--"} />
            <Detail icon={<Clock3 size={17} />} label="Duration" value={`${booking.durationHours || "--"} hours`} />
          </div>
        </div>

        <div className="mt-5">
          <h4 className="text-sm font-bold text-[#101827]">
            Payment summary
          </h4>

          <div className="mt-3 flex items-center justify-between gap-4 border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <CreditCard size={17} />
              Payment method
            </div>
            <p className="text-sm font-semibold capitalize text-gray-800">
              {(booking.paymentMethod || "Not specified").replaceAll("-", " ")}
            </p>
          </div>

          <div className="mt-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#101827]">Total amount</p>
              <p className="mt-1 text-xs capitalize text-gray-400">
                Payment status: {booking.paymentStatus || "Pending"}
              </p>
            </div>
            <p className="text-2xl font-bold text-[#101827]">
              {formatCurrency(booking.amount)}
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-dashed border-gray-200 pt-5 text-center">
          <p className="text-sm font-semibold text-[#101827]">
            Thank you for choosing SmartPark.
          </p>
          <p className="mt-2 text-xs leading-5 text-gray-500">
            Please keep this receipt for your records. Present your booking
            reference when you arrive at the parking facility.
          </p>
          <p className="mt-3 text-xs text-gray-400">
            © 2026 SmartPark. Designed for smarter mobility.
          </p>
        </div>

        <div className="mt-7 flex justify-end">
          <button
            type="button"
            onClick={printHTML}
            className="inline-flex items-center gap-2 rounded-full bg-[#101827] px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Printer size={17} />
            Print / Save as PDF
          </button>
        </div>
      </div>
    </section>
  );
}

function Detail({ icon, label, value }) {
  return (
    <div>
      <p className="flex items-center gap-2 text-xs text-gray-400">
        <span className="text-blue-600">{icon}</span>
        {label}
      </p>
      <p className="mt-1.5 text-sm font-semibold text-gray-800">{value}</p>
    </div>
  );
}
