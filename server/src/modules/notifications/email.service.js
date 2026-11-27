
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 465),
  secure: Number(process.env.SMTP_PORT || 465) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const formatBookingDetails = (booking) => {
  const bookingDate = new Date(booking.startTime);

  return {
    date: bookingDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }),
    startTime: bookingDate.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    endTime: new Date(booking.endTime).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    amount: Number(booking.amount).toLocaleString("en-IN"),
  };
};

const bookingDetailsHtml = (booking, details) => `
  <table style="width:100%;border-collapse:collapse;color:#334155;">
    <tr><td style="padding:10px 0;">Facility</td><td style="padding:10px 0;text-align:right;"><strong>${booking.facilityName}</strong></td></tr>
    <tr><td style="padding:10px 0;">City</td><td style="padding:10px 0;text-align:right;">${booking.city}</td></tr>
    <tr><td style="padding:10px 0;">Date</td><td style="padding:10px 0;text-align:right;">${details.date}</td></tr>
    <tr><td style="padding:10px 0;">Time</td><td style="padding:10px 0;text-align:right;">${details.startTime} - ${details.endTime}</td></tr>
    <tr><td style="padding:10px 0;">Parking slot</td><td style="padding:10px 0;text-align:right;"><strong>${booking.slotId}</strong></td></tr>
    <tr><td style="padding:10px 0;">Floor</td><td style="padding:10px 0;text-align:right;">${booking.floorName || "Not specified"}</td></tr>
    <tr><td style="padding:10px 0;">Vehicle</td><td style="padding:10px 0;text-align:right;">${booking.vehicleType}</td></tr>
  </table>
`;

const emailLayout = (heading, message, content, accent = "#2563eb") => `
  <div style="margin:0;padding:32px 16px;background:#f4f6fa;font-family:Arial,sans-serif;">
    <div style="max-width:600px;margin:auto;background:#ffffff;border-radius:16px;overflow:hidden;">
      <div style="padding:28px;background:#101827;color:#ffffff;">
        <h1 style="margin:0;font-size:26px;">SmartPark<span style="color:#3b82f6;">.</span></h1>
        <p style="margin:12px 0 0;color:#cbd5e1;">Your parking, simplified.</p>
      </div>

      <div style="padding:32px;">
        <h2 style="margin-top:0;color:#101827;">${heading}</h2>
        <p style="color:#64748b;line-height:1.6;">${message}</p>
        ${content}
      </div>

      <div style="padding:20px;text-align:center;background:#f8fafc;color:#94a3b8;font-size:12px;">
        © 2026 SmartPark. Designed for smarter mobility.
      </div>
    </div>
  </div>
`;

export async function sendBookingConfirmation({ to, booking }) {
  if (!to || !booking) {
    throw new Error("Recipient email and booking details are required.");
  }

  const details = formatBookingDetails(booking);

  const content = `
    <div style="padding:18px;background:#eff6ff;border-radius:12px;">
      <p style="margin:0;color:#64748b;font-size:12px;">BOOKING REFERENCE</p>
      <h2 style="margin:8px 0 0;color:#1d4ed8;">${booking.bookingReference}</h2>
    </div>

    <h3 style="color:#101827;">Reservation details</h3>
    ${bookingDetailsHtml(booking, details)}

    <div style="margin-top:20px;padding:18px;border-top:1px solid #e2e8f0;">
      <span style="color:#64748b;">Total amount</span>
      <strong style="float:right;color:#101827;font-size:22px;">₹${details.amount}</strong>
    </div>

    <p style="color:#64748b;font-size:13px;">Payment status: ${booking.paymentStatus}</p>
  `;

  return transporter.sendMail({
    from: `"SmartPark" <${process.env.SMTP_USER}>`,
    to,
    subject: `Your SmartPark booking is confirmed - ${booking.bookingReference}`,
    text: `
Your parking reservation has been confirmed.

Booking Reference: ${booking.bookingReference}
Facility: ${booking.facilityName}
City: ${booking.city}
Date: ${details.date}
Time: ${details.startTime} - ${details.endTime}
Parking Slot: ${booking.slotId}
Floor: ${booking.floorName || "Not specified"}
Vehicle: ${booking.vehicleType}
Amount: ₹${details.amount}
Payment Status: ${booking.paymentStatus}

Thank you for choosing SmartPark!
    `,
    html: emailLayout(
      "Booking confirmed!",
      "Your parking reservation has been successfully created. Keep this email for your reference.",
      content
    ),
  });
}

export async function sendBookingCancellation({ to, booking }) {
  if (!to || !booking) {
    throw new Error("Recipient email and booking details are required.");
  }

  const details = formatBookingDetails(booking);

  const content = `
    <div style="padding:18px;background:#fff7ed;border-radius:12px;">
      <p style="margin:0;color:#9a3412;font-size:12px;">CANCELLED BOOKING</p>
      <h2 style="margin:8px 0 0;color:#c2410c;">${booking.bookingReference}</h2>
    </div>

    <h3 style="color:#101827;">Reservation details</h3>
    ${bookingDetailsHtml(booking, details)}

    <div style="margin-top:20px;padding:18px;border-top:1px solid #e2e8f0;">
      <span style="color:#64748b;">Booking amount</span>
      <strong style="float:right;color:#101827;font-size:22px;">₹${details.amount}</strong>
    </div>

    <p style="margin-top:24px;color:#64748b;font-size:13px;line-height:1.6;">
      Your reservation has been cancelled. If a refund applies, its status will be communicated separately.
    </p>
  `;

  return transporter.sendMail({
    from: `"SmartPark" <${process.env.SMTP_USER}>`,
    to,
    subject: `Your SmartPark booking has been cancelled - ${booking.bookingReference}`,
    text: `
Your SmartPark parking reservation has been cancelled.

Booking Reference: ${booking.bookingReference}
Facility: ${booking.facilityName}
City: ${booking.city}
Date: ${details.date}
Time: ${details.startTime} - ${details.endTime}
Parking Slot: ${booking.slotId}
Amount: ₹${details.amount}

If a refund applies, its status will be communicated separately.

SmartPark Team
    `,
    html: emailLayout(
      "Booking cancelled",
      "Your SmartPark parking reservation has been successfully cancelled.",
      content
    ),
  });
}
