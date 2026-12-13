import { Lang } from "./i18n";

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("cs-CZ", {
    style: "currency",
    currency: "CZK",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function formatDuration(minutes: number, lang: Lang): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hour = lang === "cs" ? "h" : "h";
  const min = lang === "cs" ? "min" : "min";
  if (h === 0) return `${m} ${min}`;
  if (m === 0) return `${h} ${hour}`;
  return `${h} ${hour} ${m} ${min}`;
}

export function formatDate(iso: string, lang: Lang): string {
  const date = new Date(iso + "T00:00:00Z");
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "cs" ? "cs-CZ" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateShort(iso: string, lang: Lang): string {
  const date = new Date(iso + "T00:00:00Z");
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "cs" ? "cs-CZ" : "en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

export function formatDateRange(checkIn: string, checkOut: string, lang: Lang): string {
  return `${formatDateShort(checkIn, lang)} – ${formatDate(checkOut, lang)}`;
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = new Date(checkIn + "T00:00:00Z").getTime();
  const b = new Date(checkOut + "T00:00:00Z").getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

export function addDaysISO(iso: string, days: number): string {
  const date = new Date(iso + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function weekdayOf(iso: string): number {
  return new Date(iso + "T00:00:00Z").getUTCDay();
}

export function formatMoney(
  cents: number,
  currency: "CZK" | "EUR",
  rate: number,
  lang: Lang
): string {
  const locale = lang === "cs" ? "cs-CZ" : "en-GB";
  if (currency === "CZK") {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "CZK",
      maximumFractionDigits: 0,
    }).format(Math.round((cents / 100) * rate));
  }
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}

export function formatEuro(cents: number): string {
  return new Intl.NumberFormat("cs-CZ", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatDateTime(iso: string, lang: Lang): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "cs" ? "cs-CZ" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function formatMonth(month: string, lang: Lang): string {
  const date = new Date(month + "-01T00:00:00Z");
  if (Number.isNaN(date.getTime())) return month;
  return new Intl.DateTimeFormat(lang === "cs" ? "cs-CZ" : "en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatMonthShort(month: string, lang: Lang): string {
  const date = new Date(month + "-01T00:00:00Z");
  if (Number.isNaN(date.getTime())) return month;
  return new Intl.DateTimeFormat(lang === "cs" ? "cs-CZ" : "en-GB", {
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

export const WEEKDAY_NAMES = {
  cs: ["Neděle", "Pondělí", "Úterý", "Středa", "Čtvrtek", "Pátek", "Sobota"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};

export const WEEKDAY_SHORT = {
  cs: ["Ne", "Po", "Út", "St", "Čt", "Pá", "So"],
  en: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
};

export function weekdayName(weekday: number, lang: Lang, short = false): string {
  const names = short ? WEEKDAY_SHORT[lang] : WEEKDAY_NAMES[lang];
  return names[weekday] ?? "";
}

export function statusLabel(status: string, lang: Lang): string {
  const labels: Record<string, [string, string]> = {
    pending: ["Čeká na potvrzení", "Awaiting confirmation"],
    confirmed: ["Potvrzeno", "Confirmed"],
    cancelled: ["Zrušeno", "Cancelled"],
  };
  const pair = labels[status];
  return pair ? (lang === "cs" ? pair[0] : pair[1]) : status;
}
