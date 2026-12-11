export type Theme = {
  id: string;
  nom: string;
  description: string;
  fond: string;
  surface: string;
  texte: string;
  doux: string;
  accent: string;
  texteAccent: string;
  degrade: string;
  policeTitre: string;
  policeTexte: string;
  arrondi: string;
  bouton: string;
};

export const THEMES: Theme[] = [
  {
    id: "elegance",
    nom: "Élégance",
    description: "Intemporel et raffiné",
    fond: "#F7F1EB",
    surface: "#FFFFFF",
    texte: "#2B1E1A",
    doux: "#8C7B70",
    accent: "#2B1E1A",
    texteAccent: "#F7F1EB",
    degrade: "linear-gradient(160deg,#EADBCB,#F7F1EB)",
    policeTitre: "font-elegance",
    policeTexte: "font-sans",
    arrondi: "rounded-none",
    bouton: "rounded-none",
  },
  {
    id: "baddie",
    nom: "Baddie",
    description: "Rose, fun et audacieux",
    fond: "#FFE4EF",
    surface: "#FFFFFF",
    texte: "#2A1020",
    doux: "#B0577F",
    accent: "#F06BA8",
    texteAccent: "#FFFFFF",
    degrade: "linear-gradient(160deg,#F9B8D3,#FFE4EF)",
    policeTitre: "font-mono uppercase",
    policeTexte: "font-mono",
    arrondi: "rounded-2xl",
    bouton: "rounded-full",
  },
  {
    id: "aura",
    nom: "Aura",
    description: "Doux, rêveur, lilas",
    fond: "#F8F4FD",
    surface: "#FFFFFF",
    texte: "#3D2E5C",
    doux: "#8A7BA8",
    accent: "#A98BD9",
    texteAccent: "#FFFFFF",
    degrade: "linear-gradient(140deg,#EDE4FA,#FBE3E8)",
    policeTitre: "font-display italic",
    policeTexte: "font-sans",
    arrondi: "rounded-3xl",
    bouton: "rounded-full",
  },
  {
    id: "glow",
    nom: "Glow",
    description: "Beauté et éclat",
    fond: "#FCF1EF",
    surface: "#FFFFFF",
    texte: "#5A2A33",
    doux: "#B07B83",
    accent: "#D98A94",
    texteAccent: "#FFFFFF",
    degrade: "linear-gradient(160deg,#F6D9D5,#FCF1EF)",
    policeTitre: "font-display",
    policeTexte: "font-sans",
    arrondi: "rounded-2xl",
    bouton: "rounded-full",
  },
  {
    id: "minuit",
    nom: "Minuit",
    description: "Chic et mystérieux",
    fond: "#15100E",
    surface: "#221A17",
    texte: "#F3E9DC",
    doux: "#B8A592",
    accent: "#D4A373",
    texteAccent: "#15100E",
    degrade: "linear-gradient(160deg,#2B1E1A,#15100E)",
    policeTitre: "font-elegance",
    policeTexte: "font-sans",
    arrondi: "rounded-none",
    bouton: "rounded-none",
  },
];

// Trouve le thème d'une boutique (Élégance par défaut)
export function trouverTheme(id: string | null) {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}