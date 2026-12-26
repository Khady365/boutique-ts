
import "./style.css";

import type { LignePanier, Produit, Tri } from "./types.ts";

import {
  formatPrix,
  estTri,
  trierProduits
} from "./outils.ts";

import { catalogue } from "./catalogue.ts";

import {
  ajouterAuPanier,
  retirerDuPanier,
  changerQuantite,
  quantiteDans,
  nombreArticles,
  totalPanier,
  codeValide,
  resumeCommande
} from "./panier.ts";

// État du panier, du tri et du code promo
let panier: LignePanier[] = [];
let tri: Tri = "aucun";
let codePromo = "";

// Récupérer les éléments HTML
function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);

  if (!element) {
    throw new Error(
      `Élément ${selecteur} introuvable : vérifiez index.html`
    );
  }

  return element;
}

const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");
const listePanier = trouver<HTMLUListElement>("#lignes-panier");
const zoneTotal = trouver<HTMLElement>("#total");
const compteur = trouver<HTMLSpanElement>("#compteur");

const champRecherche = trouver<HTMLInputElement>("#recherche");
const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const selectTri = trouver<HTMLSelectElement>("#tri");

const messagePanierVide = trouver<HTMLParagraphElement>("#panier-vide");
const boutonViderPanier = trouver<HTMLButtonElement>("#vider-panier");

const formulairePromo = trouver<HTMLFormElement>("#formulaire-promo");
const champCodePromo = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");

const zoneSousTotal = trouver<HTMLSpanElement>("#sous-total");
const zoneRemise = trouver<HTMLSpanElement>("#remise");
const zoneLivraison = trouver<HTMLSpanElement>("#livraison");
const zoneTotalCommande = trouver<HTMLElement>("#total-commande");

// Créer une carte produit
function creerCarte(produit: Produit): HTMLElement {
  const carte = document.createElement("div");
  carte.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const stock = document.createElement("p");
  const bouton = document.createElement("button");

  const quantite = quantiteDans(panier, produit.id);
  const reste = produit.stock - quantite;

  if (produit.stock === 0) {
    stock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    stock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else {
    if (reste <= 3) {
      stock.textContent = `Plus que ${reste} disponible(s)`;
    } else {
      stock.textContent = `En stock : ${reste}`;
    }

    bouton.textContent = "Ajouter au panier";

    bouton.addEventListener("click", () => {
      panier = ajouterAuPanier(panier, produit);
      afficherPanier();
      afficherCatalogue();
    });
  }

  carte.append(titre, prix, stock, bouton);

  return carte;
}

// Filtrer et trier les produits
function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;

  const produitsFiltres = catalogue.filter((produit) => {
    const correspondCategorie =
      categorie === "toutes" || produit.categorie === categorie;

    const correspondRecherche =
      produit.nom.toLowerCase().includes(recherche);

    return correspondCategorie && correspondRecherche;
  });

  return trierProduits(produitsFiltres, tri);
}

// Afficher le catalogue
function afficherCatalogue(): void {
  const produits = produitsAffiches();

  if (produits.length === 0) {
    zoneCatalogue.textContent =
      "Aucun produit ne correspond à votre recherche.";
    return;
  }

  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}

// Créer une ligne du panier
function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const element = document.createElement("li");

  // Bouton -
  const boutonMoins = document.createElement("button");
  boutonMoins.textContent = "-";

  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(
      panier,
      ligne.produit.id,
      -1
    );

    afficherPanier();
    afficherCatalogue();
  });

  // Quantité
  const quantite = document.createElement("span");
  quantite.textContent = String(ligne.quantite);

  // Bouton +
  const boutonPlus = document.createElement("button");
  boutonPlus.textContent = "+";
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;

  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(
      panier,
      ligne.produit.id,
      1
    );

    afficherPanier();
    afficherCatalogue();
  });

  // Nom
  const nom = document.createElement("span");
  nom.textContent = ligne.produit.nom;

  // Prix de la ligne
  const prix = document.createElement("span");
  prix.textContent = formatPrix(
    ligne.produit.prix * ligne.quantite
  );

  // Bouton retirer
  const boutonRetirer = document.createElement("button");
  boutonRetirer.textContent = "Retirer";

  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
    afficherCatalogue();
  });

  element.append(
    boutonMoins,
    quantite,
    boutonPlus,
    nom,
    prix,
    boutonRetirer
  );

  return element;
}

// Afficher le panier et le résumé de commande
function afficherPanier(): void {
  listePanier.replaceChildren(...panier.map(creerLignePanier));

  const resume = resumeCommande(panier, codePromo);

  zoneTotal.textContent = formatPrix(totalPanier(panier));

  compteur.textContent = String(nombreArticles(panier));

  messagePanierVide.hidden = panier.length > 0;
  boutonViderPanier.disabled = panier.length === 0;

  zoneSousTotal.textContent = formatPrix(resume.sousTotal);
  zoneRemise.textContent = formatPrix(resume.remise);

  zoneLivraison.textContent =
    resume.livraison === 0
      ? "Offerte"
      : formatPrix(resume.livraison);

  zoneTotalCommande.textContent = formatPrix(resume.total);
}

// Événements de recherche et de catégorie
champRecherche.addEventListener("input", afficherCatalogue);

filtreCategorie.addEventListener("change", afficherCatalogue);

// Événement de tri
selectTri.addEventListener("change", () => {
  const choixTri = selectTri.value;

  if (estTri(choixTri)) {
    tri = choixTri;
    afficherCatalogue();
  }
});

// Appliquer le code promo
formulairePromo.addEventListener("submit", (event) => {
  event.preventDefault();

  const code = champCodePromo.value;

  if (codeValide(code)) {
    codePromo = code;

    messagePromo.textContent =
      "Code TERANGA10 appliqué : 10 % de remise.";
  } else {
    codePromo = "";

    messagePromo.textContent = "Code inconnu.";
  }

  afficherPanier();
});

// Vider le panier
boutonViderPanier.addEventListener("click", () => {
  const confirmation = confirm(
    "Voulez-vous vraiment vider votre panier ?"
  );

  if (confirmation) {
    panier = [];
    afficherPanier();
    afficherCatalogue();
  }
});

// Affichage initial
afficherCatalogue();
afficherPanier();
