
import type { LignePanier, Produit, Resume } from "./types.ts";

// Constantes de la boutique
export const CODE_PROMO = "TERANGA10";
export const SEUIL_LIVRAISON_GRATUITE = 30000;
export const FRAIS_LIVRAISON = 2000;
export const TAUX_REMISE = 10;

// Calculer la quantité d'un produit dans le panier
export function quantiteDans(
  panier: LignePanier[],
  idProduit: number
): number {
  const ligne = panier.find(
    ligne => ligne.produit.id === idProduit
  );

  return ligne ? ligne.quantite : 0;
}

// Ajouter un produit au panier en respectant le stock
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

// Changer la quantité d'un produit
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

// Retirer un produit du panier
export function retirerDuPanier(
  panier: LignePanier[],
  id: number
): LignePanier[] {
  return panier.filter(ligne => ligne.produit.id !== id);
}

// Calculer le nombre total d'articles
export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce(
    (total, ligne) => total + ligne.quantite,
    0
  );
}

// Calculer le prix total des articles
export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce(
    (total, ligne) => total + ligne.produit.prix * ligne.quantite,
    0
  );
}

// Vérifier le code promo
export function codeValide(code: string): boolean {
  return code.trim().toUpperCase() === CODE_PROMO;
}

// Calculer le résumé de la commande
export function resumeCommande(
  panier: LignePanier[],
  code: string
): Resume {
  const sousTotal = totalPanier(panier);

  const remise = codeValide(code)
    ? Math.round(sousTotal * TAUX_REMISE / 100)
    : 0;

  const montantApresRemise = sousTotal - remise;

  let livraison = 0;

  if (
    panier.length > 0 &&
    montantApresRemise < SEUIL_LIVRAISON_GRATUITE
  ) {
    livraison = FRAIS_LIVRAISON;
  }

  const total = montantApresRemise + livraison;

  return {
    sousTotal,
    remise,
    livraison,
    total
  };
}
