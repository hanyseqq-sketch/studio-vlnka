import { useI18n } from "../lib/i18n";
import type { I18nKey } from "../lib/i18n";

const ITEMS: Array<{ q: I18nKey; a: I18nKey }> = [
  { q: "faq.q1", a: "faq.a1" },
  { q: "faq.q2", a: "faq.a2" },
  { q: "faq.q3", a: "faq.a3" },
  { q: "faq.q4", a: "faq.a4" },
  { q: "faq.q5", a: "faq.a5" },
  { q: "faq.q6", a: "faq.a6" },
];

export default function FaqSection({ limit }: { limit?: number }) {
  const { t } = useI18n();
  const items = limit ? ITEMS.slice(0, limit) : ITEMS;

  return (
    <div className="faq-list">
      {items.map((item) => (
        <details key={item.q} className="faq-item">
          <summary>{t(item.q)}</summary>
          <div className="faq-answer">{t(item.a)}</div>
        </details>
      ))}
    </div>
  );
}
