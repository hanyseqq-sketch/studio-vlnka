import type { SearchState } from "./types";

export function searchToParams(search?: Partial<SearchState> | null): URLSearchParams {
  const params = new URLSearchParams();
  if (!search) return params;
  if (search.checkIn) params.set("check_in", search.checkIn);
  if (search.checkOut) params.set("check_out", search.checkOut);
  if (search.adults) params.set("adults", String(search.adults));
  if (search.children !== undefined && search.children !== null) {
    params.set("children", String(search.children));
  }
  if (search.rooms) params.set("rooms", String(search.rooms));
  return params;
}

export function parseSearch(params: URLSearchParams): SearchState {
  const today = new Date().toISOString().slice(0, 10);
  const plus = (iso: string, days: number) => {
    const date = new Date(iso + "T00:00:00Z");
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  };
  const checkIn = params.get("check_in") || plus(today, 7);
  const checkOut = params.get("check_out") || plus(checkIn, 2);
  const int = (value: string | null, fallback: number) => {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
  };
  return {
    checkIn,
    checkOut,
    adults: int(params.get("adults"), 2),
    children: Math.max(0, int(params.get("children"), 0)),
    rooms: int(params.get("rooms"), 1),
  };
}

export function hasDateQuery(params: URLSearchParams): boolean {
  return params.has("check_in") && params.has("check_out");
}
