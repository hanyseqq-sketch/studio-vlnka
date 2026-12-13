import { useEffect, useState } from "react";
import { KeyRound, RefreshCw, Save } from "lucide-react";
import { errorMessage } from "../lib/api";
import { useAdminAuth } from "./AdminAuth";
import type { Settings } from "../lib/types";

interface SettingsForm {
  currency_rate_czk: string;
  city_tax_cents: string;
  long_stay_discount_percent: string;
  long_stay_min_nights: string;
  min_nights: string;
  max_nights: string;
  max_rooms_per_booking: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  checkin_from: string;
  checkout_until: string;
  map_lat: string;
  map_lng: string;
}

function toForm(settings: Settings): SettingsForm {
  return {
    currency_rate_czk: String(settings.currencyRateCzk),
    city_tax_cents: String(settings.cityTaxCents),
    long_stay_discount_percent: String(settings.longStayDiscountPercent),
    long_stay_min_nights: String(settings.longStayMinNights),
    min_nights: String(settings.minNights),
    max_nights: String(settings.maxNights),
    max_rooms_per_booking: String(settings.maxRooms),
    contact_email: settings.contactEmail,
    contact_phone: settings.contactPhone,
    address: settings.address,
    checkin_from: settings.checkinFrom,
    checkout_until: settings.checkoutUntil,
    map_lat: String(settings.mapLat),
    map_lng: String(settings.mapLng),
  };
}

export default function SettingsAdmin() {
  const { request } = useAdminAuth();
  const [form, setForm] = useState<SettingsForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [passwords, setPasswords] = useState({ current: "", next: "", repeat: "" });
  const [passwordError, setPasswordError] = useState("");
  const [passwordNotice, setPasswordNotice] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await request<{ settings: Settings }>("/api/admin/settings");
      setForm(toForm(data.settings));
    } catch (err) {
      setError(errorMessage(err, "Nastavení se nepodařilo načíst."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function update(key: keyof SettingsForm, value: string) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  async function save() {
    if (!form) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = await request<{ settings: Settings }>("/api/admin/settings", {
        method: "PUT",
        body: form,
      });
      setForm(toForm(data.settings));
      setNotice("Nastavení bylo uloženo.");
      window.setTimeout(() => setNotice(""), 3000);
    } catch (err) {
      setError(errorMessage(err, "Nastavení se nepodařilo uložit."));
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    setPasswordError("");
    setPasswordNotice("");
    if (passwords.next.length < 10) {
      setPasswordError("Nové heslo musí mít alespoň 10 znaků.");
      return;
    }
    if (passwords.next !== passwords.repeat) {
      setPasswordError("Nová hesla se neshodují.");
      return;
    }
    setChangingPassword(true);
    try {
      await request("/api/admin/me/password", {
        method: "POST",
        body: { currentPassword: passwords.current, newPassword: passwords.next },
      });
      setPasswords({ current: "", next: "", repeat: "" });
      setPasswordNotice("Heslo bylo změněno. Ostatní relace byly odhlášeny.");
    } catch (err) {
      setPasswordError(errorMessage(err, "Heslo se nepodařilo změnit."));
    } finally {
      setChangingPassword(false);
    }
  }

  if (loading || !form) {
    return (
      <div className="admin-card">
        {error ? (
          <p className="form-message form-message-error" role="alert">
            {error}
          </p>
        ) : (
          <div className="skeleton" style={{ height: 360 }} />
        )}
      </div>
    );
  }

  return (
    <div className="admin-cols">
      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h2>Ceny a pravidla</h2>
            <p>Hodnoty se používají při kalkulaci na veřejném webu.</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void load()}>
            <RefreshCw size={14} /> Obnovit
          </button>
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="set-rate">Kurz EUR → CZK *</label>
            <input
              id="set-rate"
              type="number"
              min={15}
              max={40}
              step="0.1"
              value={form.currency_rate_czk}
              onChange={(event) => update("currency_rate_czk", event.target.value)}
            />
            <span className="field-hint">Pevný kurz pro přepočet zobrazených cen.</span>
          </div>
          <div className="field">
            <label htmlFor="set-city-tax">Městská daň (centy / noc)</label>
            <input
              id="set-city-tax"
              type="number"
              min={0}
              max={5000}
              value={form.city_tax_cents}
              onChange={(event) => update("city_tax_cents", event.target.value)}
            />
            <span className="field-hint">V demu výchozí 0. Uvádí se v kalkulaci.</span>
          </div>
          <div className="field">
            <label htmlFor="set-discount">Sleva za dlouhý pobyt (%)</label>
            <input
              id="set-discount"
              type="number"
              min={0}
              max={50}
              value={form.long_stay_discount_percent}
              onChange={(event) => update("long_stay_discount_percent", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="set-discount-nights">Sleva od nocí</label>
            <input
              id="set-discount-nights"
              type="number"
              min={1}
              max={30}
              value={form.long_stay_min_nights}
              onChange={(event) => update("long_stay_min_nights", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="set-min-nights">Minimální nocí</label>
            <input
              id="set-min-nights"
              type="number"
              min={1}
              max={14}
              value={form.min_nights}
              onChange={(event) => update("min_nights", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="set-max-nights">Maximální nocí</label>
            <input
              id="set-max-nights"
              type="number"
              min={1}
              max={60}
              value={form.max_nights}
              onChange={(event) => update("max_nights", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="set-max-rooms">Maximálně pokojů na rezervaci</label>
            <input
              id="set-max-rooms"
              type="number"
              min={1}
              max={10}
              value={form.max_rooms_per_booking}
              onChange={(event) => update("max_rooms_per_booking", event.target.value)}
            />
          </div>
        </div>

        <h2 className="mt-4" style={{ fontSize: "1rem" }}>
          Kontakt a příjezd
        </h2>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="set-email">Kontaktní e-mail</label>
            <input
              id="set-email"
              type="email"
              value={form.contact_email}
              onChange={(event) => update("contact_email", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="set-phone">Telefon</label>
            <input
              id="set-phone"
              value={form.contact_phone}
              onChange={(event) => update("contact_phone", event.target.value)}
            />
          </div>
          <div className="field field-full">
            <label htmlFor="set-address">Adresa</label>
            <input
              id="set-address"
              value={form.address}
              onChange={(event) => update("address", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="set-checkin">Příjezd od</label>
            <input
              id="set-checkin"
              value={form.checkin_from}
              placeholder="15:00"
              onChange={(event) => update("checkin_from", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="set-checkout">Odjezd do</label>
            <input
              id="set-checkout"
              value={form.checkout_until}
              placeholder="11:00"
              onChange={(event) => update("checkout_until", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="set-lat">Zeměpisná šířka</label>
            <input
              id="set-lat"
              type="number"
              step="0.0001"
              min={-90}
              max={90}
              value={form.map_lat}
              onChange={(event) => update("map_lat", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="set-lng">Zeměpisná délka</label>
            <input
              id="set-lng"
              type="number"
              step="0.0001"
              min={-180}
              max={180}
              value={form.map_lng}
              onChange={(event) => update("map_lng", event.target.value)}
            />
          </div>
        </div>

        {error ? (
          <p className="form-message form-message-error mt-2" role="alert">
            {error}
          </p>
        ) : null}
        {notice ? <p className="form-message form-message-success mt-2">{notice}</p> : null}

        <div className="admin-form-actions">
          <button type="button" className="btn btn-olive" onClick={() => void save()} disabled={saving}>
            <Save size={16} /> {saving ? "Ukládám…" : "Uložit nastavení"}
          </button>
        </div>
        <p className="admin-note">
          Změny se projeví při dalším načtení veřejného webu. Demo nepřepočítává už vytvořené
          rezervace.
        </p>
      </div>

      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h2>Změna hesla</h2>
            <p>Po změně zůstane přihlášená jen tato relace.</p>
          </div>
          <KeyRound size={18} />
        </div>

        <form onSubmit={changePassword} noValidate>
          <div className="field">
            <label htmlFor="pw-current">Současné heslo</label>
            <input
              id="pw-current"
              type="password"
              autoComplete="current-password"
              value={passwords.current}
              onChange={(event) => setPasswords((prev) => ({ ...prev, current: event.target.value }))}
              required
            />
          </div>
          <div className="field mt-2">
            <label htmlFor="pw-next">Nové heslo</label>
            <input
              id="pw-next"
              type="password"
              autoComplete="new-password"
              value={passwords.next}
              onChange={(event) => setPasswords((prev) => ({ ...prev, next: event.target.value }))}
              required
            />
            <span className="field-hint">Alespoň 10 znaků.</span>
          </div>
          <div className="field mt-2">
            <label htmlFor="pw-repeat">Nové heslo znovu</label>
            <input
              id="pw-repeat"
              type="password"
              autoComplete="new-password"
              value={passwords.repeat}
              onChange={(event) => setPasswords((prev) => ({ ...prev, repeat: event.target.value }))}
              required
            />
          </div>

          {passwordError ? (
            <p className="form-message form-message-error mt-2" role="alert">
              {passwordError}
            </p>
          ) : null}
          {passwordNotice ? (
            <p className="form-message form-message-success mt-2">{passwordNotice}</p>
          ) : null}

          <button type="submit" className="btn btn-ghost btn-block mt-3" disabled={changingPassword}>
            <KeyRound size={16} /> {changingPassword ? "Měním…" : "Změnit heslo"}
          </button>
        </form>
        <p className="admin-note">
          Demo účet má ve výchozím stavu veřejně uvedené heslo. Před jakýmkoli ostrým provozem ho
          změňte.
        </p>
      </div>
    </div>
  );
}
