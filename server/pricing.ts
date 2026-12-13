export class AppError extends Error {
  status: number;
  code: string;
  details?: unknown;
  constructor(status: number, code: string, message?: string, details?: unknown) {
    super(message || code);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface StayRules {
  minNights: number;
  maxNights: number;
  maxRooms: number;
}

export interface QuoteInput {
  priceCents: number;
  cleaningFeeCents: number;
  cityTaxCents: number;
  longStayPercent: number;
  longStayMinNights: number;
  nights: number;
  rooms: number;
  adults: number;
  children: number;
}

export interface QuoteLine {
  key: "accommodation" | "cleaning" | "city_tax" | "long_stay_discount";
  amountCents: number;
}

export interface Quote {
  nights: number;
  rooms: number;
  guests: number;
  accommodationCents: number;
  cleaningCents: number;
  cityTaxCents: number;
  discountCents: number;
  totalCents: number;
  lines: QuoteLine[];
}

export function parseISODate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function todayISO(now = new Date()): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
    .toISOString()
    .slice(0, 10);
}

export function addDaysISO(value: string, days: number): string {
  const dt = parseISODate(value);
  if (!dt) throw new AppError(400, "INVALID_DATE");
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = parseISODate(checkIn);
  const b = parseISODate(checkOut);
  if (!a || !b) throw new AppError(400, "INVALID_DATE");
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export function rangesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA < endB && startB < endA;
}

export function validateStayDates(
  checkIn: string,
  checkOut: string,
  rules: StayRules,
  now = new Date()
): { checkIn: string; checkOut: string; nights: number } {
  const start = parseISODate(checkIn);
  const end = parseISODate(checkOut);
  if (!start || !end) {
    throw new AppError(400, "INVALID_DATE", "Zadejte platná data příjezdu a odjezdu.");
  }
  if (checkIn < todayISO(now)) {
    throw new AppError(400, "DATE_IN_PAST", "Datum příjezdu nesmí být v minulosti.");
  }
  const nights = nightsBetween(checkIn, checkOut);
  if (nights <= 0) {
    throw new AppError(400, "INVALID_RANGE", "Datum odjezdu musí být po datu příjezdu.");
  }
  if (nights < rules.minNights) {
    throw new AppError(400, "STAY_TOO_SHORT", `Minimální délka pobytu je ${rules.minNights} noc(i).`);
  }
  if (nights > rules.maxNights) {
    throw new AppError(400, "STAY_TOO_LONG", `Maximální délka pobytu je ${rules.maxNights} nocí.`);
  }
  return { checkIn, checkOut, nights };
}

export function validateParty(
  adults: number,
  children: number,
  rooms: number,
  rules: StayRules
): void {
  if (!Number.isInteger(adults) || adults < 1 || adults > 12) {
    throw new AppError(400, "INVALID_ADULTS", "Počet dospělých musí být 1 až 12.");
  }
  if (!Number.isInteger(children) || children < 0 || children > 8) {
    throw new AppError(400, "INVALID_CHILDREN", "Počet dětí musí být 0 až 8.");
  }
  if (!Number.isInteger(rooms) || rooms < 1 || rooms > rules.maxRooms) {
    throw new AppError(400, "INVALID_ROOMS", `Počet pokojů musí být 1 až ${rules.maxRooms}.`);
  }
}

export function isCents(value: number): boolean {
  return Number.isInteger(value) && value >= 0;
}

export function calculateQuote(input: QuoteInput): Quote {
  const {
    priceCents,
    cleaningFeeCents,
    cityTaxCents,
    longStayPercent,
    longStayMinNights,
    nights,
    rooms,
    adults,
    children,
  } = input;

  for (const value of [priceCents, cleaningFeeCents, cityTaxCents, longStayPercent]) {
    if (!isCents(value)) throw new AppError(400, "INVALID_PRICE");
  }
  if (longStayPercent > 100) throw new AppError(400, "INVALID_PRICE");
  if (!Number.isInteger(nights) || nights < 1) throw new AppError(400, "INVALID_NIGHTS");
  if (!Number.isInteger(rooms) || rooms < 1) throw new AppError(400, "INVALID_ROOMS");

  const guests = adults + children;
  const accommodationCents = priceCents * nights * rooms;
  const cleaningCents = cleaningFeeCents * rooms;
  const cityTax = cityTaxCents > 0 ? cityTaxCents * nights * guests : 0;
  const discountCents =
    longStayMinNights > 0 && nights >= longStayMinNights
      ? Math.round((accommodationCents * longStayPercent) / 100)
      : 0;
  const totalCents = accommodationCents + cleaningCents + cityTax - discountCents;

  const lines: QuoteLine[] = [
    { key: "accommodation", amountCents: accommodationCents },
    { key: "cleaning", amountCents: cleaningCents },
  ];
  if (cityTax > 0) lines.push({ key: "city_tax", amountCents: cityTax });
  if (discountCents > 0) lines.push({ key: "long_stay_discount", amountCents: -discountCents });

  return {
    nights,
    rooms,
    guests,
    accommodationCents,
    cleaningCents,
    cityTaxCents: cityTax,
    discountCents,
    totalCents,
    lines,
  };
}

export function fitsParty(
  room: { capacity_adults: number; capacity_children: number },
  adults: number,
  children: number,
  rooms: number
): boolean {
  return room.capacity_adults * rooms >= adults && room.capacity_children * rooms >= children;
}

export function makeReservationCode(random: () => number = Math.random): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(random() * alphabet.length)];
  return `PH-${out}`;
}

export function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!domain) return "***";
  return `${name.slice(0, 2)}***@${domain}`;
}

export interface DayWindow { startMin: number; endMin: number }
export interface SlotWindow { startMin: number; endMin: number }

export function timeToMin(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function minToTime(value: number): string {
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
}

export function minutesNow(now = new Date()): number {
  return now.getHours() * 60 + now.getMinutes();
}

export function weekdayOf(value: string): number {
  const date = parseISODate(value);
  if (!date) throw new AppError(400, "INVALID_DATE");
  return date.getUTCDay();
}

export function isValidISODate(value: string): boolean {
  return parseISODate(value) !== null;
}

export function daysBetween(from: string, to: string): number {
  const a = parseISODate(from);
  const b = parseISODate(to);
  if (!a || !b) throw new AppError(400, "INVALID_DATE");
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export function makeAppointmentCode(random: () => number = Math.random): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 4; i += 1) out += alphabet[Math.floor(random() * alphabet.length)];
  return `VLN-${out}`;
}

export function buildSlots(input: {
  window: DayWindow;
  durationMin: number;
  stepMin: number;
  busy: SlotWindow[];
  earliestStartMin: number;
}): Array<{ time: string; startMin: number; endMin: number }> {
  const { window, durationMin, stepMin, busy, earliestStartMin } = input;
  const slots: Array<{ time: string; startMin: number; endMin: number }> = [];
  const first = Math.max(window.startMin, Math.ceil(earliestStartMin / stepMin) * stepMin);
  for (let startMin = first; startMin + durationMin <= window.endMin; startMin += stepMin) {
    const endMin = startMin + durationMin;
    if (busy.some((slot) => startMin < slot.endMin && slot.startMin < endMin)) continue;
    slots.push({ time: minToTime(startMin), startMin, endMin });
  }
  return slots;
}
