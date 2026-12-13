import {
  AirVent,
  Bath,
  BedDouble,
  BriefcaseBusiness,
  Droplets,
  Lock,
  ShowerHead,
  Sparkles,
  Sun,
  Wifi,
  type LucideIcon,
} from "lucide-react";

export interface AmenityInfo {
  cs: string;
  en: string;
  Icon: LucideIcon;
}

export const AMENITIES: Record<string, AmenityInfo> = {
  wifi: { cs: "Rychlé Wi-Fi", en: "Fast Wi-Fi", Icon: Wifi },
  ac: { cs: "Klimatizace", en: "Air conditioning", Icon: AirVent },
  linen: { cs: "Lůžkoviny", en: "Linen", Icon: BedDouble },
  towels: { cs: "Ručníky", en: "Towels", Icon: Droplets },
  hairdryer: { cs: "Fén", en: "Hairdryer", Icon: Sparkles },
  workspace: { cs: "Pracovní kout", en: "Workspace", Icon: BriefcaseBusiness },
  terrace_view: { cs: "Výhled na terasu", en: "Terrace view", Icon: Sun },
  shared_bath: { cs: "Sdílená koupelna", en: "Shared bathroom", Icon: Bath },
  locker: { cs: "Uzamykatelná skříňka", en: "Lockable locker", Icon: Lock },
  private_bath: { cs: "Vlastní koupelna", en: "Private bathroom", Icon: ShowerHead },
};

export function amenityInfo(id: string): AmenityInfo {
  return AMENITIES[id] ?? { cs: id, en: id, Icon: Sparkles };
}

export const ALL_AMENITY_IDS = Object.keys(AMENITIES);
