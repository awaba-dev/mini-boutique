"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Boutique = {
  id: string;
  nom: string;
  whatsapp: string;
  logo_url: string | null;
  description: string | null;
  couleur: string | null;
};

type Produit = {
  id: string;
  nom: string;
  prix: number;
  description: string | null;
  image_url: string | null;
};

export default function BoutiquePubliquePage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [boutique, setBoutique] = useState<Boutique | null>(null);
  const [produits, setProduits] = useState<Produit[]>([]);
  const [etat, setEtat] = useState<"chargement" | "trouvee" | "introuvable">("chargement");

  useEffect(() => {
    async function charger() {
      // 1. Chercher la boutique grâce au slug de l'adresse
      const { data: b } = await supabase
        .from("boutiques")
        .select("id, nom, whatsapp, logo_url, description, couleur")
        .eq("slug", slug)
        .maybeSingle();

      if (!b) {
        setEtat("introuvable");
        return;
      }
      setBoutique(b);

      // 2. Chercher ses produits disponibles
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

  // Créer le lien WhatsApp avec le message déjà écrit
  function lienWhatsApp(produit: Produit) {
    if (!boutique) return "#";
    const texte =
      "Bonjour " + boutique.nom + " ! Je veux commander : " +
      produit.nom + " – " + produit.prix.toLocaleString("fr-FR") + " FCFA";
    return "https://wa.me/" + boutique.whatsapp + "?text=" + encodeURIComponent(texte);
  }

  // Pendant le chargement
  if (etat === "chargement") {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Chargement de la boutique...</p>
      </main>
    );
  }

  // Si la boutique n'existe pas
  if (etat === "introuvable" || !boutique) {
    return (
      <main className="min-h-screen bg-green-50 flex flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-6xl">🔍</p>
        <h1 className="text-2xl font-bold text-gray-800">Boutique introuvable</h1>
        <p className="text-gray-600">Vérifie le lien, ou la boutique n'existe plus.</p>
        <a href="/" className="text-green-700 underline font-semibold">
          Retour à l'accueil
        </a>
      </main>
    );
  }

  const couleur = boutique.couleur ?? "#16a34a";

  return (
    <main className="min-h-screen bg-gray-50">
      {/* En-tête de la boutique */}
      <header
        className="flex flex-col items-center gap-3 p-8 text-white text-center"
        style={{ backgroundColor: couleur }}
      >
        {boutique.logo_url ? (
          <img
            src={boutique.logo_url}
            alt={"Logo de " + boutique.nom}
            className="w-24 h-24 rounded-full object-cover border-4 border-white"
          />
        ) : (
          <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center text-4xl">
            🛍️
          </div>
        )}
        <h1 className="text-3xl font-bold">{boutique.nom}</h1>
        {boutique.description && <p className="max-w-md">{boutique.description}</p>}
      </header>

      {/* Les produits */}
      <section className="max-w-4xl mx-auto p-4">
        {produits.length === 0 ? (
          <p className="text-center text-gray-500 mt-8">
            Aucun produit disponible pour le moment.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {produits.map((produit) => (
              <div
                key={produit.id}
                className="bg-white rounded-2xl shadow-sm overflow-hidden flex flex-col"
              >
                {produit.image_url ? (
                  <img
                    src={produit.image_url}
                    alt={produit.nom}
                    className="w-full aspect-square object-cover"
                  />
                ) : (
                  <div className="w-full aspect-square bg-gray-100 flex items-center justify-center text-5xl">
                    📦
                  </div>
                )}
                <div className="p-3 flex flex-col gap-1 flex-1">
                  <p className="font-semibold text-gray-900">{produit.nom}</p>
                  <p className="font-bold" style={{ color: couleur }}>
                    {produit.prix.toLocaleString("fr-FR")} FCFA
                  </p>
                  {produit.description && (
                    <p className="text-sm text-gray-500">{produit.description}</p>
                  )}
                  <a
                    href={lienWhatsApp(produit)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto bg-[#25D366] text-white text-center text-sm font-semibold py-2 rounded-full"
                  >
                    💬 Commander sur WhatsApp
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}