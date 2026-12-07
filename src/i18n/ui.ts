import type { Lang, RouteKey } from "../lib/types";

export interface UiStrings {
  skipToContent: string;
  menuLabel: string;
  mobileNavAria: string;
  footerNavAria: string;
  nav: {
    home: string;
    yoga: string;
    iyengar: string;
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
    ctaIyengar: string;
    ctaAbout: string;
    yogaSectionEyebrow: string;
    yogaSectionHeading: string;
    yogaSectionLink: string;
    iyengarCardEyebrow: string;
    iyengarCardHeading: string;
    iyengarCardLink: string;
    aboutTeaserLabel: string;
    aboutTeaserHeading: string;
    aboutTeaserLink: string;
    featuredPhotosEyebrow: string;
    featuredPhotosHeading: string;
    viewAllAlbums: string;
  };
  yoga: {
    metaTitle: string;
    metaDescription: string;
    heading: string;
    intro: string;
    iyengarBannerEyebrow: string;
    iyengarBannerText: string;
    iyengarBannerLink: string;
    studiosHeading: string;
    studioWebsite: string;
    zoomEyebrow: string;
    zoomHeading: string;
    privateEyebrow: string;
    privateHeading: string;
    bookCta: string;
    emptySchedule: string;
  };
  iyengar: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    heading: string;
    intro: string;
    pillarsHeading: string;
    pillars: Array<{ title: string; detail: string }>;
    ctaClasses: string;
    ctaContact: string;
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
      yoga: "Cours de yoga",
      iyengar: "Yoga Iyengar",
      gallery: "Photographie",
      about: "À propos",
      contact: "Contact",
      legal: "Mentions légales",
    },
    langSwitchLabel: "Switch to English",
    langSwitchShort: "EN",
    home: {
      metaTitle: "Accueil",
      metaDescription: "Enseignement du yoga à Paris (en salle, sur Zoom, séances privées et stages) et carnet photographique.",
      ctaYoga: "Voir les cours de yoga",
      ctaIyengar: "Découvrir le Yoga Iyengar",
      ctaAbout: "Mon parcours",
      yogaSectionEyebrow: "Enseignement",
      yogaSectionHeading: "Cours de yoga à Paris, en ligne & privés",
      yogaSectionLink: "Tous les horaires & infos",
      iyengarCardEyebrow: "Méthode",
      iyengarCardHeading: "Qu'est-ce que le Yoga Iyengar ?",
      iyengarCardLink: "Lire la présentation",
      aboutTeaserLabel: "Parcours",
      aboutTeaserHeading: "Une pédagogie claire, vivante et accessible",
      aboutTeaserLink: "En savoir plus",
      featuredPhotosEyebrow: "Carnet visuel",
      featuredPhotosHeading: "Photographie",
      viewAllAlbums: "Voir tous les albums",
    },
    yoga: {
      metaTitle: "Cours de Yoga",
      metaDescription: "Horaires des cours de yoga en salle à Paris, séances en direct sur Zoom et cours privés.",
      heading: "Cours de yoga",
      intro: "Des cours pensés pour chaque corps et chaque niveau — en salle à Paris, en direct sur Zoom ou en séance individuelle.",
      iyengarBannerEyebrow: "La méthode",
      iyengarBannerText: "Envie d'en savoir plus sur la précision, les supports et l'esprit du Yoga Iyengar ?",
      iyengarBannerLink: "Découvrir le Yoga Iyengar",
      studiosHeading: "Cours collectifs en salle",
      studioWebsite: "Infos",
      zoomEyebrow: "En ligne",
      zoomHeading: "Cours sur Zoom",
      privateEyebrow: "Sur mesure · Paris",
      privateHeading: "Cours privés",
      bookCta: "Me contacter pour rejoindre un cours ou recevoir le lien Zoom",
      emptySchedule: "Les horaires seront bientôt mis à jour.",
    },
    iyengar: {
      metaTitle: "Le Yoga Iyengar",
      metaDescription: "Découvrir le Yoga Iyengar : précision de l'alignement, supports adaptés, progression et vitalité.",
      eyebrow: "Méthode & Pratique",
      heading: "Le Yoga Iyengar",
      intro: "Un yoga précis, progressif et joyeux, accessible à tous les âges et à toutes les morphologies.",
      pillarsHeading: "Les principes essentiels",
      pillars: [
        {
          title: "Précision & alignement",
          detail: "Chaque posture est guidée avec clarté pour équilibrer force, stabilité et souplesse sans forcer.",
        },
        {
          title: "Supports adaptés",
          detail: "Briques, sangles, couvertures et chaises permettent à chacun d'accéder aux bienfaits de la posture en sécurité.",
        },
        {
          title: "Progression & sérénité",
          detail: "Un séquençage réfléchi des postures et du souffle qui cultive énergie, clarté mentale et plénitude.",
        },
      ],
      ctaClasses: "Voir les horaires des cours",
      ctaContact: "Poser une question",
    },
    gallery: {
      metaTitle: "Photographie",
      metaDescription: "Carnet photographique et séries personnelles — Paris et voyages.",
      heading: "Photographie",
      intro: "Un carnet visuel en marge de l'enseignement : lumière naturelle, lieux calmes et instants choisis.",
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
      metaDescription: "Parcours d'enseignement du yoga et regard photographique à Paris.",
      heading: "À propos",
      ctaYoga: "Voir les cours de yoga",
      ctaContact: "Prendre contact",
    },
    contact: {
      metaTitle: "Contact",
      metaDescription: "Contacter par e-mail, WhatsApp ou Instagram pour les cours de yoga, stages et projets photo.",
      heading: "Contact",
      emailLabel: "E-mail",
      copyEmail: "Copier",
      copiedEmail: "Copié",
      instagramLabel: "Instagram",
      whatsappLabel: "WhatsApp",
      phoneLabel: "Téléphone",
      locationLabel: "Localisation",
      zoomReminderHeading: "Cours Zoom & informations",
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
      yoga: "Yoga Classes",
      iyengar: "Iyengar Yoga",
      gallery: "Photography",
      about: "About",
      contact: "Contact",
      legal: "Legal",
    },
    langSwitchLabel: "Passer en français",
    langSwitchShort: "FR",
    home: {
      metaTitle: "Home",
      metaDescription: "Yoga teaching in Paris (in-person classes, Zoom, private sessions, workshops) and photography journal.",
      ctaYoga: "Explore yoga classes",
      ctaIyengar: "Discover Iyengar Yoga",
      ctaAbout: "My background",
      yogaSectionEyebrow: "Teaching",
      yogaSectionHeading: "Yoga classes in Paris, online & one-on-one",
      yogaSectionLink: "Full schedule & details",
      iyengarCardEyebrow: "Method",
      iyengarCardHeading: "What is Iyengar Yoga?",
      iyengarCardLink: "Read the introduction",
      aboutTeaserLabel: "Background",
      aboutTeaserHeading: "Clear, joyful, and approachable teaching",
      aboutTeaserLink: "Read more",
      featuredPhotosEyebrow: "Visual journal",
      featuredPhotosHeading: "Photography",
      viewAllAlbums: "View all albums",
    },
    yoga: {
      metaTitle: "Yoga Classes",
      metaDescription: "Paris in-person yoga schedule, live Zoom classes, and private sessions.",
      heading: "Yoga classes",
      intro: "Classes designed for every body and experience level—in person in Paris, live on Zoom, or one-on-one.",
      iyengarBannerEyebrow: "The method",
      iyengarBannerText: "Curious about alignment, props, and the spirit of Iyengar Yoga?",
      iyengarBannerLink: "Discover Iyengar Yoga",
      studiosHeading: "In-person classes",
      studioWebsite: "Details",
      zoomEyebrow: "Online",
      zoomHeading: "Zoom classes",
      privateEyebrow: "1-on-1 · Paris",
      privateHeading: "Private sessions",
      bookCta: "Get in touch to join a class or request the Zoom link",
      emptySchedule: "Class schedule will be updated shortly.",
    },
    iyengar: {
      metaTitle: "Iyengar Yoga",
      metaDescription: "Discover Iyengar Yoga: precise alignment, supportive props, progressive sequencing, and vitality.",
      eyebrow: "Method & Practice",
      heading: "Iyengar Yoga",
      intro: "A clear, progressive, and joyful practice open to every age and body type.",
      pillarsHeading: "Core principles",
      pillars: [
        {
          title: "Precision & alignment",
          detail: "Clear guidance in every posture to cultivate strength, stability, and mobility without strain.",
        },
        {
          title: "Supportive props",
          detail: "Blocks, belts, blankets, and chairs tailor each posture safely so everyone experiences its full benefits.",
        },
        {
          title: "Progression & clarity",
          detail: "Thoughtful sequencing of postures and breathwork to nurture calm energy and mental clarity.",
        },
      ],
      ctaClasses: "View class schedule",
      ctaContact: "Ask a question",
    },
    gallery: {
      metaTitle: "Photography",
      metaDescription: "Personal photography journal and selected series from Paris and travels.",
      heading: "Photography",
      intro: "A visual journal alongside teaching: natural light, quiet places, and unhurried moments.",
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
      metaDescription: "Yoga teaching background and photography practice in Paris.",
      heading: "About",
      ctaYoga: "View yoga classes",
      ctaContact: "Get in touch",
    },
    contact: {
      metaTitle: "Contact",
      metaDescription: "Reach out by email, WhatsApp, or Instagram for yoga classes, workshops, and photography.",
      heading: "Contact",
      emailLabel: "Email",
      copyEmail: "Copy",
      copiedEmail: "Copied",
      instagramLabel: "Instagram",
      whatsappLabel: "WhatsApp",
      phoneLabel: "Phone",
      locationLabel: "Location",
      zoomReminderHeading: "Zoom classes & inquiries",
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

export interface PrimaryNavItem {
  key: RouteKey;
  label: string;
}

export function getPrimaryNavItems(lang: Lang, showIyengar: boolean): PrimaryNavItem[] {
  const nav = ui[lang].nav;
  return [
    { key: "yoga", label: nav.yoga },
    ...(showIyengar ? [{ key: "iyengar" as RouteKey, label: nav.iyengar }] : []),
    { key: "about", label: nav.about },
    { key: "gallery", label: nav.gallery },
    { key: "contact", label: nav.contact },
  ];
}
