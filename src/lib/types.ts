export type Lang = "fr" | "en";

export type RouteKey =
  | "home"
  | "yoga"
  | "private"
  | "iyengar"
  | "gallery"
  | "album"
  | "about"
  | "contact"
  | "legal";

export interface LocalizedText {
  fr: string;
  en: string;
}

export interface LocalizedList {
  fr: string[];
  en: string[];
}

export interface ImageVariant {
  width: number;
  height: number;
  path: string;
}

export interface ProcessedImage {
  id: string;
  filename: string;
  caption: LocalizedText;
  width: number;
  height: number;
  aspectRatio: number;
  variants: ImageVariant[];
}

export interface StudioClass {
  day: string;
  time: string;
  studio: string;
  address: string;
  url: string;
}

export interface ClassesSection {
  studios: {
    fr: StudioClass[];
    en: StudioClass[];
  };
  zoom: LocalizedList;
  private: LocalizedList;
}

export interface ContactInfo {
  email: string;
  instagramHandle: string;
  instagramUrl: string;
  whatsappDisplay: string;
  whatsappUrl: string;
  phoneDisplay: string;
  phoneHref: string;
  location: LocalizedText;
  note: LocalizedList;
}

export interface Album {
  id: string;
  folderName: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedList;
  coverPhotoId: string | null;
  photos: ProcessedImage[];
}

export interface SiteMeta {
  title: LocalizedText;
  tagline: LocalizedText;
  heroImage: ProcessedImage | null;
  portraitImage: ProcessedImage | null;
}

export interface SiteContent {
  generatedAt: string;
  source: string;
  site: SiteMeta;
  bio: LocalizedList;
  iyengar?: LocalizedList;
  classes: ClassesSection;
  contact: ContactInfo;
  legal: LocalizedList;
  albums: Album[];
}
