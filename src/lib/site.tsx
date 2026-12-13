import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api } from "./api";
import type { ContentItem, Settings } from "./types";
import { useI18n } from "./i18n";

export type Currency = "EUR" | "CZK";

export const FALLBACK_SETTINGS: Settings = {
  slotStepMin: 15,
  bookingHorizonDays: 60,
  minLeadMinutes: 120,
  currencyRateCzk: 25.4,
  cityTaxCents: 0,
  longStayDiscountPercent: 10,
  longStayMinNights: 7,
  minNights: 1,
  maxNights: 21,
  maxRooms: 4,
  contactEmail: "info@studiovlnka.demo",
  contactPhone: "+420 700 000 000",
  address: "Veveří 42, 602 00 Brno",
  checkinFrom: "09:00",
  checkoutUntil: "17:00",
  mapLat: 49.2079,
  mapLng: 16.5950,
  instagram: "@studiovlnka.demo",
  bookingMode: "demo" as const,
  demoBanner: true,
  openNoteCs: "Kadeřnictví · Brno, Veveří",
  openNoteEn: "Hair salon · Brno, Czechia",
};

interface SiteValue {
  settings: Settings;
  content: Record<string, ContentItem>;
  contentValue: (key: string, fallback: string) => string;
  ready: boolean;
}

interface CurrencyValue {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  rate: number;
}

const SiteContext = createContext<SiteValue | null>(null);
const CurrencyContext = createContext<CurrencyValue | null>(null);

function initialCurrency(): Currency {
  try {
    return localStorage.getItem("ph_currency") === "CZK" ? "CZK" : "EUR";
  } catch {
    return "EUR";
  }
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const { lang } = useI18n();
  const [settings, setSettings] = useState<Settings>(FALLBACK_SETTINGS);
  const [content, setContent] = useState<Record<string, ContentItem>>({});
  const [ready, setReady] = useState(false);
  const [currency, setCurrencyState] = useState<Currency>(initialCurrency);

  useEffect(() => {
    let alive = true;
    Promise.all([api<Settings>("/api/settings"), api<ContentItem[]>("/api/content")])
      .then(([nextSettings, rows]) => {
        if (!alive) return;
        setSettings({ ...FALLBACK_SETTINGS, ...nextSettings });
        setContent(Object.fromEntries(rows.map((row) => [row.key, row])));
      })
      .catch(() => {
        /* fallbacks keep the site usable */
      })
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const contentValue = useCallback(
    (key: string, fallback: string) => {
      const item = content[key];
      if (!item) return fallback;
      return lang === "cs" ? item.cs : item.en;
    },
    [content, lang]
  );

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next);
    try {
      localStorage.setItem("ph_currency", next);
    } catch {
      /* private mode */
    }
  }, []);

  const value = useMemo(
    () => ({ settings, content, contentValue, ready }),
    [settings, content, contentValue, ready]
  );

  return (
    <SiteContext.Provider value={value}>
      <CurrencyContext.Provider
        value={{ currency, setCurrency, rate: settings.currencyRateCzk }}
      >
        {children}
      </CurrencyContext.Provider>
    </SiteContext.Provider>
  );
}

export function useSite(): SiteValue {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside SiteProvider");
  return ctx;
}

export function useCurrency(): CurrencyValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside SiteProvider");
  return ctx;
}