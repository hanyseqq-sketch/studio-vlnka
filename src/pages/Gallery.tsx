import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Expand } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";
import { GALLERY, type GalleryCategory } from "../lib/images";
import Lightbox from "../components/Lightbox";

const FILTERS: Array<{ id: "all" | GalleryCategory; cs: string; en: string }> = [
  { id: "all", cs: "Vše", en: "All" },
  { id: "house", cs: "Dům", en: "The house" },
  { id: "rooms", cs: "Pokoje", en: "Rooms" },
  { id: "area", cs: "Okolí", en: "The area" },
];

export default function Gallery() {
  const { t, lang, pick } = useI18n();
  usePageMeta(
    lang === "cs" ? "Galerie — Primavera Hostel" : "Gallery — Primavera Hostel",
    lang === "cs"
      ? "Ilustrační fotografie domu, pokojů a okolí. Nejde o skutečné snímky ubytování."
      : "Illustrative photos of the house, rooms and neighbourhood. Not actual photographs of the property."
  );

  const [filter, setFilter] = useState<"all" | GalleryCategory>("all");
  const [lightbox, setLightbox] = useState<number | null>(null);

  const images = useMemo(
    () => GALLERY.map((image) => ({ image, lightbox: {
      src: image.src,
      caption: pick(image.cs, image.en),
      alt: pick(image.altCs, image.altEn),
    } })),
    [pick]
  );

  const visible = images.filter(({ image }) => filter === "all" || image.category === filter);
  const lightboxImages = visible.map((item) => item.lightbox);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{t("nav.home")}</Link>
            <span aria-hidden="true">/</span>
            <span>{t("nav.gallery")}</span>
          </nav>
          <span className="eyebrow">{lang === "cs" ? "Dům v obrazech" : "The house in pictures"}</span>
          <h1 className="display mt-2">
            {lang === "cs" ? "Světlo, mozaiky a klid." : "Light, mosaics and quiet."}
          </h1>
          <p className="lead">
            {lang === "cs"
              ? "Projděte si prostory domu, pokoje i okolí. Fotografie jsou ilustrační a slouží k představení atmosféry."
              : "Walk through the house, the rooms and the neighbourhood. Photography is illustrative and meant to convey the atmosphere."}
          </p>
        </div>
      </section>

      <section className="container section-tight">
        <div className="gallery-filters">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="chip"
              aria-pressed={filter === item.id}
              onClick={() => {
                setFilter(item.id);
                setLightbox(null);
              }}
            >
              {pick(item.cs, item.en)}
            </button>
          ))}
        </div>

        <div className="gallery-grid">
          {visible.map(({ image }, index) => (
            <button
              key={image.src}
              type="button"
              className="gallery-item"
              onClick={() => setLightbox(index)}
              aria-label={`${pick(image.cs, image.en)} — ${lang === "cs" ? "otevřít" : "open"}`}
            >
              <img
                src={image.src}
                alt={pick(image.altCs, image.altEn)}
                loading={index < 4 ? "eager" : "lazy"}
                decoding="async"
              />
              <span className="gallery-item-caption">{pick(image.cs, image.en)}</span>
              <span className="gallery-item-zoom" aria-hidden="true">
                <Expand size={16} />
              </span>
            </button>
          ))}
        </div>

        <p className="text-small text-muted mt-3">{t("home.galleryNote")}</p>
      </section>

      {lightbox !== null ? (
        <Lightbox
          images={lightboxImages}
          index={lightbox}
          onClose={() => setLightbox(null)}
          onIndexChange={setLightbox}
        />
      ) : null}
    </>
  );
}
