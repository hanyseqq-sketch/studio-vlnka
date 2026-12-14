import { useCallback, useEffect, useRef, useState } from "react";
import { LOOKS } from "../lib/looks";

type Word = { text: string; look?: number };
type Line = { words: Word[]; italic?: boolean };

const HEADLINES: Record<"cs" | "en", Line[]> = {
  cs: [
    { words: [{ text: "Vlasy,", look: 2 }, { text: "ve" }, { text: "kterých" }] },
    {
      italic: true,
      words: [
        { text: "se" },
        { text: "cítíte", look: 1 },
        { text: "sami" },
        { text: "sebou.", look: 3 },
      ],
    },
  ],
  en: [
    { words: [{ text: "Good", look: 2 }, { text: "hair." }] },
    { italic: true, words: [{ text: "Good" }, { text: "feeling.", look: 1 }] },
  ],
};

const CARD_WIDTH = 250;
const CARD_HEIGHT = 330;
const GAP = 46;

function place(target: HTMLElement) {
  const host = target.closest<HTMLElement>(".salon-hero-inner");
  if (!host) return null;
  const hostRect = host.getBoundingClientRect();
  const wordRect = target.getBoundingClientRect();
  const centerX = wordRect.left - hostRect.left + wordRect.width / 2;
  const centerY = wordRect.top - hostRect.top + wordRect.height / 2;
  const maxX = Math.max(12, hostRect.width - CARD_WIDTH - 12);
  const maxY = Math.max(12, hostRect.height - CARD_HEIGHT - 12);
  const rawX = centerX < hostRect.width * 0.55 ? centerX + GAP : centerX - CARD_WIDTH - GAP;
  return {
    x: Math.min(Math.max(rawX, 12), maxX),
    y: Math.min(Math.max(centerY - CARD_HEIGHT / 2, 12), maxY),
  };
}

export default function HeroHeadline({ lang }: { lang: "cs" | "en" }) {
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const lines = HEADLINES[lang];

  // Park the card next to the first interactive word so the first hover
  // does not sweep across the whole hero.
  useEffect(() => {
    const first = headlineRef.current?.querySelector<HTMLElement>(".hero-word");
    if (!first) return;
    const spot = place(first);
    if (spot) setPosition(spot);
  }, [lang]);

  const show = useCallback((target: HTMLElement, index: number) => {
    const spot = place(target);
    if (!spot) return;
    setPosition(spot);
    setActive(index);
  }, []);

  return (
    <>
      <h1 className="display hero-reveal" ref={headlineRef} onMouseLeave={() => setActive(null)}>
        {lines.map((line, lineIndex) => {
          const words = line.words.map((word, wordIndex) => (
            <span key={`${word.text}-${wordIndex}`}>
              {word.look !== undefined ? (
                <span
                  className={`hero-word${active === word.look ? " is-active" : ""}`}
                  onMouseEnter={(event) => show(event.currentTarget, word.look as number)}
                >
                  {word.text}
                </span>
              ) : (
                word.text
              )}
              {wordIndex < line.words.length - 1 ? " " : null}
            </span>
          ));
          return (
            <span className="hero-line" key={lineIndex}>
              {line.italic ? <i>{words}</i> : words}
              {lineIndex < lines.length - 1 ? <br /> : null}
            </span>
          );
        })}
      </h1>

      <p className="hero-look-hint">
        <span className="hint-hover">{lang === "en" ? "Hover the words" : "Najeďte na slova"}</span>
        <span className="hint-swipe">{lang === "en" ? "Swipe the looks" : "Přejeďte prstem"}</span>
      </p>

      <div
        className={`hero-look-card${active !== null ? " is-visible" : ""}`}
        style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)` }}
        aria-hidden="true"
      >
        <div className="hero-look-frame">
          {LOOKS.map((look, index) => (
            <figure className={`hero-look-media${active === index ? " is-active" : ""}`} key={look.type}>
              <img src={look.image} alt="" loading="eager" />
              <span className="hero-look-index">0{index + 1}</span>
              <figcaption>
                <span className="hero-look-title">{lang === "en" ? look.en : look.cs}</span>
                <span className="hero-look-note">{lang === "en" ? look.noteEn : look.noteCs}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <ul className="hero-look-strip" aria-label={lang === "en" ? "Hair looks" : "Typy střihu a péče"}>
        {LOOKS.map((look, index) => (
          <li className="hero-look-chip" key={look.type}>
            <img src={look.image} alt={lang === "en" ? look.altEn : look.altCs} loading="lazy" />
            <span className="hero-look-chip-caption">
              <b>0{index + 1}</b>
              {lang === "en" ? look.en : look.cs}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
