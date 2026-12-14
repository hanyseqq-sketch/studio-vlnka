export interface Look {
  type: string;
  cs: string;
  en: string;
  noteCs: string;
  noteEn: string;
  image: string;
  altCs: string;
  altEn: string;
}

/**
 * Shared look data for the inspiration gallery and the hero headline reveal.
 * The images are licensed studio photography used across the site; they are
 * illustrative and are never presented as client results.
 */
export const LOOKS: Look[] = [
  {
    type: "look-studio",
    cs: "Studio",
    en: "The studio",
    noteCs: "Prostor připravený na pracovní pohyb, světlo a detail.",
    noteEn: "A space designed around movement, light and detail.",
    image: "/images/studio-interior.webp",
    altCs: "Ilustrační fotografie interiéru kadeřnického studia",
    altEn: "Illustrative photograph of the salon interior",
  },
  {
    type: "look-care",
    cs: "Péče o vlasy",
    en: "Hair care",
    noteCs: "Klidná péče s důrazem na kontakt a přesný postup.",
    noteEn: "Calm care with attention to contact and process.",
    image: "/images/studio-styling.webp",
    altCs: "Ilustrační fotografie péče o vlasy v salonu",
    altEn: "Illustrative photograph of hair care in the salon",
  },
  {
    type: "look-cut",
    cs: "Precizní střih",
    en: "Precision cut",
    noteCs: "Kontrola linie, hmatu a finálního tvaru.",
    noteEn: "Control of line, texture and final shape.",
    image: "/images/studio-hero.webp",
    altCs: "Ilustrační fotografie prostředí studia při střihu",
    altEn: "Illustrative photograph of the studio during a cut",
  },
  {
    type: "look-colour",
    cs: "Barva a lesk",
    en: "Colour and shine",
    noteCs: "Ilustrační barevná inspirace, ne výsledek konkrétního klienta.",
    noteEn: "Illustrative colour inspiration, not a result on a specific client.",
    image: "/images/studio-colour.webp",
    altCs: "Ilustrační fotografie barvy a lesku vlasů",
    altEn: "Illustrative photograph of hair colour and shine",
  },
];
