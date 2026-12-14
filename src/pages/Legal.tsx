import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";

type Props = { page: "privacy" | "terms" | "cookies" | "credits" };

export default function Legal({ page }: Props) {
  const { lang } = useI18n();
  const en = lang === "en";
  const titles = {
    privacy: en ? "Privacy" : "Ochrana soukromí",
    terms: en ? "Appointment terms" : "Podmínky objednávky",
    cookies: "Cookies",
    credits: en ? "Credits" : "Poděkování",
  };
  usePageMeta(`${titles[page]} — Studio Vlnka`);

  return (
    <section className="section section-charcoal">
      <article className="container-narrow legal-content">
        <Link className="text-link" to="/">
          <ArrowLeft size={15} /> {en ? "Back to studio" : "Zpět do studia"}
        </Link>
        <p className="eyebrow legal-eyebrow">Studio Vlnka · Brno</p>
        <h1 className="display">{titles[page]}</h1>
        {page === "privacy" ? (
          <>
            <h2>{en ? "This is a demo website" : "Toto je ukázkový web"}</h2>
            <p>
              {en
                ? "The salon name, team, services, prices and contact details shown here are sample content. Appointment requests are stored in the site's demonstration database and are not emailed. Do not enter sensitive personal information."
                : "Název salonu, tým, služby, ceny i kontaktní údaje jsou ukázkové. Žádosti o termín se ukládají do demonstrační databáze webu a neodesílají se e-mailem. Nezadávejte citlivé osobní údaje."}
            </p>
            <p>
              {en
                ? "The site uses a session cookie for administration and local storage to remember your language preference. Replace this notice with an accurate policy before collecting real customer details."
                : "Web používá relační cookie pro administraci a místní úložiště pro zapamatování jazyka. Před sběrem skutečných údajů klientů nahraďte toto oznámení přesnými zásadami."}
            </p>
          </>
        ) : page === "terms" ? (
          <>
            <h2>{en ? "Appointment requests" : "Žádosti o termín"}</h2>
            <p>
              {en
                ? "Submitting the form creates a pending sample appointment. It is not confirmed until the salon contacts you. No payment is taken and this demo does not send confirmation emails."
                : "Odesláním formuláře vznikne ukázková žádost o termín. Platí až po potvrzení salonem. Žádná platba neprobíhá a demo neposílá potvrzovací e-maily."}
            </p>
            <p>
              {en
                ? "Prices and availability are illustrative. Confirm actual service prices, cancellation rules and business terms before using this site with customers."
                : "Ceny a dostupnost jsou ukázkové. Před použitím webu pro zákazníky ověřte skutečné ceny služeb, storno pravidla a obchodní podmínky."}
            </p>
          </>
        ) : page === "cookies" ? (
          <>
            <h2>{en ? "Essential storage" : "Nezbytné úložiště"}</h2>
            <p>
              {en
                ? "The site stores your language preference in the browser and uses a secure session cookie for the admin area. No advertising trackers are configured."
                : "Web si v prohlížeči pamatuje volbu jazyka a pro administraci používá zabezpečenou relační cookie. Reklamní sledování není nastaveno."}
            </p>
          </>
        ) : (
          <>
            <h2>{en ? "Illustrative design" : "Ilustrační vzhled"}</h2>
            <p>
              {en
                ? "The gallery contains illustrative colour concepts, not photographs of real clients or completed work. Service and team details are sample content for this reusable project starter."
                : "Galerie obsahuje ilustrační barevné koncepty, nikoli fotografie skutečných klientek nebo hotových prací. Údaje o službách a týmu jsou ukázkovým obsahem této projektové šablony."}
            </p>
          </>
        )}
        <p className="legal-sample-note">
          {en
            ? "Before launch, update all sample business details and have the legal texts reviewed for your location."
            : "Před spuštěním upravte všechny ukázkové údaje a nechte právní texty zkontrolovat podle místa podnikání."}
        </p>
      </article>
    </section>
  );
}
