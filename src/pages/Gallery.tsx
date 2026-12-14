import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";

const looks = [
  { cs: "Studio", en: "The studio", type: "look-studio", image: "/images/studio-interior.jpg", noteCs: "Prostor připravený na pracovní pohyb, světlo a detail.", noteEn: "A space designed around movement, light and detail." },
  { cs: "Péče o vlasy", en: "Hair care", type: "look-care", image: "/images/studio-styling.jpg", noteCs: "Klidná péče s důrazem na kontakt a přesný postup.", noteEn: "Calm care with attention to contact and process." },
  { cs: "Precizní střih", en: "Precision cut", type: "look-cut", image: "/images/studio-hero.jpg", noteCs: "Kontrola linie, hmatu a finálního tvaru.", noteEn: "Control of line, texture and final shape." },
  { cs: "Barva a lesk", en: "Colour and shine", type: "look-colour", image: "/images/studio-colour.jpg", noteCs: "Ilustrační barevná inspirace, ne výsledek konkrétního klienta.", noteEn: "Illustrative colour inspiration, not a result on a specific client." },
];

export default function Gallery() {
  const { lang } = useI18n();
  const en = lang === "en";
  usePageMeta(en ? "Inspiration — Studio Vlnka" : "Inspirace — Studio Vlnka");

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{en ? "Colour notes" : "Barevné poznámky"}</p>
          <h1 className="display">{en ? <>A little <i>inspiration.</i></> : <>Malá dávka <i>inspirace.</i></>}</h1>
          <p className="lead">
            {en
              ? "Bring us a reference, a feeling or just a question. We'll find a look that works for you and your everyday life."
              : "Přineste fotku, náladu nebo jen otázku. Společně najdeme styl, který bude fungovat vám i vašemu běžnému dni."}
          </p>
        </div>
      </section>
      <section className="section section-charcoal">
        <div className="container">
          <div className="look-grid">
            {looks.map((look, index) => (
              <article className="look-card" key={look.type}>
                <div className={`look-art ${look.type}`} aria-hidden="true">
                  <span className="look-number">0{index + 1}</span>
                  <img src={look.image} alt="" loading="lazy" />
                </div>
                <p className="eyebrow">{en ? "Colour & shape" : "Barva a tvar"}</p>
                <h2 className="display">{en ? look.en : look.cs}</h2>
                <p>{en ? look.noteEn : look.noteCs}</p>
              </article>
            ))}
          </div>
          <div className="look-note">
            <p className="eyebrow">{en ? "A note on these concepts" : "Poznámka k inspiraci"}</p>
            <p>
              {en
                ? "These are illustrative colour concepts, not photographs of clients or completed salon work. Bring your own reference and your stylist will help adapt it to your hair."
                : "Jde o ilustrační barevné koncepty, ne fotografie klientek ani hotových prací salonu. Přineste vlastní inspiraci a společně ji přizpůsobíte svým vlasům."}
            </p>
            <Link className="btn btn-gold" to="/booking">
              {en ? "Talk it through" : "Probrat svůj nápad"} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
