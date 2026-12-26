# Mini-boutique

Application web de mini-boutique permettant d'afficher des produits, de rechercher et filtrer le catalogue par catégorie et de gérer un panier.

## Installation

```bash
npm install
```

## Lancement du projet

```bash
npm run dev
```

## Compilation

```bash
npm run build
```

## Partie 2 – Mini-boutique TypeScript

Cette deuxième partie améliore la mini-boutique avec les fonctionnalités suivantes :

- Ajout de produits au panier.
- Gestion des quantités avec les boutons `+` et `-`.
- Respect du stock disponible.
- Suppression d'un produit du panier.
- Vidage complet du panier.
- Affichage du nombre d'articles et du montant total.
- Recherche de produits par nom.
- Filtrage des produits par catégorie.
- Tri par prix croissant, prix décroissant et nom.
- Application d'un code promotionnel.
- Calcul automatique de la remise et des frais de livraison.
- Conservation du panier après rechargement de la page grâce à `localStorage`.

### Code promotionnel

Code à utiliser pour tester : **TERANGA10**

Ce code permet d'obtenir une remise de 10 % sur le sous-total.

### Livraison

- Frais de livraison : 2 000 F CFA.
- Livraison gratuite à partir de 30 000 F CFA après remise.
- Livraison gratuite lorsque le panier est vide.
