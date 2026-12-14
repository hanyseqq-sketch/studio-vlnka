export interface Service {
  id: number;
  nameCs: string;
  nameEn: string;
  descCs: string;
  descEn: string;
  priceCents: number;
  durationMin: number;
  slug: string;
}

export interface Stylist {
  id: number;
  name: string;
  roleCs: string;
  roleEn: string;
  bioCs: string;
  bioEn: string;
  img: string;
}
