import { useState } from "react";
import { Image, Grid, MoreHorizontal, X } from "lucide-react";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";
import type { Service } from "../lib/types";

export default function Gallery() {
  const { lang } = useI18n();
  const en = lang === "en";
  usePageMeta(
    en ? "Studio Vlnka — Gallery" : "Studio Vlnka – Galerie"
  );

  return (
    <section className="section section-charcoal" id="gallery">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">{en ? "Our work" : "Naše práce"}</p>
          <h2 className="display">{en ? "Gallery" : "Galerie"}</h2>
        </div>

        <div className="gallery-grid">
          {/* Sample gallery items - would be populated from API in production */}
          <div className="gallery-item">
            <img
              src="/images/gallery-1.jpg"
              alt={en ? "Premium salon interior" : "Premium salónový interiér"}
            />
            <div className="gallery-item-caption">{en ? "Interior" : "Interiér"}</div>
          </div>
          <div className="gallery-item">
            <img
              src="/images/gallery-2.jpg"
              alt={en ? "Hair styling station" : "Vlasové stylovací stanice"}
            />
            <div className="gallery-item-caption">{en ? "Styling station" : "Stanice pro stylování"}</div>
          </div>
          <div className="gallery-item">
            <img
              src="/images/gallery-3.jpg"
              alt={en ? "Hair color samples" : "Vzorky barvy na vlasy"}
            />
            <div className="gallery-item-caption">{en ? "Color samples" : "Vzorky barvy"}</div>
          </div>
          <div className="gallery-item">
            <img
              src="/images/gallery-4.jpg"
              alt={en ? "Stylist working" : "Kadeřník v práci"}
            />
            <div className="gallery-item-caption">{en ? "Stylist at work" : "Kadeřník v práci"}</div>
          </div>
          <div className="gallery-item">
            <img
              src="/images/gallery-5.jpg"
              alt={en ? "Beautiful haircut result" : "Výsledek střihu"}
            />
            <div className="gallery-item-caption">{en ? "Haircut result" : "Výsledek střihu"}</div>
          </div>
          <div className="gallery-item">
            <img
              src="/images/gallery-6.jpg"
              alt={en ? "Salon ambience" : "Atmosféra salonu"}
            />
            <div className="gallery-item-caption">{en ? "Ambience" : "Atmosféra"}</div>
          </div>
        </div>
      </div>
    </section>
  );
}