import type { StaticImageData } from "next/image";
import maisonsArchitectures from "../media/reels/maisons-architectures.webp";

export const site = {
  name: "Volcadrone Auvergne",
  url: "https://volcadrone-auvergne.fr",
  title: "Volcadrone Auvergne | Vidéos drone FPV prêtes à poster, Clermont-Ferrand",
  description:
    "Vidéos verticales prêtes à poster pour Instagram, TikTok, YouTube et Facebook : script, drone FPV intérieur et extérieur, images au sol, montage, voix off et sous-titres. Basé à Clermont-Ferrand, interventions dans toute l'Auvergne.",
  email: "volcadrone@gmail.com",
  // Renseignez le numéro (format international, ex. "+33612345678") pour
  // activer les boutons Appeler et WhatsApp. Vide = boutons masqués.
  phone: "",
  city: "Clermont-Ferrand",
  region: "Auvergne-Rhône-Alpes",
  hours: "Lun–Ven 9h–18h · Sam 9h–12h",
  calendly: "https://calendly.com/volcadrone/30min",
  // Mesure d'audience : renseignez les identifiants pour activer Meta Pixel et
  // Google Analytics 4 (bannière de consentement affichée automatiquement).
  analytics: { metaPixel: "1698318604723339", ga4: "G-FLGV69XBFS" },
  socials: [
    { name: "Instagram", url: "https://www.instagram.com/volcadrone.auvergne/" },
    { name: "YouTube", url: "https://www.youtube.com/@VolcadroneAuvergne" },
    { name: "TikTok", url: "https://www.tiktok.com/@volcadrone_auvergne" },
    { name: "Facebook", url: "https://www.facebook.com/profile.php?id=61582387393093" },
  ],
  // Mentions légales : à compléter avant la mise en ligne (obligation LCEN).
  // Les lignes vides ne sont pas affichées ; un avertissement apparaît en dev.
  legal: {
    owner: "", // Nom et prénom de l'exploitant ou raison sociale
    status: "", // ex. "Entrepreneur individuel"
    siret: "",
    address: "", // Adresse postale complète
    director: "", // Directeur de la publication
    hostName: "", // ex. "Vercel Inc."
    hostAddress: "", // Adresse postale de l'hébergeur
  },
};

export type ContactState = {
  status: "idle" | "ok" | "error";
  message: string;
  errors?: Partial<Record<"name" | "phone" | "company" | "consent", string>>;
};

export const nav = [
  { href: "/#services", label: "Services" },
  { href: "/#showreel", label: "Vidéos" },
  { href: "/#tarifs", label: "Tarifs" },
  { href: "/#methode", label: "Méthode" },
  { href: "/#zone", label: "Zone" },
  { href: "/#faq", label: "FAQ" },
];

// Chiffres de réassurance du haut de page. À remplacer par la note Google
// (ex. « ★ 4,9 · 12 avis ») dès qu'il y a des avis.
export const proof = [
  { value: "100+", label: "Tournages" },
  { value: "10 ans", label: "De vol" },
  { value: "DGAC", label: "Pilote déclaré" },
  { value: "RC Pro", label: "Assuré" },
];

// Vidéos servies par Cloudflare R2 (bucket « volcadrone ») en production,
// depuis public/media/ en développement. Envoi : npm run media
export const media = (path: string) => (process.env.NODE_ENV === "production" ? "https://media.volcadrone-auvergne.fr" : "") + path;

// Vidéos clients 9:16 de la section « Format vertical ».
// MP4 H.264 + AAC, 720 × 1280, dans public/media/reels/ ; image d'aperçu
// WebP dans src/media/reels/. Vide : le viseur affiche l'ancien showreel.
// 1 ou 2 vidéos : la première passe dans le viseur (avec le son au clic).
// 3 et plus : carrousel au-dessus de « Inclus dans chaque vidéo ».
// Seule la première se charge à l'arrivée : mettez la vidéo construction en premier.
export const reels: { src: string; poster: StaticImageData; sector: string; place: string; result?: string }[] = [
  { src: media("/media/reels/maisons-architectures.mp4"), poster: maisonsArchitectures, sector: "Construction · Maison individuelle", place: "Maisons & Architectures" },
];

export const services = [
  {
    title: "Vidéos prêtes à poster",
    target: "Format 9:16 · Instagram, TikTok, YouTube, Facebook, LinkedIn",
    text: "Script et scénario, tournage en drone FPV intérieur et extérieur, images au sol, puis montage dynamique avec voix off et sous-titres. Vous recevez des vidéos prêtes à publier.",
  },
  {
    title: "Visite immobilière en FPV",
    target: "Agences, propriétaires, hébergements",
    text: "Le drone entre par la porte et traverse chaque pièce en un seul plan fluide, de la façade jusqu'au jardin. Une visite qui retient l'attention dès la première seconde.",
  },
  {
    title: "Entreprises locales",
    target: "Commerces, artisans, restaurants, PME",
    text: "Mettre en avant votre savoir-faire avec de la vraie vidéo : vos lieux, vos équipes, vos produits. Nous écrivons, tournons, montons et vous livrons un calendrier de publication.",
  },
  {
    title: "En supplément",
    target: "Vidéo en plus, autres formats, express",
    text: "Vidéo supplémentaire sur le même tournage, versions 16:9 ou carrées pour YouTube et LinkedIn, livraison express en 24 h.",
  },
];

export const sectors = [
  { key: "commerces", title: "Commerces & entreprises locales", text: "Boutiques, restaurants, artisans, créateurs, PME" },
  { key: "immobilier", title: "Immobilier & Construction", text: "Visites FPV, agences, promoteurs, suivi de chantier" },
  { key: "automobile", title: "Automobile & Transport", text: "Concessions, poursuites en FPV, spots publicitaires" },
  { key: "tourisme", title: "Tourisme & Loisirs", text: "Offices de tourisme, hôtels, campings, stations" },
  { key: "agriculture", title: "Agriculture & Environnement", text: "Exploitations, domaines viticoles, collectivités" },
  { key: "industrie", title: "Industrie & Énergie", text: "Parcs solaires et éoliens, usines, sites industriels" },
  { key: "institutions", title: "Institutions & Collectivités", text: "Mairies, patrimoine, écoles, associations" },
  { key: "sport", title: "Sports & Événements", text: "Clubs, festivals, concerts, team building" },
  { key: "nautisme", title: "Marinas & Nautisme", text: "Ports de plaisance, clubs nautiques, bateaux" },
] as const;

export const steps = [
  { title: "Script", text: "Échange gratuit sur vos objectifs, puis script et scénario pensés pour votre audience et la plateforme visée." },
  { title: "Tournage", text: "Drone FPV intérieur et extérieur, caméra au sol pour combiner les deux points de vue. Autorisations de vol gérées." },
  { title: "Montage", text: "Montage dynamique sur DaVinci Resolve : rythme, étalonnage, voix off, sous-titres et musique." },
  { title: "Livraison", text: "Vos vidéos arrivent prêtes à poster, avec le calendrier de publication (Pack et Abonnement)." },
];

export const faq = [
  { q: "Quels formats livrez-vous ?", a: "Des vidéos verticales 9:16 prêtes à poster sur Instagram, TikTok, YouTube Shorts et Facebook. En option, une version 16:9 ou 1:1 pour YouTube et LinkedIn (+120 €)." },
  { q: "Faites-vous la voix off et les sous-titres ?", a: "Oui. Nous écrivons le script, enregistrons la voix off et ajoutons les sous-titres : vous n'avez rien à préparer." },
  { q: "Gérez-vous aussi la stratégie sur les réseaux ?", a: "Oui. Le Pack et l'Abonnement incluent un calendrier de publication. Pour aller plus loin (stratégie, Meta Ads), la formule Sur mesure se construit sur devis." },
  { q: "Pouvez-vous filmer en intérieur ?", a: "Oui. Nos drones FPV compacts, assemblés par nos soins, passent les portes et traversent les pièces en toute sécurité : idéal pour l'immobilier et les commerces." },
  { q: "Quels sont vos délais de livraison ?", a: "Sous 72 h après le tournage pour un Reel, sous 7 jours pour un Pack. Besoin plus vite ? Livraison express en 24 h, en option (+30 %)." },
  { q: "Intervenez-vous en dehors de Clermont-Ferrand ?", a: "Oui. Le déplacement est gratuit dans un rayon de 40 km autour de Clermont-Ferrand. De 40 à 80 km : +40 €. De 80 à 120 km : +80 €. Au-delà, partout en France, sur devis." },
  { q: "Qui gère les autorisations de vol ?", a: "Nous prenons en charge toutes les démarches administratives nécessaires avant le tournage." },
  { q: "Proposez-vous des formules sur mesure ?", a: "Oui. Chaque devis est adapté à votre besoin : durée, lieux, formats de livraison et droits d'utilisation." },
];



// Matériel : drones assemblés par Volcadrone. Pour afficher une vraie photo à
// la place du dessin, déposez-la dans public/media/ et renseignez "photo".
export const fleet = [
  { kind: "whoop", name: "Cinewhoop intérieur", role: "Visites et lieux fermés", photo: "",
    specs: [["Vol", "Passe les portes, traverse les pièces"], ["Sécurité", "Hélices protégées"], ["Pour", "Immobilier, commerces, restaurants"]] },
  { kind: "fpv", name: "FPV de poursuite", role: "Vitesse et trajectoires libres", photo: "",
    specs: [["Vol", "Suit voitures et personnes au plus près"], ["Image", "Vidéo 4K stabilisée"], ["Pour", "Automobile, sport, extérieurs"]] },
  { kind: "ground", name: "Caméra au sol", role: "Le second point de vue", photo: "",
    specs: [["Rôle", "Plans au sol combinés à l'aérien"], ["Stabilisation", "Nacelle motorisée"], ["Pour", "Portraits, produits, détails"]] },
  { kind: "post", name: "Montage DaVinci", role: "Prêt à poster", photo: "",
    specs: [["Formats", "9:16, et 16:9 ou 1:1 sur demande"], ["Finition", "Voix off, sous-titres, étalonnage"], ["Délai", "72 h (Reel), 7 jours (Pack)"]] },
] as const;

// Grille tarifaire : alimente les billets de la section Tarifs et le simulateur.
export const pricing = {
  tax: "HT",
  types: [
    { id: "reel", label: "Reel FPV", price: 690, unit: "" },
    { id: "pack", label: "Pack tournage", price: 1490, unit: "" },
    { id: "abo", label: "Abonnement", price: 990, unit: "/mois" },
    { id: "custom", label: "Sur mesure", price: 0, unit: "" },
  ],
  options: [
    { id: "format", label: "Version 16:9 ou 1:1", price: 120, pct: 0 },
    { id: "extra", label: "Vidéo supplémentaire (même tournage)", price: 290, pct: 0 },
    { id: "express", label: "Livraison express 24 h", price: 0, pct: 30 }, // +30 % du total
  ],
};

// Formules proposées dans le formulaire de contact
export const formulas = ["Reel FPV", "Pack tournage", "Abonnement", "Sur mesure"];
