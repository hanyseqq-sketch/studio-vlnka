export type GalleryCategory = "house" | "rooms" | "area";

export interface GalleryImage {
  src: string;
  cs: string;
  en: string;
  category: GalleryCategory;
  altCs: string;
  altEn: string;
}

export const GALLERY: GalleryImage[] = [
  {
    src: "/images/lounge.webp",
    cs: "Obývací pokoj",
    en: "Living room",
    category: "house",
    altCs: "Světlý obývací pokoj s vlněným kobercem a starožitným nábytkem",
    altEn: "A light living room with a wool rug and antique furniture",
  },
  {
    src: "/images/terrace.webp",
    cs: "Terasa",
    en: "Terrace",
    category: "house",
    altCs: "Terasa se stolem, židlemi a rostlinami",
    altEn: "A terrace with a table, chairs and plants",
  },
  {
    src: "/images/kitchen.webp",
    cs: "Kuchyně",
    en: "Kitchen",
    category: "house",
    altCs: "Kuchyně s mramorovou deskou a dřevěnými skříňkami",
    altEn: "A kitchen with a marble worktop and wooden cupboards",
  },
  {
    src: "/images/breakfast.webp",
    cs: "Snídaně",
    en: "Breakfast",
    category: "house",
    altCs: "Snídaně na stole: pečivo, ovoce a káva",
    altEn: "Breakfast on a table: bread, fruit and coffee",
  },
  {
    src: "/images/tiles.webp",
    cs: "Původní dlaždice",
    en: "Original tiles",
    category: "house",
    altCs: "Detail původních hydraulických dlaždic",
    altEn: "A detail of the original hydraulic tiles",
  },
  {
    src: "/images/bath.webp",
    cs: "Koupelna",
    en: "Bathroom",
    category: "house",
    altCs: "Koupelna s bílými obklady a sprchou",
    altEn: "A bathroom with white tiles and a shower",
  },
  {
    src: "/images/facade.webp",
    cs: "Fasáda domu",
    en: "The facade",
    category: "house",
    altCs: "Fasáda secesního domu v Eixample",
    altEn: "The facade of a Modernista house in Eixample",
  },
  {
    src: "/images/room-olive.webp",
    cs: "Olivová suite",
    en: "Olive Suite",
    category: "rooms",
    altCs: "Prostorný pokoj s velkou postelí a bílým povlečením",
    altEn: "A spacious room with a large bed and white linen",
  },
  {
    src: "/images/room-terracotta.webp",
    cs: "Terakotový dvoulůžkový",
    en: "Terracotta Double",
    category: "rooms",
    altCs: "Dvoulůžkový pokoj s teplými barvami a mozaikovou podlahou",
    altEn: "A double room with warm colours and a mosaic floor",
  },
  {
    src: "/images/room-light.webp",
    cs: "Světlý dvoulůžkový",
    en: "Light Double",
    category: "rooms",
    altCs: "Světlý pokoj s vysokým stropem a velkými okny",
    altEn: "A bright room with a high ceiling and large windows",
  },
  {
    src: "/images/room-twin.webp",
    cs: "Twin pokoj",
    en: "Twin Room",
    category: "rooms",
    altCs: "Pokoj se dvěma samostatnými lůžky",
    altEn: "A room with two single beds",
  },
  {
    src: "/images/room-single.webp",
    cs: "Cedrový single",
    en: "Cedar Single",
    category: "rooms",
    altCs: "Malý pokoj pro jednoho hosta s psacím stolem",
    altEn: "A small single room with a desk",
  },
  {
    src: "/images/room-bunk.webp",
    cs: "Patrový pokoj",
    en: "Bunk Room",
    category: "rooms",
    altCs: "Pokoj s patrovými postelemi pro čtyři hosty",
    altEn: "A room with bunk beds for four guests",
  },
  {
    src: "/images/sagrada.webp",
    cs: "Sagrada Familia",
    en: "Sagrada Familia",
    category: "area",
    altCs: "Sagrada Familia v ranním světle",
    altEn: "Sagrada Familia in the morning light",
  },
  {
    src: "/images/hero.webp",
    cs: "Dvůr domu",
    en: "The courtyard",
    category: "house",
    altCs: "Klidný dvůr se starými zdmi a rostlinami",
    altEn: "A quiet courtyard with old walls and plants",
  },
];

export const HOUSE_IMAGES = GALLERY.filter((image) => image.category === "house");
