import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";

const looks = [
  { cs: "Měděný lesk", en: "Copper glow", type: "look-copper", noteCs: "Teplé odlesky a jemné vrstvy", noteEn: "Warm tones and soft layers" },
  { cs: "Písková blond", en: "Sandy blonde", type: "look-sand", noteCs: "Přirozený přechod od kořínků", noteEn: "A natural root blend" },
  { cs: "Tichá růžová", en: "Quiet rose", type: "look-rose", noteCs: "Jemný tón a zdravý lesk", noteEn: "A soft tint and healthy shine" },
  { cs: "Kaštanové vlny", en: "Chestnut waves", type: "look-chestnut", noteCs: "Pohyb, který drží tvar", noteEn: "Movement with lasting shape" },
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
                  <span className="look-swatch" />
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
