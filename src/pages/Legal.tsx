import { Link } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { usePageMeta } from "../lib/seo";

type LegalPage = "privacy" | "terms" | "cookies" | "credits";

interface Section {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

const CONTENT: Record<LegalPage, { titleCs: string; titleEn: string; sections: Array<{ cs: Section; en: Section }> }> = {
  privacy: {
    titleCs: "Ochrana osobních údajů",
    titleEn: "Privacy policy",
    sections: [
      {
        cs: {
          heading: "Jaká data demo ukládá",
          paragraphs: [
            "Primavera Hostel je testovací demo projekt, ne skutečné ubytovací zařízení. Data, která do formulářů vložíte, se ukládají do lokální databáze tohoto dema a slouží pouze k předvedení rezervačního a kontaktního toku.",
            "U rezervace ukládáme jméno, e-mail, telefon, termín, počet hostů a případnou poznámku. U kontaktního formuláře jméno, e-mail, předmět a text zprávy. U newsletteru pouze e-mail.",
          ],
        },
        en: {
          heading: "What this demo stores",
          paragraphs: [
            "Primavera Hostel is a demonstration project, not a real accommodation business. Data you enter into the forms is stored in this demo's local database and is used only to demonstrate the booking and contact flow.",
            "For a booking we store your name, email, phone, dates, party size and any note. For the contact form we store your name, email, subject and message. For the newsletter, only your email.",
          ],
        },
      },
      {
        cs: {
          heading: "Jak dlouho data zůstávají",
          paragraphs: [
            "Ukázková data zůstávají v databázi, dokud je provozovatel dema nesmaže. Demo neposílá e-maily, neověřuje adresy a nepředává data třetím stranám.",
            "Pokud chcete své demo údaje odstranit, napište na adresu uvedenou v kontaktu. V ostrém provozu by provozovatel musel mít platné právní tituly, lhůty a proces pro výmaz.",
          ],
        },
        en: {
          heading: "How long data stays",
          paragraphs: [
            "Sample data remains in the database until the demo operator deletes it. The demo sends no emails, does not verify addresses and does not share data with third parties.",
            "To remove your demo data, write to the address in the contact section. A live operator would need valid legal bases, retention periods and an erasure process.",
          ],
        },
      },
      {
        cs: {
          heading: "Cookies a místní úložiště",
          paragraphs: [
            "Prohlížeč si ukládá volbu jazyka a měny do místního úložiště. Přihlášení do administrace používá bezpečnostní cookie relace. Žádné reklamní ani analytické cookies demo nepoužívá.",
          ],
        },
        en: {
          heading: "Cookies and local storage",
          paragraphs: [
            "Your browser stores your language and currency choice in local storage. Admin sign-in uses a session security cookie. The demo uses no advertising or analytics cookies.",
          ],
        },
      },
      {
        cs: {
          heading: "Upozornění",
          paragraphs: [
            "Tento text je vzorový a není právním poradenstvím. Před ostrým provozem je nutné jej nahradit dokumentací odpovídající skutečnému provozovateli, jurisdikci a zpracování dat.",
          ],
        },
        en: {
          heading: "Disclaimer",
          paragraphs: [
            "This text is a sample and not legal advice. Before going live it must be replaced with documentation matching the actual operator, jurisdiction and data processing.",
          ],
        },
      },
    ],
  },
  terms: {
    titleCs: "Podmínky rezervace",
    titleEn: "Booking terms",
    sections: [
      {
        cs: {
          heading: "Demonstrační rezervace",
          paragraphs: [
            "Odesláním rezervačního formuláře vytvoříte v tomto demu ukázkovou rezervaci ve stavu „čeká na potvrzení“. Rezervace není potvrzeným pobytem, nezakládá smlouvu o ubytování a neprobíhá u ní žádná platba.",
            "Kód rezervace slouží k opětovnému otevření záznamu. V ostrém provozu by potvrzení přišlo e-mailem a platba by proběhla přes zabezpečeného poskytovatele.",
          ],
        },
        en: {
          heading: "Demonstration booking",
          paragraphs: [
            "Sending the booking form creates a sample booking in this demo with the status “pending”. It is not a confirmed stay, does not form an accommodation contract and takes no payment.",
            "The booking code lets you reopen the record. A live site would send confirmation by email and take payment through a secure provider.",
          ],
        },
      },
      {
        cs: {
          heading: "Ceny a dostupnost",
          paragraphs: [
            "Ceny se počítají z aktuálně nastavených sazeb za pokoj a noc, počtu nocí a pokojů, úklidového poplatku a případné slevy za dlouhý pobyt. Městská daň je v demu ve výchozím stavu nulová a je vidět v kalkulaci.",
            "Dostupnost vychází z demo rezervací a uzávěrek. Kapacita se ověřuje při odeslání rezervace, aby se zabránilo dvojímu obsazení.",
          ],
        },
        en: {
          heading: "Rates and availability",
          paragraphs: [
            "Prices are calculated from the currently configured rate per room per night, the number of nights and rooms, the cleaning fee and any long-stay discount. City tax defaults to zero in the demo and is shown in the breakdown.",
            "Availability is based on demo reservations and blocks. Capacity is checked when the booking is sent to prevent double booking.",
          ],
        },
      },
      {
        cs: {
          heading: "Storno a změny",
          paragraphs: [
            "V demu lze rezervaci zrušit pouze v administraci. Ostré podmínky storna, změn a no-show by musely být uvedeny před odesláním rezervace a odpovídat platné legislativě.",
          ],
        },
        en: {
          heading: "Cancellation and changes",
          paragraphs: [
            "In the demo a booking can only be cancelled in the admin. Live cancellation, change and no-show terms would have to be shown before sending the booking and comply with applicable law.",
          ],
        },
      },
      {
        cs: {
          heading: "Odpovědnost",
          paragraphs: [
            "Projekt slouží k ukázce softwaru. Neposkytuje skutečné ubytování ani záruku dostupnosti, kvality či bezpečnosti. Fotografie a recenze jsou ilustrační.",
          ],
        },
        en: {
          heading: "Liability",
          paragraphs: [
            "The project demonstrates software. It provides no real accommodation and no guarantee of availability, quality or safety. Photography and reviews are illustrative.",
          ],
        },
      },
    ],
  },
  cookies: {
    titleCs: "Cookies",
    titleEn: "Cookies",
    sections: [
      {
        cs: {
          heading: "Co demo používá",
          list: [
            "ph_lang — volba jazyka (místní úložiště, trvalé).",
            "ph_currency — volba měny (místní úložiště, trvalé).",
            "ph_session — přihlášení do administrace (bezpečnostní cookie, relace, httpOnly).",
          ],
          paragraphs: [
            "Demo nepoužívá reklamní, měřicí ani profilovací cookies. Nejsou zde žádné nástroje třetích stran pro sledování.",
          ],
        },
        en: {
          heading: "What the demo uses",
          list: [
            "ph_lang — language choice (local storage, persistent).",
            "ph_currency — currency choice (local storage, persistent).",
            "ph_session — admin sign-in (security cookie, session, httpOnly).",
          ],
          paragraphs: [
            "The demo uses no advertising, measurement or profiling cookies. There are no third-party tracking tools.",
          ],
        },
      },
      {
        cs: {
          heading: "Jak je odstranit",
          paragraphs: [
            "Volby jazyka a měny smažete v nastavení prohlížeče nebo vymazáním dat stránky. Odhlášením z administrace se zruší relace.",
            "V ostrém provozu by musel web nabídnout odpovídající nastavení souhlasu podle platných předpisů.",
          ],
        },
        en: {
          heading: "How to remove them",
          paragraphs: [
            "Clear language and currency choices in your browser settings or by clearing site data. Signing out of the admin ends the session.",
            "A live site would need to offer consent settings that comply with applicable rules.",
          ],
        },
      },
    ],
  },
  credits: {
    titleCs: "Zdroje a licence",
    titleEn: "Credits and licences",
    sections: [
      {
        cs: {
          heading: "Fotografie",
          paragraphs: [
            "Fotografie prostor jsou z Pexels a jsou použity jako ilustrační snímky atmosféry, nikoli jako skutečné fotografie nemovitosti. Fotografie Sagrada Familia je od Alvesgaspara z Wikimedia Commons, licence CC BY-SA 4.0.",
            "V ostrém provozu je nutné nahradit ilustrační snímky skutečnými fotografiemi ubytování a doložit práva k nim.",
          ],
        },
        en: {
          heading: "Photography",
          paragraphs: [
            "Interior photography comes from Pexels and is used to illustrate the atmosphere, not as actual photographs of the property. The Sagrada Familia photo is by Alvesgaspar via Wikimedia Commons, licensed CC BY-SA 4.0.",
            "A live site must replace the illustrative images with real photographs of the property and document the rights to them.",
          ],
        },
      },
      {
        cs: {
          heading: "Software a písma",
          paragraphs: [
            "Web je postavený na Reactu, Vite, Expressu a SQLite. Písma Fraunces a Inter jsou dostupná pod licencí SIL Open Font License. Ikony pocházejí z knihovny Lucide (ISC licence).",
            "Název Primavera Hostel, texty a rozvržení jsou původní součástí tohoto dema. Nejde o kopii cizího webu ani šablony.",
          ],
        },
        en: {
          heading: "Software and fonts",
          paragraphs: [
            "The site is built with React, Vite, Express and SQLite. Fraunces and Inter are available under the SIL Open Font License. Icons come from Lucide (ISC licence).",
            "The Primavera Hostel name, copy and layout are original to this demo. It is not a copy of another website or a template.",
          ],
        },
      },
      {
        cs: {
          heading: "Odkazy",
          list: [
            "Pexels — pexels.com",
            "Wikimedia Commons — commons.wikimedia.org",
            "Alvesgaspar, Sagrada Familia — CC BY-SA 4.0",
            "Lucide — lucide.dev",
          ],
        },
        en: {
          heading: "Links",
          list: [
            "Pexels — pexels.com",
            "Wikimedia Commons — commons.wikimedia.org",
            "Alvesgaspar, Sagrada Familia — CC BY-SA 4.0",
            "Lucide — lucide.dev",
          ],
        },
      },
    ],
  },
};

export default function Legal({ page }: { page: LegalPage }) {
  const { t, lang } = useI18n();
  const content = CONTENT[page];
  const title = pickLang(content.titleCs, content.titleEn);
  usePageMeta(`${title} — Primavera Hostel`);

  function pickLang(csValue: string, enValue: string) {
    return lang === "cs" ? csValue : enValue;
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{t("nav.home")}</Link>
            <span aria-hidden="true">/</span>
            <span>{title}</span>
          </nav>
          <span className="eyebrow">
            <FileText size={14} style={{ verticalAlign: "-2px", marginRight: 6 }} />
            {t("footer.legal")}
          </span>
          <h1 className="display mt-2">{title}</h1>
          <p className="lead">{t("legal.lastUpdated")}</p>
        </div>
      </section>

      <section className="container section-tight">
        <article className="prose legal-prose">
          <div className="form-message form-message-info">
            {lang === "cs"
              ? "Primavera Hostel je demo projekt. Texty níže popisují, jak se demo chová, a nejsou právním poradenstvím."
              : "Primavera Hostel is a demo project. The texts below describe how the demo behaves and are not legal advice."}
          </div>
          {content.sections.map((section, index) => {
            const body = lang === "cs" ? section.cs : section.en;
            return (
              <section key={body.heading}>
                <h2>{`${index + 1}. ${body.heading}`}</h2>
                {body.paragraphs?.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {body.list ? (
                  <ul>
                    {body.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            );
          })}
          <div className="mt-4">
            <Link to="/" className="btn btn-ghost">
              <ArrowLeft size={16} /> {t("legal.back")}
            </Link>
          </div>
        </article>
      </section>
    </>
  );
}
