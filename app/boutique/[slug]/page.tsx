"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { supabase } from "@/lib/supabase";
import { trouverTheme, type Theme } from "@/lib/themes";

const EASE = [0.22, 1, 0.36, 1] as const;

type Boutique = {
  id: string;
  nom: string;
  whatsapp: string;
  logo_url: string | null;
  description: string | null;
  banniere_url: string | null;
  modele: string | null;
};

type Produit = {
  id: string;
  nom: string;
  prix: number;
  description: string | null;
  image_url: string | null;
};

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
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, delay: delai, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

// Le titre qui « monte » depuis le bas
function TitreAnime({ texte, className = "" }: { texte: string; className?: string }) {
  return (
    <span className={"block overflow-hidden " + className}>
      <motion.span
        className="block"
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: 1, ease: EASE }}
      >
        {texte}
      </motion.span>
    </span>
  );
}

// L'image d'une tenue (ou un joli dégradé s'il n'y a pas de photo)
function Photo({ src, alt, t, className }: { src: string | null; alt: string; t: Theme; className: string }) {
  return (
    <div className={"overflow-hidden " + className} style={{ background: t.degrade }}>
      {src ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <div className={"w-full h-full flex items-center justify-center text-5xl " + t.policeTitre}>
          {alt.charAt(0)}
        </div>
      )}
    </div>
  );
}

function BoutiqueContenu() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [boutique, setBoutique] = useState<Boutique | null>(null);
  const [produits, setProduits] = useState<Produit[]>([]);
  const [etat, setEtat] = useState<"chargement" | "trouvee" | "introuvable">("chargement");

  useEffect(() => {
    async function charger() {
      const { data: b } = await supabase
        .from("boutiques")
        .select("id, nom, whatsapp, logo_url, description, banniere_url, modele")
        .eq("slug", slug)
        .maybeSingle();

      if (!b) {
        setEtat("introuvable");
        return;
      }
      setBoutique(b);

      const { data: p } = await supabase
        .from("produits")
        .select("id, nom, prix, description, image_url")
        .eq("boutique_id", b.id)
        .eq("disponible", true)
        .order("created_at", { ascending: false });

      setProduits(p ?? []);
      setEtat("trouvee");
    }
    charger();
  }, [slug]);

  if (etat === "chargement") {
    return (
      <main className="min-h-screen flex items-center justify-center bg-creme">
        <motion.p
          className="font-display italic text-4xl text-taupe"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          nafa
        </motion.p>
      </main>
    );
  }

  if (etat === "introuvable" || !boutique) {
    return (
      <main className="min-h-screen bg-creme flex flex-col items-center justify-center gap-6 p-8 text-center">
        <p className="font-display text-7xl">Oups.</p>
        <p className="text-taupe">Cette boutique est introuvable. Vérifie le lien.</p>
        <Link href="/" className="text-xs tracking-[0.2em] uppercase border-b border-espresso pb-1">
          Retour à Nafa
        </Link>
      </main>
    );
  }

  const t = trouverTheme(boutique.modele);
  const b = boutique;
  const image = b.banniere_url ?? produits.find((p) => p.image_url)?.image_url ?? null;
  const description =
    b.description ?? "Des pièces choisies avec soin, pour te sentir belle et confiante chaque jour.";

  function whatsapp(texte: string) {
    return "https://wa.me/" + b.whatsapp + "?text=" + encodeURIComponent(texte);
  }
  function commande(p: Produit) {
    return whatsapp(
      "Bonjour " + b.nom + " ! Je veux commander : " + p.nom + " – " + p.prix.toLocaleString("fr-FR") + " FCFA"
    );
  }
  const prix = (p: Produit) => p.prix.toLocaleString("fr-FR") + " FCFA";
  const boutonPlein = { background: t.accent, color: t.texteAccent };

  /* =========================================================
     LES 5 ACCUEILS
     ========================================================= */
  function Accueil() {
    // ---------- BADDIE : grande photo plein écran + nom énorme ----------
    if (t.id === "baddie") {
      return (
        <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0" style={{ background: t.degrade }}>
            {image && <img src={image} alt="" className="w-full h-full object-cover" />}
          </div>
          <div className="absolute inset-0 bg-black/25" />
          <div className="relative text-center text-white flex flex-col items-center gap-6 px-6">
            <h1 className="font-mono uppercase font-bold text-6xl sm:text-8xl tracking-tight">
              <TitreAnime texte={b.nom} />
            </h1>
            <a href="#collection" className="bg-white rounded-full px-10 py-3 font-mono uppercase text-sm" style={{ color: t.accent }}>
              Voir le drop
            </a>
          </div>
        </section>
      );
    }

    // ---------- AURA : dégradé lilas + arche + badge qui tourne ----------
    if (t.id === "aura") {
      return (
        <section style={{ background: t.degrade }}>
          <div className="max-w-6xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-14 items-center">
            <div className="flex flex-col gap-7">
              <p className="text-xs tracking-[0.3em] uppercase" style={{ color: t.accent }}>Bienvenue chez</p>
              <h1 className="font-display text-6xl sm:text-7xl leading-[0.95]">
                <TitreAnime texte={b.nom} className="italic" />
              </h1>
              <p className="text-lg max-w-md leading-relaxed" style={{ color: t.doux }}>{description}</p>
              <div className="flex gap-3">
                <a href="#collection" className="rounded-full px-8 py-3 text-sm" style={boutonPlein}>Découvrir</a>
                <a href="#apropos" className="rounded-full px-8 py-3 text-sm border" style={{ borderColor: t.accent, color: t.accent }}>À propos</a>
              </div>
            </div>
            <div className="relative flex justify-center">
              <Photo src={image} alt={b.nom} t={t} className="w-full max-w-sm aspect-[3/4] rounded-t-full shadow-2xl" />
              <motion.div
                className="absolute bottom-6 -left-2 sm:left-6 w-28 h-28 rounded-full bg-white/90 flex items-center justify-center text-center text-[10px] tracking-[0.2em] uppercase shadow-lg"
                style={{ color: t.accent }}
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
              >
                ✦ Nouvelle<br />collection ✦
              </motion.div>
            </div>
          </div>
        </section>
      );
    }

    // ---------- GLOW : bannière arrondie avec texte sur la photo ----------
    if (t.id === "glow") {
      return (
        <section className="max-w-6xl mx-auto px-4 pt-4">
          <div className="relative rounded-[2rem] overflow-hidden min-h-[60vh] flex items-center" style={{ background: t.degrade }}>
            {image && <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" />}
            <div className="absolute inset-0" style={{ background: "linear-gradient(90deg," + t.fond + " 15%, transparent 75%)" }} />
            <div className="relative p-8 sm:p-14 flex flex-col gap-6 max-w-lg">
              <h1 className="font-display text-6xl sm:text-7xl leading-[0.95]">
                <TitreAnime texte={b.nom} />
              </h1>
              <p className="text-lg" style={{ color: t.doux }}>{description}</p>
              <a href="#collection" className="self-start rounded-full px-8 py-3 text-sm font-semibold" style={boutonPlein}>
                Je découvre ✨
              </a>
            </div>
          </div>
        </section>
      );
    }

    // ---------- MINUIT : titre géant centré + photo panoramique ----------
    if (t.id === "minuit") {
      return (
        <section className="max-w-6xl mx-auto px-6 pt-16 flex flex-col items-center text-center gap-8">
          <p className="text-xs tracking-[0.4em] uppercase" style={{ color: t.accent }}>Maison</p>
          <h1 className="font-elegance text-7xl sm:text-9xl leading-none">
            <TitreAnime texte={b.nom} />
          </h1>
          <div className="w-16 h-px" style={{ background: t.accent }} />
          <p className="max-w-md" style={{ color: t.doux }}>{description}</p>
          <motion.div
            className="w-full mt-6"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.6, ease: EASE }}
          >
            <Photo src={image} alt={b.nom} t={t} className="w-full aspect-[21/9]" />
          </motion.div>
        </section>
      );
    }

    // ---------- ÉLÉGANCE (par défaut) : texte + arche ----------
    return (
      <section className="max-w-6xl mx-auto px-6 pt-6 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <div className="flex flex-col gap-7 order-2 lg:order-1">
          <p className="text-xs tracking-[0.3em] uppercase" style={{ color: t.doux }}>Nouvelle collection</p>
          <h1 className="font-elegance text-6xl sm:text-7xl leading-[0.95]">
            <TitreAnime texte={b.nom} />
          </h1>
          <p className="text-lg max-w-md leading-relaxed" style={{ color: t.doux }}>{description}</p>
          <a href="#collection" className="self-start text-xs tracking-[0.2em] uppercase px-8 py-4" style={boutonPlein}>
            Découvrir la collection
          </a>
        </div>
        <motion.div
          className="order-1 lg:order-2 flex justify-center"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.3, ease: EASE }}
        >
          <Photo src={image} alt={b.nom} t={t} className="w-full max-w-md aspect-[4/5] rounded-t-full" />
        </motion.div>
      </section>
    );
  }

  /* =========================================================
     LES 5 COLLECTIONS
     ========================================================= */
  const titres: Record<string, string> = {
    elegance: "Nouveautés",
    baddie: "DERNIER DROP",
    aura: "Nos coups de cœur",
    glow: "Les incontournables",
    minuit: "La Collection",
  };

  function Collection() {
    if (produits.length === 0) {
      return <p className="text-center" style={{ color: t.doux }}>La collection arrive très bientôt ✨</p>;
    }

    // ---------- MINUIT : carrousel horizontal ----------
    if (t.id === "minuit") {
      return (
        <div className="flex gap-6 overflow-x-auto snap-x pb-6 -mx-6 px-6">
          {produits.map((p) => (
            <div key={p.id} className="group snap-start shrink-0 w-72 flex flex-col gap-4 p-4" style={{ background: t.surface }}>
              <Photo src={p.image_url} alt={p.nom} t={t} className="aspect-[3/4]" />
              <p className="font-elegance text-2xl">{p.nom}</p>
              <p style={{ color: t.accent }}>{prix(p)}</p>
              <a href={commande(p)} target="_blank" rel="noopener noreferrer" className="text-center text-[11px] tracking-[0.25em] uppercase py-3 border" style={{ borderColor: t.accent, color: t.accent }}>
                Commander
              </a>
            </div>
          ))}
        </div>
      );
    }

    // ---------- BADDIE : 4 colonnes, boutons contour ----------
    if (t.id === "baddie") {
      return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {produits.map((p, i) => (
            <Apparition key={p.id} delai={(i % 4) * 0.08} className="group flex flex-col gap-3 text-center">
              <Photo src={p.image_url} alt={p.nom} t={t} className="aspect-square rounded-2xl bg-white" />
              <p className="font-mono uppercase text-xs">{p.nom}</p>
              <p className="font-mono text-sm font-bold">{prix(p)}</p>
              <a href={commande(p)} target="_blank" rel="noopener noreferrer" className="font-mono uppercase text-xs py-2 rounded-full border-2" style={{ borderColor: t.accent, color: t.accent }}>
                Choisir
              </a>
            </Apparition>
          ))}
        </div>
      );
    }

    // ---------- AURA : cartes blanches arrondies ----------
    if (t.id === "aura") {
      return (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
          {produits.map((p, i) => (
            <Apparition key={p.id} delai={(i % 3) * 0.1} className="group bg-white rounded-3xl p-3 flex flex-col gap-3 shadow-sm">
              <Photo src={p.image_url} alt={p.nom} t={t} className="aspect-[4/5] rounded-2xl" />
              <div className="px-2 flex items-center justify-between gap-2">
                <p className="font-display italic text-xl">{p.nom}</p>
                <span className="text-xs rounded-full px-3 py-1 whitespace-nowrap" style={{ background: t.fond, color: t.accent }}>{prix(p)}</span>
              </div>
              <a href={commande(p)} target="_blank" rel="noopener noreferrer" className="mx-2 mb-2 text-center text-sm rounded-full py-2" style={boutonPlein}>
                Commander
              </a>
            </Apparition>
          ))}
        </div>
      );
    }

    // ---------- GLOW : cartes douces centrées ----------
    if (t.id === "glow") {
      return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {produits.map((p, i) => (
            <Apparition key={p.id} delai={(i % 4) * 0.08} className="group bg-white rounded-2xl p-3 flex flex-col items-center gap-2 text-center">
              <Photo src={p.image_url} alt={p.nom} t={t} className="w-full aspect-square rounded-xl" />
              <p className="font-display text-xl mt-2">{p.nom}</p>
              <p className="text-sm" style={{ color: t.accent }}>{prix(p)}</p>
              <a href={commande(p)} target="_blank" rel="noopener noreferrer" className="w-full text-sm rounded-full py-2 mt-1" style={boutonPlein}>
                Commander
              </a>
            </Apparition>
          ))}
        </div>
      );
    }

    // ---------- ÉLÉGANCE : grille de photos verticales ----------
    return (
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-12">
        {produits.map((p, i) => (
          <Apparition key={p.id} delai={(i % 3) * 0.1} className="group flex flex-col gap-4">
            <Photo src={p.image_url} alt={p.nom} t={t} className="aspect-[3/4]" />
            <div>
              <p className="font-elegance text-2xl">{p.nom}</p>
              <p className="text-sm" style={{ color: t.doux }}>{prix(p)}</p>
            </div>
            <a href={commande(p)} target="_blank" rel="noopener noreferrer" className="text-center text-[11px] tracking-[0.2em] uppercase py-3" style={boutonPlein}>
              Commander
            </a>
          </Apparition>
        ))}
      </div>
    );
  }

  /* =========================================================
     LA PAGE
     ========================================================= */
  return (
    <main className={"min-h-screen " + t.policeTexte} style={{ background: t.fond, color: t.texte }}>
      {/* Bandeau d'annonce */}
      <div className="overflow-hidden py-2" style={boutonPlein}>
        <div className="flex w-max animate-defile">
          {[0, 1].map((copie) => (
            <p key={copie} className="text-[11px] tracking-[0.25em] uppercase whitespace-nowrap pr-10">
              ✦ Commande facile sur WhatsApp ✦ Paiement à la livraison ✦ Nouvelle collection disponible
              ✦ Commande facile sur WhatsApp ✦ Paiement à la livraison ✦ Nouvelle collection disponible
            </p>
          ))}
        </div>
      </div>

      {/* Menu */}
      <header className="max-w-6xl mx-auto flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          {b.logo_url && <img src={b.logo_url} alt="" className="w-11 h-11 rounded-full object-cover" />}
          <p className={"text-2xl " + t.policeTitre}>{b.nom}</p>
        </div>
        <nav className="hidden sm:flex gap-8 text-xs tracking-[0.2em] uppercase" style={{ color: t.doux }}>
          <a href="#collection">Collection</a>
          <a href="#apropos">À propos</a>
        </nav>
        <a
          href={whatsapp("Bonjour " + b.nom + " ! 👋")}
          target="_blank"
          rel="noopener noreferrer"
          className={"text-xs tracking-[0.15em] uppercase px-4 py-2 border " + t.bouton}
          style={{ borderColor: t.texte }}
        >
          Nous écrire
        </a>
      </header>

      <Accueil />

      {/* Bandeau au nom de la boutique */}
      <section className="mt-16 py-6 overflow-hidden border-y" style={{ borderColor: t.doux + "40" }}>
        <div className="flex w-max animate-defile">
          {[0, 1].map((copie) => (
            <p key={copie} className={"text-5xl sm:text-6xl whitespace-nowrap pr-12 " + t.policeTitre}>
              {b.nom} ✦ {b.nom} ✦ {b.nom} ✦ {b.nom} ✦ {b.nom} ✦
            </p>
          ))}
        </div>
      </section>

      {/* Collection */}
      <section id="collection" className="max-w-6xl mx-auto px-6 py-24 flex flex-col gap-12">
        <Apparition className={"flex flex-col gap-3 " + (t.id === "elegance" ? "" : "items-center text-center")}>
          <p className="text-xs tracking-[0.3em] uppercase" style={{ color: t.doux }}>
            {produits.length} pièce{produits.length > 1 ? "s" : ""}
          </p>
          <h2 className={"text-5xl sm:text-6xl " + t.policeTitre} style={t.id === "baddie" ? { color: t.accent } : {}}>
            {titres[t.id]}
          </h2>
        </Apparition>
        <Collection />
      </section>

      {/* À propos */}
      <section id="apropos" className="py-24 px-6" style={{ background: t.surface }}>
        <Apparition className="max-w-3xl mx-auto text-center flex flex-col items-center gap-6">
          {b.logo_url && <img src={b.logo_url} alt="" className="w-20 h-20 rounded-full object-cover" />}
          <h2 className={"text-5xl " + t.policeTitre}>Commander, c’est simple.</h2>
          <div className="grid sm:grid-cols-3 gap-8 mt-6 w-full">
            {[
              { n: "01", texte: "Choisis ta pièce préférée" },
              { n: "02", texte: "Clique sur « Commander »" },
              { n: "03", texte: "On finalise ensemble sur WhatsApp" },
            ].map((e) => (
              <div key={e.n} className="flex flex-col gap-2">
                <p className={"text-4xl " + t.policeTitre} style={{ color: t.accent }}>{e.n}</p>
                <p style={{ color: t.doux }}>{e.texte}</p>
              </div>
            ))}
          </div>
        </Apparition>
      </section>

      {/* Pied de page */}
      <footer className="py-12 px-6 text-center flex flex-col items-center gap-3">
        <p className={"text-3xl " + t.policeTitre}>{b.nom}</p>
        <Link href="/" className="text-xs tracking-[0.2em] uppercase" style={{ color: t.doux }}>
          Boutique créée avec <span className="font-display italic normal-case text-base">nafa</span>
        </Link>
      </footer>

      {/* Bouton WhatsApp flottant */}
      <motion.a
        href={whatsapp("Bonjour " + b.nom + " ! J’aimerais en savoir plus sur vos produits.")}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#25D366] text-white text-2xl flex items-center justify-center shadow-2xl"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        transition={{ delay: 1, type: "spring" }}
        aria-label="Écrire sur WhatsApp"
      >
        💬
      </motion.a>
    </main>
  );
}

export default function BoutiquePubliquePage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-creme" />}>
      <BoutiqueContenu />
    </Suspense>
  );
}