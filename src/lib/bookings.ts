// Booking requests and confirmed calls for the dashboard demo.
// Times are seeded relative to "now" so the live / join-window states
// are always visible whenever the demo is opened.

export type Audience = "fans" | "brands";
export type BookingStatus = "pending" | "confirmed" | "declined";

export type Booking = {
  id: string;
  audience: Audience;
  name: string; // fan name, or brand name
  contact?: string; // person at the brand
  service: string;
  durationMin: number;
  price: number; // rupees, already paid by the booker
  startsAt: number; // epoch ms
  respondBy?: number; // pending requests only
  note: string;
  status: BookingStatus;
};

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

function at(dayOffset: number, hour: number, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date.getTime();
}

export function seedBookings(): Booking[] {
  const now = Date.now();
  return [
    {
      id: "req-glowskin",
      audience: "brands",
      name: "GlowSkin Co.",
      contact: "Priya Nair, Brand Manager",
      service: "Brand consultation",
      durationMin: 45,
      price: 2499,
      startsAt: at(1, 11, 0),
      respondBy: now + 5 * HOUR,
      note: "We're launching a sunscreen line next month and want to discuss a paid collaboration — rates, deliverables and timelines.",
      status: "pending",
    },
    {
      id: "req-kabir",
      audience: "fans",
      name: "Kabir Shah",
      service: "Quick intro call",
      durationMin: 15,
      price: 499,
      startsAt: at(2, 18, 30),
      respondBy: now + 11 * HOUR,
      note: "Training for my first 10k. I want a simple strength routine I can do at home with dumbbells.",
      status: "pending",
    },
    {
      id: "req-meera",
      audience: "fans",
      name: "Meera Iyer",
      service: "Deep-dive session",
      durationMin: 30,
      price: 999,
      startsAt: at(3, 7, 0),
      respondBy: now + 20 * HOUR,
      note: "Postpartum, 4 months in. Looking for a gentle plan to rebuild core strength safely.",
      status: "pending",
    },
    {
      // Started 12 minutes ago, ends in 3 — the live state.
      id: "call-sana",
      audience: "fans",
      name: "Sana Qureshi",
      service: "Quick intro call",
      durationMin: 15,
      price: 499,
      startsAt: now - 12 * MIN,
      note: "Form check for squats and deadlifts, plus protein targets for a vegetarian diet.",
      status: "confirmed",
    },
    {
      // Starts in 8 minutes — inside the 10-minute join window.
      id: "call-fitfuel",
      audience: "brands",
      name: "FitFuel Nutrition",
      contact: "Arjun Malhotra, Partnerships",
      service: "Brand consultation",
      durationMin: 45,
      price: 2499,
      startsAt: now + 8 * MIN,
      note: "Follow-up on the protein bar campaign brief we shared last week.",
      status: "confirmed",
    },
    {
      id: "call-rohan",
      audience: "fans",
      name: "Rohan Verma",
      service: "Deep-dive session",
      durationMin: 30,
      price: 999,
      startsAt: at(1, 19, 0),
      note: "Plateaued on bench press for two months. Want a new push-day structure.",
      status: "confirmed",
    },
    {
      id: "call-isha",
      audience: "fans",
      name: "Isha Reddy",
      service: "Quick intro call",
      durationMin: 15,
      price: 499,
      startsAt: at(4, 8, 0),
      note: "Desk worker with back pain — stretches and a starter routine, please.",
      status: "confirmed",
    },
  ];
}

export function formatPrice(price: number) {
  return `₹${price.toLocaleString("en-IN")}`;
}

export function formatDayTime(epoch: number) {
  const date = new Date(epoch);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const time = date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  if (sameDay(date, today)) return `Today, ${time}`;
  if (sameDay(date, tomorrow)) return `Tomorrow, ${time}`;
  const day = date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  return `${day}, ${time}`;
}

export function timeUntil(epoch: number, now: number) {
  const diff = epoch - now;
  if (diff <= 0) return "now";
  const minutes = Math.round(diff / MIN);
  if (minutes < 60) return `in ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `in ${hours} hr${hours === 1 ? "" : "s"}`;
  const days = Math.round(hours / 24);
  return `in ${days} day${days === 1 ? "" : "s"}`;
}

export type CallPhase = "live" | "join-window" | "upcoming" | "ended";

export function callPhase(booking: Booking, now: number): CallPhase {
  const endsAt = booking.startsAt + booking.durationMin * MIN;
  if (now >= endsAt) return "ended";
  if (now >= booking.startsAt) return "live";
  if (booking.startsAt - now <= 10 * MIN) return "join-window";
  return "upcoming";
}

export { DAY, HOUR, MIN };
