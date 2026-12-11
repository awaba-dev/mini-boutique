"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { THEMES, trouverTheme } from "@/lib/themes";
import Produits from "./Produits";

type Boutique = {
  id: string;
  nom: string;
  slug: string;
  whatsapp: string;
  logo_url: string | null;
  description: string | null;
  banniere_url: string | null;
  modele: string | null;
};

const CHAMPS = "id, nom, slug, whatsapp, logo_url, description, banniere_url, modele";

// Transforme "Chez Fatou Élégance" en "chez-fatou-elegance"
function creerSlug(texte: string) {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Transforme "77 123 45 67" en "221771234567"
function nettoyerNumero(numero: string) {
  let chiffres = numero.replace(/\D/g, "");
  if (chiffres.length === 9) {
    chiffres = "221" + chiffres;
  }
  return chiffres;
}

export default function TableauDeBordPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [boutique, setBoutique] = useState<Boutique | null>(null);
  const [chargement, setChargement] = useState(true);

  const [nom, setNom] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [envoiImage, setEnvoiImage] = useState<"" | "logo" | "banniere">("");

  // Pour « Modifier ma boutique »
  const [enModification, setEnModification] = useState(false);
  const [editNom, setEditNom] = useState("");
  const [editWhatsapp, setEditWhatsapp] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editTheme, setEditTheme] = useState("elegance");
  const [enregistrement, setEnregistrement] = useState(false);

  useEffect(() => {
    async function chargerDonnees() {
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        router.push("/connexion");
        return;
      }

      setUserId(data.user.id);
      setEmail(data.user.email ?? "");

      const { data: maBoutique } = await supabase
        .from("boutiques")
        .select(CHAMPS)
        .eq("user_id", data.user.id)
        .maybeSingle();

      setBoutique(maBoutique);
      setChargement(false);
    }
    chargerDonnees();
  }, [router]);

  async function creerBoutique(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;

    setEnvoi(true);
    setMessage("");

    const { data, error } = await supabase
      .from("boutiques")
      .insert({
        user_id: userId,
        nom: nom,
        slug: creerSlug(nom),
        whatsapp: nettoyerNumero(whatsapp),
        modele: "elegance",
      })
      .select(CHAMPS)
      .single();

    if (error) {
      if (error.code === "23505") {
        setMessage("Ce nom de boutique est déjà pris. Essaie un autre nom.");
      } else {
        setMessage(error.message);
      }
    } else {
      setBoutique(data);
    }

    setEnvoi(false);
  }

  // Envoyer une image (logo ou bannière) et l'enregistrer dans la boutique
  async function changerImage(fichier: File, type: "logo" | "banniere") {
    if (!userId || !boutique) return;
    setEnvoiImage(type);

    const extension = fichier.name.split(".").pop();
    const chemin = userId + "/" + type + "-" + Date.now() + "." + extension;

    const { error: erreurEnvoi } = await supabase.storage
      .from("images")
      .upload(chemin, fichier);

    if (erreurEnvoi) {
      alert("Image : " + erreurEnvoi.message);
      setEnvoiImage("");
      return;
    }

    const { data } = supabase.storage.from("images").getPublicUrl(chemin);
    const colonne = type === "logo" ? "logo_url" : "banniere_url";

    const { error } = await supabase
      .from("boutiques")
      .update({ [colonne]: data.publicUrl })
      .eq("id", boutique.id);

    if (error) {
      alert(error.message);
    } else {
      setBoutique({ ...boutique, [colonne]: data.publicUrl });
    }

    setEnvoiImage("");
  }

  // Ouvrir « Modifier ma boutique »
  function commencerModification() {
    if (!boutique) return;
    setEditNom(boutique.nom);
    setEditWhatsapp(boutique.whatsapp);
    setEditDescription(boutique.description ?? "");
    setEditTheme(trouverTheme(boutique.modele).id);
    setEnModification(true);
  }

  // Enregistrer les modifications
  async function enregistrerBoutique(e: React.FormEvent) {
    e.preventDefault();
    if (!boutique) return;
    setEnregistrement(true);

    const nouvellesValeurs = {
      nom: editNom,
      whatsapp: nettoyerNumero(editWhatsapp),
      description: editDescription || null,
      modele: editTheme,
    };

    const { error } = await supabase
      .from("boutiques")
      .update(nouvellesValeurs)
      .eq("id", boutique.id);

    if (error) {
      alert(error.message);
    } else {
      setBoutique({ ...boutique, ...nouvellesValeurs });
      setEnModification(false);
    }

    setEnregistrement(false);
  }

  async function seDeconnecter() {
    await supabase.auth.signOut();
    router.push("/connexion");
  }

  if (chargement) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-creme">
        <p className="font-display italic text-4xl text-taupe animate-pulse">nafa</p>
      </main>
    );
  }

  const champ = "border border-espresso/20 bg-ivoire px-4 py-3 text-espresso outline-none focus:border-espresso";
  const etiquette = "flex flex-col gap-2 text-xs tracking-[0.2em] uppercase text-taupe";

  return (
    <main className="min-h-screen bg-creme text-espresso">
      {/* En-tête */}
      <header className="max-w-3xl mx-auto flex items-center justify-between px-6 py-6">
        <p className="font-display italic text-4xl">nafa</p>
        <div className="flex items-center gap-4">
          <p className="hidden sm:block text-sm text-taupe">{email}</p>
          <button
            onClick={seDeconnecter}
            className="text-xs tracking-[0.2em] uppercase border-b border-espresso pb-1"
          >
            Déconnexion
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 pb-20 flex flex-col gap-8">
        {boutique ? (
          <div className="bg-ivoire p-8 flex flex-col gap-6 shadow-sm">
            {/* Bannière */}
            <div
              className="relative w-full aspect-[3/1] overflow-hidden"
              style={{ background: trouverTheme(boutique.modele).degrade }}
            >
              {boutique.banniere_url && (
                <img src={boutique.banniere_url} alt="" className="w-full h-full object-cover" />
              )}
              <label className="absolute bottom-3 right-3 bg-espresso text-creme text-[11px] tracking-[0.15em] uppercase px-4 py-2 cursor-pointer">
                {envoiImage === "banniere"
                  ? "Envoi..."
                  : boutique.banniere_url
                  ? "🖼️ Changer la bannière"
                  : "🖼️ Ajouter une bannière"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={envoiImage !== ""}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) changerImage(f, "banniere");
                  }}
                />
              </label>
            </div>

            {/* Logo + nom */}
            <div className="flex items-center gap-5">
              {boutique.logo_url ? (
                <img src={boutique.logo_url} alt="" className="w-20 h-20 rounded-full object-cover" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-poudre flex items-center justify-center font-display text-3xl">
                  {boutique.nom.charAt(0)}
                </div>
              )}
              <div className="flex flex-col gap-1">
                <h1 className="font-display text-4xl">{boutique.nom}</h1>
                <label className="text-xs tracking-[0.15em] uppercase text-rosegold cursor-pointer">
                  {envoiImage === "logo"
                    ? "Envoi du logo..."
                    : boutique.logo_url
                    ? "Changer le logo"
                    : "Ajouter un logo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={envoiImage !== ""}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) changerImage(f, "logo");
                    }}
                  />
                </label>
              </div>
            </div>

            {enModification ? (
              /* Formulaire « Modifier ma boutique » */
              <form onSubmit={enregistrerBoutique} className="flex flex-col gap-5 border-t border-espresso/10 pt-6">
                <h2 className="font-display text-3xl">Modifier ma boutique</h2>

                <label className={etiquette}>
                  Nom de la boutique
                  <input type="text" required value={editNom} onChange={(e) => setEditNom(e.target.value)} className={champ} />
                </label>

                <label className={etiquette}>
                  Numéro WhatsApp
                  <input type="tel" required value={editWhatsapp} onChange={(e) => setEditWhatsapp(e.target.value)} className={champ} />
                </label>

                <label className={etiquette}>
                  Description
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className={champ}
                    rows={2}
                    placeholder="Ex : Des pièces élégantes pour toutes les occasions ✨"
                  />
                </label>

                <div className={etiquette}>
                  Le style de ta boutique
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 normal-case tracking-normal">
                    {THEMES.map((theme) => (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => setEditTheme(theme.id)}
                        className={
                          "text-left p-4 h-32 flex flex-col justify-between transition-all " +
                          (editTheme === theme.id ? "ring-2 ring-espresso ring-offset-2 ring-offset-ivoire" : "opacity-80 hover:opacity-100")
                        }
                        style={{ background: theme.degrade, color: theme.texte }}
                      >
                        <span className={"text-2xl leading-none " + theme.policeTitre}>{theme.nom}</span>
                        <span className="text-xs opacity-80">{theme.description}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={enregistrement}
                    className="bg-espresso text-creme text-xs tracking-[0.2em] uppercase px-6 py-3 disabled:opacity-50"
                  >
                    {enregistrement ? "Enregistrement..." : "Enregistrer"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEnModification(false)}
                    className="text-xs tracking-[0.2em] uppercase px-6 py-3 border border-espresso/30"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            ) : (
              /* Infos de la boutique */
              <div className="flex flex-col gap-3 border-t border-espresso/10 pt-6 text-sm">
                <p>
                  <span className="text-taupe">WhatsApp · </span>+{boutique.whatsapp}
                </p>
                <p>
                  <span className="text-taupe">Style · </span>
                  {trouverTheme(boutique.modele).nom}
                </p>
                {boutique.description && (
                  <p>
                    <span className="text-taupe">Description · </span>
                    {boutique.description}
                  </p>
                )}
                <div className="flex flex-wrap gap-3 mt-2">
                  <a
                    href={"/boutique/" + boutique.slug}
                    target="_blank"
                    className="bg-espresso text-creme text-xs tracking-[0.2em] uppercase px-6 py-3"
                  >
                    Voir ma boutique ↗
                  </a>
                  <button
                    onClick={commencerModification}
                    className="text-xs tracking-[0.2em] uppercase px-6 py-3 border border-espresso/30"
                  >
                    Modifier ma boutique
                  </button>
                </div>
              </div>
            )}

            <Produits boutiqueId={boutique.id} />
          </div>
        ) : (
          /* Pas encore de boutique */
          <form onSubmit={creerBoutique} className="bg-ivoire p-8 flex flex-col gap-5 shadow-sm">
            <p className="text-xs tracking-[0.3em] uppercase text-rosegold">Bienvenue</p>
            <h1 className="font-display text-5xl">Crée ta boutique</h1>

            <label className={etiquette}>
              Nom de la boutique
              <input type="text" required value={nom} onChange={(e) => setNom(e.target.value)} className={champ} placeholder="Chez Fatou" />
            </label>
            {nom && <p className="text-sm text-taupe -mt-2">Ton lien sera : /boutique/{creerSlug(nom)}</p>}

            <label className={etiquette}>
              Numéro WhatsApp
              <input type="tel" required value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className={champ} placeholder="77 123 45 67" />
            </label>

            <button
              type="submit"
              disabled={envoi}
              className="bg-espresso text-creme text-xs tracking-[0.2em] uppercase py-4 disabled:opacity-50"
            >
              {envoi ? "Création..." : "Créer ma boutique"}
            </button>

            {message && <p className="text-center text-rosegold">{message}</p>}
          </form>
        )}
      </div>
    </main>
  );
}