"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

// Fait apparaître un bloc en douceur quand on arrive dessus
function Apparition({
  children,
  delai = 0,
  className = "",
}: {
  children: React.ReactNode;
  delai?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, delay: delai, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

const THEMES = [
  { nom: "Élégance", desc: "Intemporel et raffiné", exemple: "Maison Awa", fond: "#F3ECE4", texte: "#2B1E1A", police: "font-elegance" },
  { nom: "Baddie", desc: "Rose, fun et audacieux", exemple: "BADDIE SHOP", fond: "#F4A7C6", texte: "#FFFFFF", police: "font-mono uppercase" },
  { nom: "Aura", desc: "Doux, rêveur, lilas", exemple: "Aura Studio", fond: "linear-gradient(140deg,#EDE4FA,#FBE3E8)", texte: "#3D2E5C", police: "font-display italic" },
  { nom: "Glow", desc: "Beauté et éclat", exemple: "Glow Skin", fond: "#F6D9D5", texte: "#7A3E48", police: "font-display" },
  { nom: "Minuit", desc: "Chic et mystérieux", exemple: "Noir & Or", fond: "#1E1512", texte: "#E9D8B4", police: "font-elegance" },
];

const MINI_PRODUITS = [
  "linear-gradient(160deg,#E8C4C0,#B76E79)",
  "linear-gradient(160deg,#F3ECE4,#C9B8E8)",
  "linear-gradient(160deg,#F2CC8F,#E07A5F)",
  "linear-gradient(160deg,#C9B8E8,#8C7B70)",
];

export default function Home() {
  const [intro, setIntro] = useState(true);

  useEffect(() => {
    const minuteur = setTimeout(() => setIntro(false), 2300);
    return () => clearTimeout(minuteur);
  }, []);

  const D = 2.3; // le reste de la page commence après l'ouverture

  return (
    <main className="min-h-screen bg-creme text-espresso overflow-x-hidden">
      {/* ===== OUVERTURE ===== */}
      <AnimatePresence>
        {intro && (
          <motion.div
            className="fixed inset-0 z-50 bg-espresso flex items-center justify-center"
            exit={{ y: "-100%" }}
            transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="flex overflow-hidden">
              {"nafa".split("").map((lettre, i) => (
                <motion.span
                  key={i}
                  className="font-display italic text-creme text-8xl sm:text-9xl"
                  initial={{ y: 120, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.2 + i * 0.12, ease: EASE }}
                >
                  {lettre}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== MENU ===== */}
      <header className="max-w-6xl mx-auto flex items-center justify-between px-6 py-6">
        <p className="font-display italic text-4xl">nafa</p>
        <nav className="hidden sm:flex items-center gap-8 text-sm tracking-wide text-taupe">
          <a href="#themes" className="hover:text-espresso">Thèmes</a>
          <a href="#etapes" className="hover:text-espresso">Comment ça marche</a>
          <Link href="/connexion" className="hover:text-espresso">Se connecter</Link>
        </nav>
        <Link
          href="/inscription"
          className="bg-espresso text-creme text-xs tracking-[0.2em] uppercase px-5 py-3"
        >
          Créer ma boutique
        </Link>
      </header>

      {/* ===== ACCUEIL ===== */}
      <section className="max-w-6xl mx-auto px-6 pt-10 pb-24 grid lg:grid-cols-2 gap-16 items-center">
        <div className="flex flex-col gap-8">
          <motion.p
            className="text-xs tracking-[0.3em] uppercase text-rosegold"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: D, duration: 1 }}
          >
            La boutique en ligne des vendeuses
          </motion.p>

          <h1 className="font-display text-6xl sm:text-8xl leading-[0.95]">
            {["Ta", "boutique,"].map((mot, i) => (
              <span key={i} className="inline-block overflow-hidden mr-4">
                <motion.span
                  className="inline-block"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: D + 0.1 + i * 0.12, duration: 0.9, ease: EASE }}
                >
                  {mot}
                </motion.span>
              </span>
            ))}
            <br />
            {["ton", "style."].map((mot, i) => (
              <span key={i} className="inline-block overflow-hidden mr-4">
                <motion.span
                  className="inline-block italic text-rosegold"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: D + 0.35 + i * 0.12, duration: 0.9, ease: EASE }}
                >
                  {mot}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            className="text-lg text-taupe max-w-md leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: D + 0.7, duration: 0.9, ease: EASE }}
          >
            Crée une boutique qui te ressemble en 2 minutes. Partage un seul lien
            sur Instagram, TikTok ou WhatsApp, et reçois tes commandes directement sur WhatsApp.
          </motion.p>

          <motion.div
            className="flex flex-wrap gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: D + 0.9, duration: 0.9, ease: EASE }}
          >
            <Link
              href="/inscription"
              className="bg-espresso text-creme text-xs tracking-[0.2em] uppercase px-8 py-4 hover:bg-rosegold transition-colors"
            >
              Commencer gratuitement
            </Link>
            <Link
              href="/boutique/chez-awa"
              className="text-xs tracking-[0.2em] uppercase px-2 py-4 border-b border-espresso"
            >
              Voir un exemple →
            </Link>
          </motion.div>
        </div>

        {/* Arche + téléphone qui flotte */}
        <motion.div
          className="relative flex justify-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: D + 0.2, duration: 1.2, ease: EASE }}
        >
          <div
            className="absolute bottom-0 w-80 sm:w-96 h-[30rem] rounded-t-full"
            style={{ background: "linear-gradient(160deg,#E8C4C0,#C9B8E8)" }}
          />
          <motion.div
            className="relative w-64 bg-ivoire rounded-[2.5rem] shadow-2xl p-3 mb-10"
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="rounded-[2rem] overflow-hidden bg-creme">
              <div className="bg-rosegold text-creme flex flex-col items-center gap-2 py-6">
                <div className="w-12 h-12 rounded-full bg-creme" />
                <p className="font-display text-2xl">Chez Awa</p>
              </div>
              <div className="grid grid-cols-2 gap-2 p-3">
                {MINI_PRODUITS.map((fond, i) => (
                  <div key={i} className="flex flex-col gap-1">
                    <div className="aspect-square rounded-xl" style={{ background: fond }} />
                    <div className="h-2 w-3/4 bg-espresso/15 rounded" />
                    <div className="h-2 w-1/2 bg-rosegold/40 rounded" />
                  </div>
                ))}
              </div>
              <div className="mx-3 mb-4 bg-[#25D366] text-white text-[10px] font-bold text-center py-2 rounded-full">
                💬 Commander sur WhatsApp
              </div>
            </div>
          </motion.div>

          {/* Notification qui flotte */}
          <motion.div
            className="absolute top-10 -left-2 sm:left-0 bg-ivoire shadow-xl rounded-2xl px-4 py-3 text-sm"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0, y: [0, 8, 0] }}
            transition={{
              opacity: { delay: D + 1.4, duration: 0.6 },
              x: { delay: D + 1.4, duration: 0.6 },
              y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
            }}
          >
            <p className="font-semibold">💬 Nouvelle commande !</p>
            <p className="text-taupe text-xs">Robe en wax – 30 000 FCFA</p>
          </motion.div>
        </motion.div>
      </section>

      {/* ===== BANDEAU QUI DÉFILE ===== */}
      <section className="bg-espresso text-creme py-8 overflow-hidden">
        <div className="flex w-max animate-defile">
          {[0, 1].map((copie) => (
            <p key={copie} className="font-display italic text-6xl sm:text-7xl whitespace-nowrap pr-12">
              Vends ✦ Partage ✦ Encaisse ✦ Brille ✦ Vends ✦ Partage ✦ Encaisse ✦ Brille ✦
            </p>
          ))}
        </div>
      </section>

      {/* ===== COMMENT ÇA MARCHE ===== */}
      <section id="etapes" className="max-w-6xl mx-auto px-6 py-28 flex flex-col gap-16">
        <Apparition className="flex flex-col gap-4 max-w-xl">
          <p className="text-xs tracking-[0.3em] uppercase text-rosegold">Simple comme bonjour</p>
          <h2 className="font-display text-5xl sm:text-6xl leading-tight">
            Trois étapes. <span className="italic text-rosegold">Zéro stress.</span>
          </h2>
        </Apparition>

        <div className="grid sm:grid-cols-3 gap-10">
          {[
            { n: "01", titre: "Crée ta boutique", texte: "Un nom, ton logo, ton numéro WhatsApp. C’est prêt." },
            { n: "02", titre: "Ajoute tes produits", texte: "Une belle photo, un nom, un prix en FCFA." },
            { n: "03", titre: "Reçois tes commandes", texte: "Partage ton lien : tes clientes commandent en un clic sur WhatsApp." },
          ].map((etape, i) => (
            <Apparition key={etape.n} delai={i * 0.15} className="flex flex-col gap-4 border-t border-espresso/20 pt-6">
              <p className="font-display text-6xl text-rosegold">{etape.n}</p>
              <h3 className="text-xl font-semibold">{etape.titre}</h3>
              <p className="text-taupe leading-relaxed">{etape.texte}</p>
            </Apparition>
          ))}
        </div>
      </section>

      {/* ===== LES THÈMES ===== */}
      <section id="themes" className="bg-espresso text-creme py-28">
        <Apparition className="max-w-6xl mx-auto px-6 text-center flex flex-col gap-4 mb-16">
          <p className="text-xs tracking-[0.3em] uppercase text-poudre">Les thèmes</p>
          <h2 className="font-display text-5xl sm:text-7xl leading-tight">
            Cinq thèmes. <br />
            <span className="italic text-poudre">Une seule toi.</span>
          </h2>
        </Apparition>

        <div className="flex gap-6 overflow-x-auto px-6 pb-8 snap-x justify-start lg:justify-center">
          {THEMES.map((theme, i) => (
            <motion.div
              key={theme.nom}
              className="snap-center shrink-0 w-56 h-80 rounded-3xl p-5 flex flex-col justify-between shadow-2xl cursor-pointer"
              style={{ background: theme.fond, color: theme.texte }}
              initial={{ opacity: 0, y: 60, rotate: (i - 2) * 4 }}
              whileInView={{ opacity: 1, y: 0, rotate: (i - 2) * 4 }}
              whileHover={{ rotate: 0, y: -16, scale: 1.04 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: i * 0.1, ease: EASE }}
            >
              <p className="text-[10px] tracking-[0.3em] uppercase opacity-70">Thème</p>
              <p className={"text-3xl leading-tight " + theme.police}>{theme.exemple}</p>
              <div>
                <p className="font-semibold">{theme.nom}</p>
                <p className="text-sm opacity-70">{theme.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== CHIFFRES ===== */}
      <section className="max-w-6xl mx-auto px-6 py-24 grid sm:grid-cols-3 gap-10 text-center">
        {[
          { chiffre: "2 min", texte: "pour créer ta boutique" },
          { chiffre: "0 FCFA", texte: "pour commencer" },
          { chiffre: "1 lien", texte: "à partager partout" },
        ].map((c, i) => (
          <Apparition key={c.chiffre} delai={i * 0.15}>
            <p className="font-display text-6xl text-rosegold">{c.chiffre}</p>
            <p className="text-taupe mt-2">{c.texte}</p>
          </Apparition>
        ))}
      </section>

      {/* ===== DERNIER APPEL ===== */}
      <section className="px-6 pb-28">
        <Apparition
          className="max-w-5xl mx-auto rounded-[3rem] py-20 px-8 text-center flex flex-col items-center gap-8"
        >
          <div
            className="absolute"
            aria-hidden
          />
          <div
            className="w-full rounded-[3rem] py-20 px-8 flex flex-col items-center gap-8"
            style={{ background: "linear-gradient(140deg,#E8C4C0,#C9B8E8)" }}
          >
            <h2 className="font-display text-5xl sm:text-7xl leading-tight">
              Prête à <span className="italic">briller</span> ?
            </h2>
            <Link
              href="/inscription"
              className="bg-espresso text-creme text-xs tracking-[0.2em] uppercase px-10 py-5 hover:bg-rosegold transition-colors"
            >
              Je crée ma boutique
            </Link>
          </div>
        </Apparition>
      </section>

      {/* ===== PIED DE PAGE ===== */}
      <footer className="border-t border-espresso/10 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-display italic text-3xl">nafa</p>
          <p className="text-sm text-taupe">© 2026 Nafa · Fait avec amour au Sénégal 🇸🇳</p>
        </div>
      </footer>
    </main>
  );
}