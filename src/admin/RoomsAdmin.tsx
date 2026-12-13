import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { errorMessage } from "../lib/api";
import { useAdminAuth } from "./AdminAuth";
import AdminModal from "./AdminModal";
import type { Room } from "../lib/types";
import { ALL_AMENITY_IDS, amenityInfo } from "../lib/amenities";
import { formatEuro } from "../lib/format";

interface RoomForm {
  slug: string;
  name_cs: string;
  name_en: string;
  desc_cs: string;
  desc_en: string;
  capacity_adults: string;
  capacity_children: string;
  size_m2: string;
  bed_cs: string;
  bed_en: string;
  bathroom: "private" | "shared";
  price: string;
  cleaning: string;
  units: string;
  amenities: string[];
  image: string;
  active: boolean;
  sort: string;
}

const EMPTY: RoomForm = {
  slug: "",
  name_cs: "",
  name_en: "",
  desc_cs: "",
  desc_en: "",
  capacity_adults: "2",
  capacity_children: "0",
  size_m2: "18",
  bed_cs: "",
  bed_en: "",
  bathroom: "private",
  price: "90",
  cleaning: "20",
  units: "1",
  amenities: ["wifi", "linen", "towels"],
  image: "/images/room-light.webp",
  active: true,
  sort: "10",
};

const IMAGE_OPTIONS = [
  "/images/room-olive.webp",
  "/images/room-terracotta.webp",
  "/images/room-light.webp",
  "/images/room-twin.webp",
  "/images/room-single.webp",
  "/images/room-bunk.webp",
];

function toForm(room: Room): RoomForm {
  return {
    slug: room.slug,
    name_cs: room.nameCs,
    name_en: room.nameEn,
    desc_cs: room.descCs,
    desc_en: room.descEn,
    capacity_adults: String(room.capacityAdults),
    capacity_children: String(room.capacityChildren),
    size_m2: String(room.sizeM2),
    bed_cs: room.bedCs,
    bed_en: room.bedEn,
    bathroom: room.bathroom,
    price: String(room.priceCents / 100),
    cleaning: String(room.cleaningFeeCents / 100),
    units: String(room.units),
    amenities: [...room.amenities],
    image: room.image,
    active: room.active,
    sort: String(room.sort),
  };
}

export default function RoomsAdmin() {
  const { request } = useAdminAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<{ id: number | null; form: RoomForm } | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await request<{ rooms: Room[] }>("/api/admin/rooms");
      setRooms(data.rooms);
    } catch (err) {
      setError(errorMessage(err, "Pokoje se nepodařilo načíst."));
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    if (!editing) return;
    const f = editing.form;
    setFormError("");
    setSaving(true);
    const body = {
      slug: f.slug.trim(),
      name_cs: f.name_cs.trim(),
      name_en: f.name_en.trim(),
      desc_cs: f.desc_cs.trim(),
      desc_en: f.desc_en.trim(),
      capacity_adults: Number(f.capacity_adults),
      capacity_children: Number(f.capacity_children),
      size_m2: Number(f.size_m2),
      bed_cs: f.bed_cs.trim(),
      bed_en: f.bed_en.trim(),
      bathroom: f.bathroom,
      price_cents: Math.round(Number(f.price) * 100),
      cleaning_fee_cents: Math.round(Number(f.cleaning) * 100),
      units: Number(f.units),
      amenities: f.amenities,
      image: f.image.trim(),
      active: f.active,
      sort: Number(f.sort),
    };
    try {
      if (editing.id === null) {
        const data = await request<{ room: Room }>("/api/admin/rooms", { method: "POST", body });
        setRooms((prev) => [...prev, data.room].sort((a, b) => a.sort - b.sort));
        setNotice("Pokoj byl vytvořen.");
      } else {
        const data = await request<{ room: Room }>(`/api/admin/rooms/${editing.id}`, {
          method: "PUT",
          body,
        });
        setRooms((prev) =>
          prev.map((room) => (room.id === data.room.id ? data.room : room)).sort((a, b) => a.sort - b.sort)
        );
        setNotice("Změny byly uloženy.");
      }
      setEditing(null);
    } catch (err) {
      setFormError(errorMessage(err, "Uložení se nezdařilo."));
    } finally {
      setSaving(false);
    }
  }

  async function remove(room: Room) {
    if (!window.confirm(`Smazat pokoj „${room.nameCs}“? Tuto akci nelze vrátit.`)) return;
    setError("");
    try {
      await request(`/api/admin/rooms/${room.id}`, { method: "DELETE" });
      setRooms((prev) => prev.filter((item) => item.id !== room.id));
      setNotice("Pokoj byl smazán.");
    } catch (err) {
      setError(errorMessage(err, "Pokoj se nepodařilo smazat."));
    }
  }

  function update<K extends keyof RoomForm>(key: K, value: RoomForm[K]) {
    setEditing((prev) => (prev ? { ...prev, form: { ...prev.form, [key]: value } } : prev));
  }

  return (
    <>
      <div className="admin-card">
        <div className="admin-card-head">
          <div>
            <h2>Typy pokojů</h2>
            <p>Ceny jsou v EUR za pokoj a noc. Jednotky určují, kolik pokojů tohoto typu lze prodat.</p>
          </div>
          <div className="flex gap-1">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void load()}>
              <RefreshCw size={14} /> Obnovit
            </button>
            <button
              type="button"
              className="btn btn-olive btn-sm"
              onClick={() => {
                setEditing({ id: null, form: { ...EMPTY, amenities: [...EMPTY.amenities] } });
                setFormError("");
              }}
            >
              <Plus size={14} /> Nový pokoj
            </button>
          </div>
        </div>

        {notice ? <p className="form-message form-message-success mb-2">{notice}</p> : null}
        {error ? (
          <p className="form-message form-message-error mb-2" role="alert">
            {error}
          </p>
        ) : null}

        {loading ? (
          <div className="skeleton" style={{ height: 260 }} />
        ) : rooms.length === 0 ? (
          <div className="admin-empty">Zatím žádné pokoje.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Pokoj</th>
                  <th>Cena / noc</th>
                  <th>Kapacita</th>
                  <th>Jednotky</th>
                  <th>Pořadí</th>
                  <th>Stav</th>
                  <th>Akce</th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((room) => (
                  <tr key={room.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <img
                          src={room.image}
                          alt=""
                          width={52}
                          height={40}
                          style={{ objectFit: "cover", borderRadius: 4 }}
                          loading="lazy"
                        />
                        <div>
                          <span className="cell-strong">{room.nameCs}</span>
                          <span className="cell-muted" style={{ display: "block" }}>
                            {room.slug}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      {formatEuro(room.priceCents)}
                      <span className="cell-muted" style={{ display: "block" }}>
                        úklid {formatEuro(room.cleaningFeeCents)}
                      </span>
                    </td>
                    <td>
                      {room.capacityAdults} + {room.capacityChildren}
                      <span className="cell-muted" style={{ display: "block" }}>
                        {room.sizeM2} m² · {room.bathroom === "private" ? "vlastní" : "sdílená"}
                      </span>
                    </td>
                    <td>{room.units}</td>
                    <td>{room.sort}</td>
                    <td>
                      <span className={`badge ${room.active ? "badge-success" : "badge-muted"}`}>
                        {room.active ? "Aktivní" : "Skrytý"}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => {
                            setEditing({ id: room.id, form: toForm(room) });
                            setFormError("");
                          }}
                        >
                          <Pencil size={14} /> Upravit
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm admin-danger"
                          onClick={() => void remove(room)}
                        >
                          <Trash2 size={14} /> Smazat
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="admin-note">
          Pokoj s existujícími rezervacemi nelze smazat. Místo smazání ho deaktivujte, aby se
          přestal nabízet.
        </p>
      </div>

      {editing ? (
        <AdminModal
          title={editing.id === null ? "Nový pokoj" : "Upravit pokoj"}
          onClose={() => setEditing(null)}
          wide
        >
          <div className="form-grid">
            <div className="field">
              <label htmlFor="room-slug">Slug *</label>
              <input
                id="room-slug"
                value={editing.form.slug}
                onChange={(event) => update("slug", event.target.value)}
                placeholder="olive-suite"
              />
              <span className="field-hint">Malá písmena, čísla a pomlčky.</span>
            </div>
            <div className="field">
              <label htmlFor="room-sort">Pořadí</label>
              <input
                id="room-sort"
                type="number"
                min={0}
                max={999}
                value={editing.form.sort}
                onChange={(event) => update("sort", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="room-name-cs">Název (CS) *</label>
              <input
                id="room-name-cs"
                value={editing.form.name_cs}
                onChange={(event) => update("name_cs", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="room-name-en">Název (EN) *</label>
              <input
                id="room-name-en"
                value={editing.form.name_en}
                onChange={(event) => update("name_en", event.target.value)}
              />
            </div>
            <div className="field field-full">
              <label htmlFor="room-desc-cs">Popis (CS) *</label>
              <textarea
                id="room-desc-cs"
                value={editing.form.desc_cs}
                onChange={(event) => update("desc_cs", event.target.value)}
              />
            </div>
            <div className="field field-full">
              <label htmlFor="room-desc-en">Popis (EN) *</label>
              <textarea
                id="room-desc-en"
                value={editing.form.desc_en}
                onChange={(event) => update("desc_en", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="room-adults">Dospělí *</label>
              <input
                id="room-adults"
                type="number"
                min={1}
                max={12}
                value={editing.form.capacity_adults}
                onChange={(event) => update("capacity_adults", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="room-children">Děti</label>
              <input
                id="room-children"
                type="number"
                min={0}
                max={8}
                value={editing.form.capacity_children}
                onChange={(event) => update("capacity_children", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="room-size">Velikost (m²) *</label>
              <input
                id="room-size"
                type="number"
                min={5}
                max={500}
                value={editing.form.size_m2}
                onChange={(event) => update("size_m2", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="room-bathroom">Koupelna *</label>
              <select
                id="room-bathroom"
                value={editing.form.bathroom}
                onChange={(event) => update("bathroom", event.target.value as "private" | "shared")}
              >
                <option value="private">Vlastní</option>
                <option value="shared">Sdílená</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="room-bed-cs">Postel (CS) *</label>
              <input
                id="room-bed-cs"
                value={editing.form.bed_cs}
                onChange={(event) => update("bed_cs", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="room-bed-en">Postel (EN) *</label>
              <input
                id="room-bed-en"
                value={editing.form.bed_en}
                onChange={(event) => update("bed_en", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="room-price">Cena za noc (EUR) *</label>
              <input
                id="room-price"
                type="number"
                min={5}
                max={5000}
                step="0.5"
                value={editing.form.price}
                onChange={(event) => update("price", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="room-cleaning">Úklid (EUR) *</label>
              <input
                id="room-cleaning"
                type="number"
                min={0}
                max={1000}
                step="0.5"
                value={editing.form.cleaning}
                onChange={(event) => update("cleaning", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="room-units">Počet jednotek *</label>
              <input
                id="room-units"
                type="number"
                min={1}
                max={50}
                value={editing.form.units}
                onChange={(event) => update("units", event.target.value)}
              />
              <span className="field-hint">Kolik pokojů tohoto typu lze rezervovat současně.</span>
            </div>
            <div className="field">
              <label htmlFor="room-image">Fotografie</label>
              <input
                id="room-image"
                list="room-image-options"
                value={editing.form.image}
                onChange={(event) => update("image", event.target.value)}
              />
              <datalist id="room-image-options">
                {IMAGE_OPTIONS.map((image) => (
                  <option key={image} value={image} />
                ))}
              </datalist>
            </div>
            <div className="field field-full">
              <label>Vybavení</label>
              <div className="amenity-checks">
                {ALL_AMENITY_IDS.map((id) => {
                  const info = amenityInfo(id);
                  return (
                    <label key={id} className="checkbox">
                      <input
                        type="checkbox"
                        checked={editing.form.amenities.includes(id)}
                        onChange={(event) => {
                          update(
                            "amenities",
                            event.target.checked
                              ? [...editing.form.amenities, id]
                              : editing.form.amenities.filter((item) => item !== id)
                          );
                        }}
                      />
                      {info.cs}
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="field field-full">
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={editing.form.active}
                  onChange={(event) => update("active", event.target.checked)}
                />
                Aktivní (zobrazuje se na webu)
              </label>
            </div>
          </div>

          {formError ? (
            <p className="form-message form-message-error mt-2" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
              Zrušit
            </button>
            <button
              type="button"
              className="btn btn-olive"
              onClick={() => void save()}
              disabled={saving}
            >
              {saving ? "Ukládám…" : "Uložit pokoj"}
            </button>
          </div>
        </AdminModal>
      ) : null}
    </>
  );
}
