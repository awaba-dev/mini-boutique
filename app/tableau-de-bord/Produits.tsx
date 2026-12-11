"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Produit = {
  id: string;
  nom: string;
  prix: number;
  description: string | null;
  disponible: boolean;
  image_url: string | null;
};

const CHAMPS = "id, nom, prix, description, disponible, image_url";

export default function Produits({ boutiqueId }: { boutiqueId: string }) {
  const [produits, setProduits] = useState<Produit[]>([]);
  const [nom, setNom] = useState("");
  const [prix, setPrix] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);

  const [enEdition, setEnEdition] = useState<string | null>(null);
  const [editNom, setEditNom] = useState("");
  const [editPrix, setEditPrix] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPhoto, setEditPhoto] = useState<File | null>(null);
  const [enregistrement, setEnregistrement] = useState(false);

  useEffect(() => {
    async function chargerProduits() {
      const { data } = await supabase
        .from("produits")
        .select(CHAMPS)
        .eq("boutique_id", boutiqueId)
        .order("created_at", { ascending: false });
      setProduits(data ?? []);
    }
    chargerProduits();
  }, [boutiqueId]);

  async function envoyerPhoto(fichier: File) {
    const { data: utilisateur } = await supabase.auth.getUser();
    if (!utilisateur.user) return null;

    const extension = fichier.name.split(".").pop();
    const chemin = utilisateur.user.id + "/" + Date.now() + "." + extension;

    const { error } = await supabase.storage.from("images").upload(chemin, fichier);
    if (error) {
      alert("Photo : " + error.message);
      return null;
    }
    const { data } = supabase.storage.from("images").getPublicUrl(chemin);
    return data.publicUrl;
  }

  async function ajouterProduit(e: React.FormEvent) {
    e.preventDefault();
    setEnvoi(true);
    setMessage("");

    let imageUrl: string | null = null;
    if (photo) {
      imageUrl = await envoyerPhoto(photo);
      if (!imageUrl) {
        setEnvoi(false);
        return;
      }
    }

    const { data, error } = await supabase
      .from("produits")
      .insert({
        boutique_id: boutiqueId,
        nom: nom,
        prix: Number(prix),
        description: description || null,
        image_url: imageUrl,
      })
      .select(CHAMPS)
      .single();

    if (error) {
      setMessage(error.message);
    } else {
      setProduits([data, ...produits]);
      setNom("");
      setPrix("");
      setDescription("");
      setPhoto(null);
      (e.target as HTMLFormElement).reset();
      setMessage("Produit ajouté ✨");
    }
    setEnvoi(false);
  }

  async function changerDisponibilite(produit: Produit) {
    const { error } = await supabase
      .from("produits")
      .update({ disponible: !produit.disponible })
      .eq("id", produit.id);
    if (!error) {
      setProduits(produits.map((p) => (p.id === produit.id ? { ...p, disponible: !p.disponible } : p)));
    }
  }

  async function supprimerProduit(produit: Produit) {
    if (!confirm("Supprimer « " + produit.nom + " » ?")) return;
    const { error } = await supabase.from("produits").delete().eq("id", produit.id);
    if (!error) {
      setProduits(produits.filter((p) => p.id !== produit.id));
    }
  }

  function commencerModification(produit: Produit) {
    setEnEdition(produit.id);
    setEditNom(produit.nom);
    setEditPrix(String(produit.prix));
    setEditDescription(produit.description ?? "");
    setEditPhoto(null);
  }

  async function enregistrerModification(produit: Produit) {
    setEnregistrement(true);

    let imageUrl = produit.image_url;
    if (editPhoto) {
      const nouveauLien = await envoyerPhoto(editPhoto);
      if (!nouveauLien) {
        setEnregistrement(false);
        return;
      }
      imageUrl = nouveauLien;
    }

    const nouvellesValeurs = {
      nom: editNom,
      prix: Number(editPrix),
      description: editDescription || null,
      image_url: imageUrl,
    };

    const { error } = await supabase.from("produits").update(nouvellesValeurs).eq("id", produit.id);
    if (!error) {
      setProduits(produits.map((p) => (p.id === produit.id ? { ...p, ...nouvellesValeurs } : p)));
      setEnEdition(null);
    } else {
      alert(error.message);
    }
    setEnregistrement(false);
  }

  const champ = "border border-espresso/20 bg-creme px-4 py-3 text-espresso outline-none focus:border-espresso";
  const lienAction = "text-[11px] tracking-[0.15em] uppercase border-b pb-0.5";

  return (
    <div className="border-t border-espresso/10 pt-8 flex flex-col gap-10">
      {/* Ajouter un produit */}
      <form onSubmit={ajouterProduit} className="flex flex-col gap-4">
        <h2 className="font-display text-3xl">Ajouter une pièce</h2>

        <input type="text" required value={nom} onChange={(e) => setNom(e.target.value)} className={champ} placeholder="Nom (ex : Ensemble lin sable)" />
        <input type="number" required min="0" value={prix} onChange={(e) => setPrix(e.target.value)} className={champ} placeholder="Prix en FCFA (ex : 25000)" />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} className={champ} placeholder="Description (facultatif)" rows={2} />

        <label className="flex items-center justify-between gap-4 border border-dashed border-espresso/30 px-4 py-4 cursor-pointer hover:bg-creme">
          <span className="text-sm text-taupe">
            {photo ? "📷 " + photo.name : "📷 Ajouter une photo (verticale de préférence)"}
          </span>
          <span className="text-[11px] tracking-[0.15em] uppercase">Choisir</span>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
        </label>

        <button
          type="submit"
          disabled={envoi}
          className="bg-espresso text-creme text-xs tracking-[0.2em] uppercase py-4 hover:bg-rosegold transition-colors disabled:opacity-50"
        >
          {envoi ? "Ajout en cours..." : "Ajouter la pièce"}
        </button>

        {message && <p className="text-sm text-rosegold">{message}</p>}
      </form>

      {/* Mes produits */}
      <div className="flex flex-col gap-5">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl">Ma collection</h2>
          <p className="text-xs tracking-[0.2em] uppercase text-taupe">
            {produits.length} pièce{produits.length > 1 ? "s" : ""}
          </p>
        </div>

        {produits.length === 0 && <p className="text-taupe">Ta collection est vide pour l’instant ✨</p>}

        <div className="grid sm:grid-cols-2 gap-5">
          {produits.map((produit) =>
            enEdition === produit.id ? (
              /* Mode modification */
              <div key={produit.id} className="border border-espresso p-4 flex flex-col gap-3 bg-creme">
                <input type="text" value={editNom} onChange={(e) => setEditNom(e.target.value)} className={champ} />
                <input type="number" min="0" value={editPrix} onChange={(e) => setEditPrix(e.target.value)} className={champ} />
                <textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} className={champ} rows={2} placeholder="Description" />
                <label className="text-sm text-taupe cursor-pointer border border-dashed border-espresso/30 px-4 py-3">
                  {editPhoto ? "📷 " + editPhoto.name : produit.image_url ? "📷 Changer la photo" : "📷 Ajouter une photo"}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setEditPhoto(e.target.files?.[0] ?? null)} />
                </label>
                <div className="flex gap-3">
                  <button
                    onClick={() => enregistrerModification(produit)}
                    disabled={enregistrement}
                    className="bg-espresso text-creme text-[11px] tracking-[0.2em] uppercase px-5 py-3 disabled:opacity-50"
                  >
                    {enregistrement ? "Enregistrement..." : "Enregistrer"}
                  </button>
                  <button onClick={() => setEnEdition(null)} className="text-[11px] tracking-[0.2em] uppercase px-5 py-3 border border-espresso/30">
                    Annuler
                  </button>
                </div>
              </div>
            ) : (
              /* Carte produit */
              <div key={produit.id} className={"flex gap-4 bg-creme p-3 " + (produit.disponible ? "" : "opacity-60")}>
                <div className="w-24 h-32 shrink-0 overflow-hidden bg-poudre">
                  {produit.image_url ? (
                    <img src={produit.image_url} alt={produit.nom} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-display text-3xl">
                      {produit.nom.charAt(0)}
                    </div>
                  )}
                </div>
                <div className="flex flex-col justify-between flex-1 py-1">
                  <div>
                    <p className="font-display text-xl leading-tight">{produit.nom}</p>
                    <p className="text-sm text-taupe">{produit.prix.toLocaleString("fr-FR")} FCFA</p>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    <button onClick={() => changerDisponibilite(produit)} className={lienAction + (produit.disponible ? " text-sauge-700 border-current" : " text-rosegold border-current")}>
                      {produit.disponible ? "● En stock" : "○ Épuisé"}
                    </button>
                    <button onClick={() => commencerModification(produit)} className={lienAction + " border-espresso"}>
                      Modifier
                    </button>
                    <button onClick={() => supprimerProduit(produit)} className={lienAction + " text-taupe border-taupe"}>
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}