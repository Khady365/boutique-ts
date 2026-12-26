
import type { Produit, Tri, LignePanier  } from "./types.ts";

const formateur = new Intl.NumberFormat("fr-SN", {
  style: "currency",
  currency: "XOF"
});

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

// Vérifier si une valeur correspond au type Tri
export function estTri(valeur: string): valeur is Tri {
  return (
    valeur === "aucun" ||
    valeur === "prix-croissant" ||
    valeur === "prix-decroissant" ||
    valeur === "nom"
  );
}

// Trier les produits
export function trierProduits(
  produits: Produit[],
  tri: Tri
): Produit[] {
  switch (tri) {
    case "aucun":
      return produits.toSorted();

    case "prix-croissant":
      return produits.toSorted(
        (a, b) => a.prix - b.prix
      );

    case "prix-decroissant":
      return produits.toSorted(
        (a, b) => b.prix - a.prix
      );

    case "nom":
      return produits.toSorted(
        (a, b) => a.nom.localeCompare(b.nom, "fr")
      );
  }
}
// Enregistrer le panier sous forme de texte JSON
export function panierVersTexte(panier: LignePanier[]): string {
  const donnees = panier.map(ligne => ({
    id: ligne.produit.id,
    quantite: ligne.quantite
  }));

  return JSON.stringify(donnees);
}

// Reconstituer le panier à partir du texte enregistré
export function texteVersPanier(
  texte: string | null,
  catalogue: Produit[]
): LignePanier[] {
  if (texte === null) {
    return [];
  }

  try {
    const donnees: unknown = JSON.parse(texte);

    if (!Array.isArray(donnees)) {
      return [];
    }

    const panier: LignePanier[] = [];

    for (const element of donnees as unknown[]) {
      if (
        typeof element !== "object" ||
        element === null ||
        Array.isArray(element)
      ) {
        continue;
      }

      const ligne = element as Record<string, unknown>;

      if (
        typeof ligne.id !== "number" ||
        !Number.isInteger(ligne.id) ||
        typeof ligne.quantite !== "number" ||
        !Number.isInteger(ligne.quantite) ||
        ligne.quantite <= 0
      ) {
        continue;
      }

      const produit = catalogue.find(
        produit => produit.id === ligne.id
      );

      if (!produit || produit.stock <= 0) {
        continue;
      }

      const quantite = Math.min(
        ligne.quantite,
        produit.stock
      );

      panier.push({
        produit,
        quantite
      });
    }

    return panier;
  } catch {
    return [];
  }
}