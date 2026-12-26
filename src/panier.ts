
import type { LignePanier, Produit } from "./types.ts";

// 1. Calculer la quantité d'un produit dans le panier
export function quantiteDans(
  panier: LignePanier[],
  idProduit: number
): number {
  const ligne = panier.find(
    ligne => ligne.produit.id === idProduit
  );

  return ligne ? ligne.quantite : 0;
}

// 2. Ajouter un produit au panier en respectant le stock
export function ajouterAuPanier(
  panier: LignePanier[],
  produit: Produit
): LignePanier[] {
  const quantite = quantiteDans(panier, produit.id);

  if (quantite >= produit.stock) {
    return panier;
  }

  const existe = panier.some(
    ligne => ligne.produit.id === produit.id
  );

  if (!existe) {
    return [...panier, { produit, quantite: 1 }];
  }

  return panier.map(ligne =>
    ligne.produit.id === produit.id
      ? { ...ligne, quantite: ligne.quantite + 1 }
      : ligne
  );
}

// 3. Changer la quantité d'un produit
export function changerQuantite(
  panier: LignePanier[],
  idProduit: number,
  ecart: number
): LignePanier[] {
  const nouveauPanier = panier.map(ligne => {
    if (ligne.produit.id === idProduit) {
      return {
        ...ligne,
        quantite: Math.min(
          ligne.produit.stock,
          ligne.quantite + ecart
        )
      };
    }

    return ligne;
  });

  return nouveauPanier.filter(ligne => ligne.quantite > 0);
}

// 4. Retirer un produit du panier
export function retirerDuPanier(
  panier: LignePanier[],
  id: number
): LignePanier[] {
  return panier.filter(ligne => ligne.produit.id !== id);
}

// 5. Calculer le nombre total d'articles
export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce(
    (total, ligne) => total + ligne.quantite,
    0
  );
}

// 6. Calculer le prix total du panier
export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce(
    (total, ligne) => total + ligne.produit.prix * ligne.quantite,
    0
  );
}
