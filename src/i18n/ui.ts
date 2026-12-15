import type { Lang, RouteKey } from "../lib/types";

export interface UiStrings {
  skipToContent: string;
  menuLabel: string;
  mobileNavAria: string;
  footerNavAria: string;
  nav: {
    home: string;
    yoga: string;
    private: string;
    iyengar: string;
    gallery: string;
    about: string;
    contact: string;
    legal: string;
  };
  langMenuLabel: string;
  langMenuAria: string;
  home: {
    metaTitle: string;
    metaDescription: string;
    ctaYoga: string;
    ctaIyengar: string;
    ctaAbout: string;
    yogaSectionEyebrow: string;
    yogaSectionHeading: string;
    zoomEyebrow: string;
    zoomHeading: string;
    zoomCta: string;
    privateEyebrow: string;
    privateHeading: string;
    privateCta: string;
    studiosStripTitle: string;
    studiosStripNote: string;
    yogaSectionLink: string;
    iyengarCardEyebrow: string;
    iyengarCardHeading: string;
    iyengarCardLink: string;
    aboutTeaserLabel: string;
    aboutTeaserHeading: string;
    aboutTeaserLink: string;
    featuredPhotosEyebrow: string;
    featuredPhotosHeading: string;
    featuredPhotosIntro: string;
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
    studiosNote: string;
    studioEyebrow: string;
    studioWebsite: string;
    zoomEyebrow: string;
    zoomHeading: string;
    zoomCta: string;
    privateEyebrow: string;
    privateHeading: string;
    privateCta: string;
    privateMoreLink: string;
    bookCta: string;
    emptySchedule: string;
  };
  privateClasses: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    heading: string;
    intro: string;
    formatsHeading: string;
    formats: Array<{ eyebrow: string; title: string; detail: string }>;
    equipmentEyebrow: string;
    equipmentHeading: string;
    equipmentIntro: string;
    equipmentSteps: Array<{ title: string; detail: string }>;
    stepsEyebrow: string;
    stepsHeading: string;
    steps: Array<{ title: string; detail: string }>;
    practicalHeading: string;
    practicalItems: Array<{ label: string; value: string }>;
    ctaContact: string;
    ctaAllClasses: string;
    ctaIyengar: string;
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
    hobbyEyebrow: string;
    hobbyHeading: string;
    hobbyBody: string;
    hobbyLink: string;
  };
  contact: {
    metaTitle: string;
    metaDescription: string;
    heading: string;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      themeLabel: string;
      themePlaceholder: string;
      themes: Record<
        "studio_classes" | "zoom_classes" | "private_classes" | "other",
        string
      >;
      levelLabel: string;
      levelPlaceholder: string;
      levels: Record<"beginner" | "intermediate" | "advanced" | "unsure", string>;
      subjectLabel: string;
      subjectPlaceholder: string;
      messageLabel: string;
      messageHint: string;
      messagePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      phoneLabel: string;
      phoneOptionalTag: string;
      phonePlaceholder: string;
      submitLabel: string;
      submittingLabel: string;
      privacyNotice: string;
      privacyLinkLabel: string;
      noscriptNotice: string;
      successTitle: string;
      successBody: string;
      errorGeneric: string;
      errorRateLimited: string;
      errorTooFast: string;
      errorUnavailable: string;
      errors: {
        nameRequired: string;
        nameTooShort: string;
        nameTooLong: string;
        themeRequired: string;
        levelRequired: string;
        subjectRequired: string;
        subjectTooShort: string;
        subjectTooLong: string;
        messageRequired: string;
        messageTooShort: string;
        messageTooLong: string;
        emailRequired: string;
        emailInvalid: string;
        phoneInvalid: string;
      };
    };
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
      private: "Cours privés",
      iyengar: "Yoga Iyengar",
      gallery: "Carnet photo",
      about: "Me connaître",
      contact: "Contact",
      legal: "Mentions légales",
    },
    langMenuLabel: "Langues",
    langMenuAria: "Choisir la langue",
    home: {
      metaTitle: "Accueil",
      metaDescription: "Cours de Yoga Iyengar à Paris (en salle, sur Zoom tous niveaux et tous âges, y compris les plus de 65 ans, et séances privées) et carnet photo personnel.",
      ctaYoga: "Cours Zoom & privés",
      ctaIyengar: "Découvrir le Yoga Iyengar",
      ctaAbout: "Me connaître",
      yogaSectionEyebrow: "Enseignement",
      yogaSectionHeading: "Pratiquer en direct sur Zoom ou en cours privé à Paris",
      zoomEyebrow: "En direct · Où que vous soyez",
      zoomHeading: "Cours collectifs sur Zoom",
      zoomCta: "Recevoir les créneaux & le lien Zoom",
      privateEyebrow: "Sur mesure · Paris & Zoom · FR / EN / ES",
      privateHeading: "Cours privés",
      privateCta: "Découvrir les cours privés",
      studiosStripTitle: "En studio à Paris",
      studiosStripNote: "J'enseigne également chaque semaine en cours collectifs à Paris :",
      yogaSectionLink: "Tous les détails des cours",
      iyengarCardEyebrow: "Méthode",
      iyengarCardHeading: "Qu'est-ce que le Yoga Iyengar ?",
      iyengarCardLink: "Lire la présentation",
      aboutTeaserLabel: "Me connaître",
      aboutTeaserHeading: "Une pratique précise, joyeuse et humaine",
      aboutTeaserLink: "Faire connaissance",
      featuredPhotosEyebrow: "Hors du tapis",
      featuredPhotosHeading: "Carnet photo",
      featuredPhotosIntro: "En dehors des cours, j'aime marcher appareil en main dans les jardins de Paris et en voyage. Je partage ici quelques photos personnelles, simplement pour le plaisir du regard.",
      viewAllAlbums: "Ouvrir le carnet photo",
    },
    yoga: {
      metaTitle: "Cours de Yoga",
      metaDescription: "Cours collectifs de Yoga Iyengar en salle à Paris, séances en direct sur Zoom et cours privés.",
      heading: "Cours de yoga",
      intro: "Pratiquez en direct depuis chez vous sur Zoom, en séance privée sur mesure à Paris ou en ligne (en français, anglais ou espagnol), ou en cours collectifs en salle.",
      iyengarBannerEyebrow: "La méthode",
      iyengarBannerText: "Envie d'en savoir plus sur la précision, les supports et l'esprit du Yoga Iyengar ?",
      iyengarBannerLink: "Découvrir le Yoga Iyengar",
      studiosHeading: "Cours collectifs en salle à Paris",
      studiosNote: "Les horaires, niveaux et inscriptions sont tenus à jour directement sur le site de chaque studio.",
      studioEyebrow: "En salle · Paris",
      studioWebsite: "Cours & horaires",
      zoomEyebrow: "En direct · Où que vous soyez",
      zoomHeading: "Cours collectifs sur Zoom",
      zoomCta: "Recevoir les créneaux & le lien Zoom",
      privateEyebrow: "Sur mesure · Paris & Zoom · FR / EN / ES",
      privateHeading: "Cours privés",
      privateCta: "Demander un cours privé",
      privateMoreLink: "Voir les détails des cours privés",
      bookCta: "Me contacter pour rejoindre un cours ou recevoir le lien Zoom",
      emptySchedule: "Les informations sur les cours en salle seront bientôt mises à jour.",
    },
    privateClasses: {
      metaTitle: "Cours privés de Yoga à Paris & sur Zoom",
      metaDescription: "Cours particuliers de Yoga Iyengar à Paris (à domicile ou en salle) et en direct sur Zoom, en individuel ou en petit groupe, adaptés au matériel disponible chez vous.",
      eyebrow: "Sur mesure · Paris & Zoom · FR / EN / ES",
      heading: "Cours privés de yoga",
      intro: "Un accompagnement attentif et progressif, construit autour de votre corps, de votre rythme et de vos objectifs — en individuel, en petit groupe ou en direct sur Zoom.",
      formatsHeading: "Trois formats selon vos envies",
      formats: [
        {
          eyebrow: "Individuel · Paris",
          title: "À domicile ou en salle",
          detail: "Une séance entièrement dédiée à votre pratique, pour débuter sereinement, approfondir le Yoga Iyengar ou travailler des besoins particuliers (mobilité, dos, reprise, souffle).",
        },
        {
          eyebrow: "Petit groupe",
          title: "Entre proches ou collègues",
          detail: "En duo, entre amis, en famille ou au sein d'une petite équipe à Paris : la convivialité d'une pratique partagée avec des ajustements précis pour chacun.",
        },
        {
          eyebrow: "En direct · Où que vous soyez",
          title: "Cours privé sur Zoom",
          detail: "Le même suivi sur mesure en visioconférence, idéal si vous voyagez, travaillez depuis chez vous ou habitez en dehors de Paris.",
        },
      ],
      equipmentEyebrow: "Matériel & supports",
      equipmentHeading: "Une pratique adaptable au matériel dont vous disposez",
      equipmentIntro: "Pas besoin d'être équipé comme un studio pour commencer. Dans l'esprit du Yoga Iyengar, chaque séance s'adapte à ce que vous avez sous la main et évolue avec vous.",
      equipmentSteps: [
        {
          title: "Avec les objets de la maison",
          detail: "Un tapis, un mur dégagé, une chaise stable, une couverture ferme, des livres épais ou une ceinture suffisent pour construire des postures précises et sûres.",
        },
        {
          title: "Jusqu'aux équipements dédiés",
          detail: "Si vous disposez déjà de briques, sangles, couvertures de yoga, chaise ou bolster — ou si vous souhaitez vous équiper progressivement — nous les intégrons pleinement à votre progression.",
        },
      ],
      stepsEyebrow: "Déroulement",
      stepsHeading: "Comment ça se passe ?",
      steps: [
        {
          title: "Vous m'écrivez",
          detail: "Précisez le format souhaité (individuel, petit groupe ou Zoom), votre niveau et vos disponibilités.",
        },
        {
          title: "Nous organisons la séance",
          detail: "Nous convenons ensemble du créneau, du lieu (domicile, salle à Paris ou Zoom) et du tarif.",
        },
        {
          title: "Vous pratiquez à votre rythme",
          detail: "Une séance construite pour vous, progressive et adaptée au matériel dont vous disposez.",
        },
      ],
      practicalHeading: "En pratique",
      practicalItems: [
        { label: "Lieux", value: "À domicile ou en salle à Paris, et en direct sur Zoom" },
        { label: "Formats", value: "Séance individuelle ou en petit groupe" },
        { label: "Niveaux", value: "Tous niveaux et tous âges, du débutant complet au pratiquant régulier" },
        { label: "Langues", value: "Français, anglais ou espagnol" },
      ],
      ctaContact: "Demander un cours privé",
      ctaAllClasses: "Voir tous les cours de yoga",
      ctaIyengar: "Découvrir le Yoga Iyengar",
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
      ctaClasses: "Voir les cours de yoga",
      ctaContact: "Poser une question",
    },
    gallery: {
      metaTitle: "Carnet photo",
      metaDescription: "Carnet photo personnel : promenades dans les jardins de Paris, lumière naturelle et instants choisis.",
      heading: "Carnet photo",
      intro: "La photographie est un loisir qui m'accompagne en marge des cours. Au fil de mes promenades à Paris et en voyage, j'aime prendre le temps d'observer les arbres, les statues, la lumière et les instants calmes.",
      photoSingular: "photo",
      photoPlural: "photos",
      emptyAlbums: "De nouveaux albums personnels seront bientôt partagés ici.",
      openAlbum: "Feuilleter l'album",
    },
    album: {
      backToGallery: "Retour au carnet photo",
      emptyPhotos: "Cet album ne contient pas encore de photographies.",
      openPhotoAria: "Agrandir la photographie",
      lightboxClose: "Fermer",
      lightboxPrev: "Précédente",
      lightboxNext: "Suivante",
      photoLabel: "Photo",
    },
    about: {
      metaTitle: "Me connaître",
      metaDescription: "Mon parcours dans le Yoga Iyengar à Paris, ma façon d'enseigner et mon goût pour la photographie en dehors des cours.",
      heading: "Me connaître",
      ctaYoga: "Voir les cours de yoga",
      ctaContact: "M'écrire",
      hobbyEyebrow: "Hors du tapis",
      hobbyHeading: "Un œil curieux, appareil en main",
      hobbyBody: "En dehors des cours de yoga, je prends plaisir à photographier ce qui retient mon attention en promenade : les feuillages d'automne, les statues des jardins parisiens, la lumière d'un matin calme. Ce carnet photo est un jardin secret que je partage ici pour laisser voir aussi qui je suis en dehors de l'enseignement.",
      hobbyLink: "Feuilleter mon carnet photo",
    },
    contact: {
      metaTitle: "Contact",
      metaDescription: "Formulaire de contact pour les cours de yoga à Paris, les cours sur Zoom et les séances privées.",
      heading: "Contact",
      form: {
        nameLabel: "Nom",
        namePlaceholder: "Votre prénom et nom",
        themeLabel: "Thème",
        themePlaceholder: "Choisir un thème…",
        themes: {
          studio_classes: "Cours collectifs à Paris",
          zoom_classes: "Cours collectifs sur Zoom",
          private_classes: "Cours privés",
          other: "Autre",
        },
        levelLabel: "Niveau",
        levelPlaceholder: "Choisir votre niveau…",
        levels: {
          beginner: "Débutant·e",
          intermediate: "Intermédiaire",
          advanced: "Avancé·e",
          unsure: "Je ne sais pas",
        },
        subjectLabel: "Sujet",
        subjectPlaceholder: "Ex. Demande de lien Zoom, cours d'essai…",
        messageLabel: "Message",
        messageHint:
          "N'hésitez pas à indiquer toute information utile (âge avancé, contraintes médicales ou blessures, disponibilités…).",
        messagePlaceholder: "Écrivez votre message ici…",
        emailLabel: "Adresse e-mail",
        emailPlaceholder: "prenom@exemple.fr",
        phoneLabel: "Téléphone",
        phoneOptionalTag: "optionnel",
        phonePlaceholder: "+33 6 …",
        submitLabel: "Envoyer le message",
        submittingLabel: "Envoi en cours…",
        privacyNotice:
          "Vos informations sont utilisées uniquement pour répondre à votre message et ne sont jamais partagées ni revendues.",
        privacyLinkLabel: "Mentions légales",
        noscriptNotice:
          "JavaScript doit être activé pour envoyer un message via ce formulaire sécurisé.",
        successTitle: "Message envoyé",
        successBody: "Merci pour votre message. Je vous répondrai dès que possible par e-mail.",
        errorGeneric:
          "Une erreur est survenue lors de l'envoi. Merci de réessayer dans quelques instants.",
        errorRateLimited:
          "Un message vient déjà d'être envoyé récemment. Merci de patienter une minute avant de réessayer.",
        errorTooFast:
          "L'envoi a semblé trop rapide. Vérifiez vos informations puis réessayez dans un instant.",
        errorUnavailable:
          "Le service d'envoi du formulaire n'est pas encore activé sur cet environnement d'aperçu.",
        errors: {
          nameRequired: "Merci d'indiquer votre nom.",
          nameTooShort: "Votre nom doit contenir au moins 2 caractères.",
          nameTooLong: "Votre nom ne doit pas dépasser 100 caractères.",
          themeRequired: "Merci de choisir un thème.",
          levelRequired: "Merci d'indiquer votre niveau de pratique.",
          subjectRequired: "Merci d'indiquer un sujet.",
          subjectTooShort: "Le sujet doit contenir au moins 3 caractères.",
          subjectTooLong: "Le sujet ne doit pas dépasser 150 caractères.",
          messageRequired: "Merci d'écrire votre message.",
          messageTooShort: "Votre message doit contenir au moins 10 caractères.",
          messageTooLong: "Votre message ne doit pas dépasser 3 000 caractères.",
          emailRequired: "Merci d'indiquer votre adresse e-mail.",
          emailInvalid: "Merci de saisir une adresse e-mail valide (ex. prenom@exemple.fr).",
          phoneInvalid: "Merci de saisir un numéro de téléphone valide ou de laisser ce champ vide.",
        },
      },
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
      private: "Private Classes",
      iyengar: "Iyengar Yoga",
      gallery: "Photo Journal",
      about: "My Story",
      contact: "Contact",
      legal: "Legal",
    },
    langMenuLabel: "Languages",
    langMenuAria: "Choose language",
    home: {
      metaTitle: "Home",
      metaDescription: "Iyengar Yoga classes in Paris (in-person, live Zoom for all levels and all ages, including 65+, and private sessions) and a personal photo journal.",
      ctaYoga: "Zoom & private classes",
      ctaIyengar: "Discover Iyengar Yoga",
      ctaAbout: "My story",
      yogaSectionEyebrow: "Teaching",
      yogaSectionHeading: "Practice live on Zoom or privately in Paris",
      zoomEyebrow: "Live online · Wherever you are",
      zoomHeading: "Live group Zoom classes",
      zoomCta: "Request schedule & Zoom link",
      privateEyebrow: "Tailored · Paris & Zoom · EN / FR / ES",
      privateHeading: "Private sessions",
      privateCta: "Explore private classes",
      studiosStripTitle: "In Paris studios",
      studiosStripNote: "I also teach weekly in-person group classes in Paris:",
      yogaSectionLink: "All class details",
      iyengarCardEyebrow: "Method",
      iyengarCardHeading: "What is Iyengar Yoga?",
      iyengarCardLink: "Read the introduction",
      aboutTeaserLabel: "My story",
      aboutTeaserHeading: "Precise, joyful, and human teaching",
      aboutTeaserLink: "Read my story",
      featuredPhotosEyebrow: "Off the mat",
      featuredPhotosHeading: "Photo Journal",
      featuredPhotosIntro: "Outside the studio, I enjoy wandering through Parisian gardens and travels with a camera. A few personal photographs shared simply for the joy of looking.",
      viewAllAlbums: "Open photo journal",
    },
    yoga: {
      metaTitle: "Yoga Classes",
      metaDescription: "In-person Iyengar Yoga classes in Paris studios, live Zoom classes, and private sessions.",
      heading: "Yoga classes",
      intro: "Practice live from home on Zoom, in tailored private sessions in Paris or online (in English, French, or Spanish), or in Paris group studios.",
      iyengarBannerEyebrow: "The method",
      iyengarBannerText: "Curious about alignment, props, and the spirit of Iyengar Yoga?",
      iyengarBannerLink: "Discover Iyengar Yoga",
      studiosHeading: "In-person classes in Paris",
      studiosNote: "Schedules, levels, and bookings are kept up to date directly on each studio's website.",
      studioEyebrow: "In studio · Paris",
      studioWebsite: "Classes & schedule",
      zoomEyebrow: "Live online · Wherever you are",
      zoomHeading: "Live group Zoom classes",
      zoomCta: "Request schedule & Zoom link",
      privateEyebrow: "Tailored · Paris & Zoom · EN / FR / ES",
      privateHeading: "Private sessions",
      privateCta: "Inquire about private sessions",
      privateMoreLink: "Explore private classes",
      bookCta: "Get in touch to join a class or request the Zoom link",
      emptySchedule: "In-person studio details will be updated shortly.",
    },
    privateClasses: {
      metaTitle: "Private Yoga Classes in Paris & on Zoom",
      metaDescription: "Private Iyengar Yoga sessions in Paris (at home or in studio) and live on Zoom, one-on-one or in small groups, adapted to the equipment you have available.",
      eyebrow: "Tailored · Paris & Zoom · EN / FR / ES",
      heading: "Private yoga classes",
      intro: "Attentive, progressive guidance shaped around your body, pace, and goals — one-on-one, in a small group, or live on Zoom.",
      formatsHeading: "Three ways to practice",
      formats: [
        {
          eyebrow: "One-on-one · Paris",
          title: "At home or in studio",
          detail: "A session fully dedicated to your practice — whether starting with solid foundations, deepening Iyengar alignment, or addressing specific needs (mobility, back care, recovery, breath).",
        },
        {
          eyebrow: "Small group",
          title: "With friends, family, or colleagues",
          detail: "Duos, friends, family, or small workplace groups in Paris: the warmth of practicing together with attentive individual adjustments for each person.",
        },
        {
          eyebrow: "Live online · Anywhere",
          title: "Private sessions on Zoom",
          detail: "The same tailored guidance live via video, ideal when traveling, working from home, or living outside Paris.",
        },
      ],
      equipmentEyebrow: "Props & equipment",
      equipmentHeading: "Adapted to whatever equipment you have",
      equipmentIntro: "You do not need a fully equipped studio to begin. In the spirit of Iyengar Yoga, every session adapts to what you already have and grows with your practice.",
      equipmentSteps: [
        {
          title: "Starting with everyday household items",
          detail: "A mat, a clear wall, a sturdy chair, a firm blanket, thick books, or a belt are enough to build safe, well-aligned postures right at home.",
        },
        {
          title: "Up to dedicated yoga props",
          detail: "If you already have blocks, straps, yoga blankets, a yoga chair, or a bolster — or choose to add them over time — we integrate them fully into your progression.",
        },
      ],
      stepsEyebrow: "Getting started",
      stepsHeading: "How it works",
      steps: [
        {
          title: "Send a message",
          detail: "Share your preferred format (one-on-one, small group, or Zoom), experience level, and availability.",
        },
        {
          title: "Plan your session",
          detail: "We agree together on the time slot, setting (at home, Paris studio, or Zoom), and rate.",
        },
        {
          title: "Practice at your pace",
          detail: "A progressive session shaped around your needs and adapted to whatever equipment you have.",
        },
      ],
      practicalHeading: "Practical details",
      practicalItems: [
        { label: "Location", value: "At home or in studio in Paris, and live on Zoom" },
        { label: "Formats", value: "One-on-one or small-group sessions" },
        { label: "Levels", value: "All levels and ages, from complete beginners to experienced practitioners" },
        { label: "Languages", value: "English, French, or Spanish" },
      ],
      ctaContact: "Inquire about private classes",
      ctaAllClasses: "View all yoga classes",
      ctaIyengar: "Discover Iyengar Yoga",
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
      ctaClasses: "View yoga classes",
      ctaContact: "Ask a question",
    },
    gallery: {
      metaTitle: "Photo Journal",
      metaDescription: "Personal photo journal: unhurried walks through Parisian gardens, natural light, and quiet moments.",
      heading: "Photo Journal",
      intro: "Photography is a personal hobby I carry alongside teaching. On walks around Paris and during travels, I love pausing for trees, garden statues, morning light, and quiet everyday moments.",
      photoSingular: "photo",
      photoPlural: "photos",
      emptyAlbums: "New personal albums will be shared here soon.",
      openAlbum: "Browse album",
    },
    album: {
      backToGallery: "Back to photo journal",
      emptyPhotos: "This album does not contain any photographs yet.",
      openPhotoAria: "Enlarge photograph",
      lightboxClose: "Close",
      lightboxPrev: "Previous",
      lightboxNext: "Next",
      photoLabel: "Photo",
    },
    about: {
      metaTitle: "My Story",
      metaDescription: "My journey with Iyengar Yoga in Paris, how I teach, and my personal love for photography off the mat.",
      heading: "My Story",
      ctaYoga: "View yoga classes",
      ctaContact: "Write to me",
      hobbyEyebrow: "Off the mat",
      hobbyHeading: "A curious eye, camera in hand",
      hobbyBody: "Outside of teaching yoga, I enjoy photographing whatever catches my eye on unhurried walks: autumn leaves, quiet statues in Parisian gardens, the light of a calm morning. This photo journal is a personal space I share simply to show another side of who I am beyond the studio.",
      hobbyLink: "Browse my photo journal",
    },
    contact: {
      metaTitle: "Contact",
      metaDescription: "Contact form for Paris yoga classes, live Zoom sessions, and private lessons.",
      heading: "Contact",
      form: {
        nameLabel: "Name",
        namePlaceholder: "Your full name",
        themeLabel: "Topic",
        themePlaceholder: "Select a topic…",
        themes: {
          studio_classes: "Paris group classes",
          zoom_classes: "Live group Zoom classes",
          private_classes: "Private sessions",
          other: "Other",
        },
        levelLabel: "Level",
        levelPlaceholder: "Select your level…",
        levels: {
          beginner: "Beginner",
          intermediate: "Intermediate",
          advanced: "Advanced",
          unsure: "Not sure",
        },
        subjectLabel: "Subject",
        subjectPlaceholder: "e.g. Zoom link request, trial class…",
        messageLabel: "Message",
        messageHint:
          "Feel free to mention any helpful information (older age, medical constraints or injuries, availability…).",
        messagePlaceholder: "Write your message here…",
        emailLabel: "Email address",
        emailPlaceholder: "name@example.com",
        phoneLabel: "Phone number",
        phoneOptionalTag: "optional",
        phonePlaceholder: "+33 6 …",
        submitLabel: "Send message",
        submittingLabel: "Sending…",
        privacyNotice:
          "Your details are used solely to reply to your message and are never shared or sold.",
        privacyLinkLabel: "Legal notice",
        noscriptNotice:
          "JavaScript must be enabled to send a message through this private contact form.",
        successTitle: "Message sent",
        successBody: "Thank you for your message. I will reply by email as soon as possible.",
        errorGeneric:
          "Something went wrong while sending your message. Please try again in a moment.",
        errorRateLimited:
          "A message was just sent recently. Please wait one minute before trying again.",
        errorTooFast:
          "The submission appeared too quick. Please check your details and try again in a moment.",
        errorUnavailable:
          "Contact form delivery is not enabled yet on this preview environment.",
        errors: {
          nameRequired: "Please enter your name.",
          nameTooShort: "Your name must be at least 2 characters long.",
          nameTooLong: "Your name must be 100 characters or fewer.",
          themeRequired: "Please choose a topic.",
          levelRequired: "Please select your practice level.",
          subjectRequired: "Please enter a subject.",
          subjectTooShort: "The subject must be at least 3 characters long.",
          subjectTooLong: "The subject must be 150 characters or fewer.",
          messageRequired: "Please enter your message.",
          messageTooShort: "Your message must be at least 10 characters long.",
          messageTooLong: "Your message must be 3,000 characters or fewer.",
          emailRequired: "Please enter your email address.",
          emailInvalid: "Please enter a valid email address (e.g. name@example.com).",
          phoneInvalid: "Please enter a valid phone number or leave this field blank.",
        },
      },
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
    { key: "private", label: nav.private },
    ...(showIyengar ? [{ key: "iyengar" as RouteKey, label: nav.iyengar }] : []),
    { key: "about", label: nav.about },
    { key: "contact", label: nav.contact },
  ];
}
