export type ServiceCategory = "cut" | "color" | "care" | "styling";

export interface Service {
  id: number;
  slug: string;
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
  category: ServiceCategory;
  durationMin: number;
  priceCents: number;
  image: string;
  active: boolean;
  sort: number;
}

export interface WorkingHours {
  weekday: number;
  startMin: number;
  endMin: number;
}

export interface Stylist {
  id: number;
  slug: string;
  name: string;
  roleCs: string;
  roleEn: string;
  bioCs: string;
  bioEn: string;
  image: string;
  active: boolean;
  sort: number;
  serviceSlugs: string[];
  hours: WorkingHours[];
}

export interface AdminStylist extends Stylist {
  serviceIds: number[];
}

export interface Slot {
  time: string;
  startMin: number;
  endMin: number;
  stylistSlugs: string[];
}

export interface DayAvailability {
  date: string;
  weekday: number;
  closed: boolean;
  slots: Slot[];
}

export interface AvailabilityResponse {
  service: Service;
  stylists: Array<{ slug: string; name: string }>;
  horizonDays: number;
  minLeadMinutes: number;
  days: DayAvailability[];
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
  lines: Array<{
    key: "accommodation" | "cleaning" | "city_tax" | "long_stay_discount";
    amountCents: number;
  }>;
}

export interface Settings {
  slotStepMin: number;
  bookingHorizonDays: number;
  minLeadMinutes: number;
  currencyRateCzk: number;
  cityTaxCents: number;
  longStayDiscountPercent: number;
  longStayMinNights: number;
  minNights: number;
  maxNights: number;
  maxRooms: number;
  contactEmail: string;
  contactPhone: string;
  address: string;
  checkinFrom: string;
  checkoutUntil: string;
  mapLat: number;
  mapLng: number;
  instagram: string;
  bookingMode: "demo";
  demoBanner: boolean;
  openNoteCs: string;
  openNoteEn: string;
}

export interface ContentItem {
  key: string;
  cs: string;
  en: string;
}

export interface Review {
  id: number;
  author: string;
  service: string;
  country: string;
  rating: number;
  textCs: string;
  textEn: string;
  stayDate: string;
  source: string;
  demo: boolean;
}

export interface ReviewAggregate {
  average: number | null;
  count: number;
  demo: boolean;
}

export interface Appointment {
  id: number;
  code: string;
  date: string;
  time: string;
  endTime: string;
  startMin: number;
  endMin: number;
  durationMin: number;
  priceCents: number;
  totalCents: number;
  status: "pending" | "confirmed" | "cancelled";
  serviceSlug: string | null;
  serviceNameCs: string | null;
  serviceNameEn: string | null;
  stylistSlug: string | null;
  stylistName: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  roomNameCs: string | null;
  roomNameEn: string | null;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: "admin" | "manager";
  active?: boolean;
  createdAt?: string;
}

export interface Reservation {
  code: string;
  status: "pending" | "confirmed" | "cancelled";
  checkIn: string;
  checkOut: string;
  roomsCount: number;
  adults: number;
  children: number;
  firstName: string;
  lastName: string;
  roomNameCs: string | null;
  roomNameEn: string | null;
  totalCents: number;
  breakdown: Quote;
  createdAt: string;
  demo: boolean;
}

export interface BookingState {
  service: string;
  stylist: string;
  date: string;
  time: string;
}

export interface TimeOff {
  id: number;
  stylistId: number;
  stylistName: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface AdminStats {
  totals: {
    total: number;
    pending: number;
    confirmed: number;
    cancelled: number;
    revenueCents: number;
    upcoming: number;
    unreadMessages: number;
    occupancy30d: number;
  };
  week: Array<{ date: string; count: number }>;
  recent: Appointment[];
  monthly: Array<{ month: string; count: number; total: number }>;
  demo: boolean;
}

export interface Block {
  id: number;
  roomId: number;
  roomName: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface SearchState {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  rooms: number;
}

export interface Room {
  id: number;
  slug: string;
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
  capacityAdults: number;
  capacityChildren: number;
  sizeM2: number;
  bedCs: string;
  bedEn: string;
  bathroom: "private" | "shared";
  priceCents: number;
  cleaningFeeCents: number;
  units: number;
  amenities: string[];
  image: string;
  active: boolean;
  sort: number;
}

export interface AvailabilityInfo {
  booked: number;
  blocked: boolean;
  availableUnits: number;
  fits: boolean;
  available: boolean;
}

export interface RoomWithAvailability extends Room {
  availability?: AvailabilityInfo;
  quote?: Pick<Quote, "nights" | "rooms" | "totalCents" | "accommodationCents" | "discountCents"> | null;
}
