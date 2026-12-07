import type { Lang } from "../lib/types";

export interface UiStrings {
  skipToContent: string;
  menuLabel: string;
  mobileNavAria: string;
  footerNavAria: string;
  nav: {
    home: string;
    yoga: string;
    gallery: string;
    about: string;
    contact: string;
    legal: string;
  };
  langSwitchLabel: string;
  langSwitchShort: string;
  home: {
    metaTitle: string;
    metaDescription: string;
    ctaYoga: string;
    ctaGallery: string;
    featuredPhotosHeading: string;
    viewAllAlbums: string;
    yogaTeaserLabel: string;
    yogaTeaserHeading: string;
    yogaTeaserLink: string;
    aboutTeaserLabel: string;
    aboutTeaserHeading: string;
    aboutTeaserLink: string;
  };
  yoga: {
    metaTitle: string;
    metaDescription: string;
    heading: string;
    intro: string;
    studiosHeading: string;
    studioColDay: string;
    studioColTime: string;
    studioColStudio: string;
    studioColAddress: string;
    studioWebsite: string;
    zoomEyebrow: string;
    zoomHeading: string;
    privateEyebrow: string;
    privateHeading: string;
    bookCta: string;
    emptySchedule: string;
  };
  gallery: {
    metaTitle: string;
    metaDescription: string;
    heading: string;
    intro: string;
    photoSingular: string;
    photoPlural: string;
    emptyAlbums: string;
    openAlbum: string;
  };
  album: {
    backToGallery: string;
    emptyPhotos: string;
    openPhotoAria: string;
    lightboxClose: string;
    lightboxPrev: string;
    lightboxNext: string;
    photoLabel: string;
  };
  about: {
    metaTitle: string;
    metaDescription: string;
    heading: string;
    ctaYoga: string;
    ctaContact: string;
  };
  contact: {
    metaTitle: string;
    metaDescription: string;
    heading: string;
    emailLabel: string;
    copyEmail: string;
    copiedEmail: string;
    instagramLabel: string;
    whatsappLabel: string;
    phoneLabel: string;
    locationLabel: string;
    zoomReminderHeading: string;
  };
  legal: {
    metaTitle: string;
    metaDescription: string;
    heading: string;
  };
  footer: {
    rights: string;
  };
}

export const ui: Record<Lang, UiStrings> = {
  fr: {
    skipToContent: "Aller au contenu principal",
    menuLabel: "Menu",
    mobileNavAria: "Navigation mobile",
    footerNavAria: "Pied de page",
    nav: {
      home: "Accueil",
      yoga: "Yoga",
      gallery: "Photographie",
      about: "À propos",
      contact: "Contact",
      legal: "Mentions légales",
    },
    langSwitchLabel: "Switch to English",
    langSwitchShort: "EN",
    home: {
      metaTitle: "Accueil",
      metaDescription: "Cours de yoga à Paris (studios, Zoom, privés) et portfolio photographique.",
      ctaYoga: "Découvrir les cours",
      ctaGallery: "Voir les photographies",
      featuredPhotosHeading: "Séries photographiques",
      viewAllAlbums: "Tous les albums",
      yogaTeaserLabel: "Pratique",
      yogaTeaserHeading: "Cours à Paris, sur Zoom & séances privées",
      yogaTeaserLink: "Horaires & infos",
      aboutTeaserLabel: "Démarche",
      aboutTeaserHeading: "Souffle, mouvement et lumière naturelle",
      aboutTeaserLink: "En savoir plus",
    },
    yoga: {
      metaTitle: "Cours de Yoga",
      metaDescription: "Horaires des cours de yoga en studios parisiens, séances Zoom et cours privés.",
      heading: "Cours de yoga",
      intro: "Une pratique attentive au souffle et au mouvement, en studio à Paris, en ligne ou sur mesure.",
      studiosHeading: "En studios à Paris",
      studioColDay: "Jour",
      studioColTime: "Horaire",
      studioColStudio: "Studio",
      studioColAddress: "Lieu",
      studioWebsite: "Infos",
      zoomEyebrow: "En ligne",
      zoomHeading: "Cours sur Zoom",
      privateEyebrow: "Sur mesure · Paris",
      privateHeading: "Cours privés",
      bookCta: "Me contacter pour réserver ou recevoir le lien",
      emptySchedule: "Les horaires seront bientôt mis à jour.",
    },
    gallery: {
      metaTitle: "Photographie",
      metaDescription: "Albums et séries photographiques — Paris et ailleurs.",
      heading: "Photographie",
      intro: "Séries choisies, lumière naturelle et instants silencieux.",
      photoSingular: "photographie",
      photoPlural: "photographies",
      emptyAlbums: "De nouvelles séries seront bientôt publiées.",
      openAlbum: "Ouvrir l'album",
    },
    album: {
      backToGallery: "Toutes les séries",
      emptyPhotos: "Cet album ne contient pas encore de photographies.",
      openPhotoAria: "Agrandir la photographie",
      lightboxClose: "Fermer",
      lightboxPrev: "Précédente",
      lightboxNext: "Suivante",
      photoLabel: "Photo",
    },
    about: {
      metaTitle: "À propos",
      metaDescription: "Parcours et démarche entre yoga et photographie à Paris.",
      heading: "À propos",
      ctaYoga: "Voir les cours de yoga",
      ctaContact: "Prendre contact",
    },
    contact: {
      metaTitle: "Contact",
      metaDescription: "Contacter par e-mail, WhatsApp ou Instagram pour les cours de yoga et la photographie.",
      heading: "Contact",
      emailLabel: "E-mail",
      copyEmail: "Copier",
      copiedEmail: "Copié",
      instagramLabel: "Instagram",
      whatsappLabel: "WhatsApp",
      phoneLabel: "Téléphone",
      locationLabel: "Localisation",
      zoomReminderHeading: "Cours en ligne & demandes",
    },
    legal: {
      metaTitle: "Mentions légales",
      metaDescription: "Mentions légales et informations d'hébergement.",
      heading: "Mentions légales",
    },
    footer: {
      rights: "Tous droits réservés.",
    },
  },
  en: {
    skipToContent: "Skip to main content",
    menuLabel: "Menu",
    mobileNavAria: "Mobile navigation",
    footerNavAria: "Footer",
    nav: {
      home: "Home",
      yoga: "Yoga",
      gallery: "Photography",
      about: "About",
      contact: "Contact",
      legal: "Legal",
    },
    langSwitchLabel: "Passer en français",
    langSwitchShort: "FR",
    home: {
      metaTitle: "Home",
      metaDescription: "Yoga classes in Paris (studios, Zoom, private) and photography portfolio.",
      ctaYoga: "Explore classes",
      ctaGallery: "View photography",
      featuredPhotosHeading: "Photography series",
      viewAllAlbums: "All albums",
      yogaTeaserLabel: "Practice",
      yogaTeaserHeading: "Paris studios, live Zoom & private sessions",
      yogaTeaserLink: "Schedule & details",
      aboutTeaserLabel: "Approach",
      aboutTeaserHeading: "Breath, movement, and natural light",
      aboutTeaserLink: "Read more",
    },
    yoga: {
      metaTitle: "Yoga Classes",
      metaDescription: "Paris studio yoga schedule, live Zoom classes, and private one-on-one sessions.",
      heading: "Yoga classes",
      intro: "A calm, breath-led practice taught across Parisian studios, live online, and privately.",
      studiosHeading: "Paris studios",
      studioColDay: "Day",
      studioColTime: "Time",
      studioColStudio: "Studio",
      studioColAddress: "Location",
      studioWebsite: "Details",
      zoomEyebrow: "Online",
      zoomHeading: "Zoom classes",
      privateEyebrow: "1-on-1 · Paris",
      privateHeading: "Private sessions",
      bookCta: "Get in touch to book or request the Zoom link",
      emptySchedule: "Class schedule will be updated shortly.",
    },
    gallery: {
      metaTitle: "Photography",
      metaDescription: "Selected photography albums and quiet visual essays.",
      heading: "Photography",
      intro: "Selected series, natural light, and quiet moments.",
      photoSingular: "photograph",
      photoPlural: "photographs",
      emptyAlbums: "New photography series coming soon.",
      openAlbum: "Open album",
    },
    album: {
      backToGallery: "All series",
      emptyPhotos: "This album does not contain any photographs yet.",
      openPhotoAria: "Enlarge photograph",
      lightboxClose: "Close",
      lightboxPrev: "Previous",
      lightboxNext: "Next",
      photoLabel: "Photo",
    },
    about: {
      metaTitle: "About",
      metaDescription: "Background and practice in yoga and photography in Paris.",
      heading: "About",
      ctaYoga: "View yoga classes",
      ctaContact: "Get in touch",
    },
    contact: {
      metaTitle: "Contact",
      metaDescription: "Reach out by email, WhatsApp, or Instagram for yoga classes and photography.",
      heading: "Contact",
      emailLabel: "Email",
      copyEmail: "Copy",
      copiedEmail: "Copied",
      instagramLabel: "Instagram",
      whatsappLabel: "WhatsApp",
      phoneLabel: "Phone",
      locationLabel: "Location",
      zoomReminderHeading: "Online classes & inquiries",
    },
    legal: {
      metaTitle: "Legal Notice",
      metaDescription: "Legal notice and hosting information.",
      heading: "Legal notice",
    },
    footer: {
      rights: "All rights reserved.",
    },
  },
};
