const nodemailer = require("nodemailer");

const escapeHtml = (value) => String(value ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot")
  .replace(/'/g, "&#039;");

const isValidEmail = (email) => (
  typeof email === "string"
  && email.trim().length <= 254
  && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
);

const createTransporter = () => {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user, pass },
  });
};

const formatDestination = (trip) => [
  trip.destination,
  trip.city,
  trip.state,
  trip.country,
].filter(Boolean).join(", ") || "Destination not specified";

const acceptedEmailTemplate = ({ userName, tripName, destination, organizerName }) => {
  const safe = {
    userName: escapeHtml(userName),
    tripName: escapeHtml(tripName),
    destination: escapeHtml(destination),
    organizerName: escapeHtml(organizerName),
  };
  const subject = "Your NexTour Join Request Has Been Accepted";
  const text = [
    `Hello ${userName},`,
    "",
    `Your join request for "${tripName}" has been accepted.`,
    `Destination: ${destination}`,
    `Organizer: ${organizerName}`,
    "Request status: Accepted",
    "Payment status: Cash Payment Pending",
    "",
    "You can now view the trip details, chat with the organizer, and complete the cash payment.",
    "Once the organizer confirms the payment, your booking will be marked as Confirmed.",
  ].join("\n");
  const html = `
    <div style="font-family:Arial,sans-serif;color:#1f2937;line-height:1.6">
      <h2>Your NexTour Join Request Has Been Accepted</h2>
      <p>Hello ${safe.userName},</p>
      <p>Your join request for <strong>${safe.tripName}</strong> has been <strong>Accepted</strong>.</p>
      <p><strong>Destination:</strong> ${safe.destination}<br>
      <strong>Organizer:</strong> ${safe.organizerName}<br>
      <strong>Request status:</strong> Accepted<br>
      <strong>Payment status:</strong> Cash Payment Pending</p>
      <p>You can now view the trip details, chat with the organizer, and complete the cash payment.</p>
      <p>Once the organizer confirms the payment, your booking will be marked as <strong>Confirmed</strong>.</p>
    </div>
  `;
  return { subject, text, html };
};

const rejectedEmailTemplate = ({ userName, tripName, destination, organizerName }) => {
  const safe = {
    userName: escapeHtml(userName),
    tripName: escapeHtml(tripName),
    destination: escapeHtml(destination),
    organizerName: escapeHtml(organizerName),
  };
  const subject = "Your NexTour Join Request Status";
  const text = [
    `Hello ${userName},`,
    "",
    `Your join request for "${tripName}" has been declined.`,
    `Destination: ${destination}`,
    `Organizer: ${organizerName}`,
    "Request status: Rejected",
    "",
    "Please explore other trips on NexTour and find your next journey.",
  ].join("\n");
  const html = `
    <div style="font-family:Arial,sans-serif;color:#1f2937;line-height:1.6">
      <h2>Your NexTour Join Request Status</h2>
      <p>Hello ${safe.userName},</p>
      <p>Your join request for <strong>${safe.tripName}</strong> has been <strong>Rejected</strong>.</p>
      <p><strong>Destination:</strong> ${safe.destination}<br>
      <strong>Organizer:</strong> ${safe.organizerName}<br>
      <strong>Request status:</strong> Rejected</p>
      <p>Please explore other trips on NexTour and find your next journey.</p>
    </div>
  `;
  return { subject, text, html };
};

const sendJoinRequestEmail = async (email, template) => {
  if (!isValidEmail(email)) return false;
  const transporter = createTransporter();
  if (!transporter) {
    console.warn("Join request email skipped: SMTP credentials are not configured.");
    return false;
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: email.trim(),
      subject: template.subject,
      text: template.text,
      html: template.html,
    });
    return true;
  } catch (error) {
    console.error("Failed to send NexTour join request email:", error);
    return false;
  }
};

module.exports = {
  isValidEmail,
  acceptedEmailTemplate,
  rejectedEmailTemplate,
  sendJoinRequestEmail,
  formatDestination,
};
