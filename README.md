# NOIRÉ — Automotive Experience

Expérience automobile conceptuelle immersive, responsive et pilotée par le scroll, réalisée avec HTML, CSS et Three.js.

## Fonctionnalités
- Véhicule conceptuel 3D interactif construit en géométrie Three.js.
- Rotation et mouvement de caméra synchronisés avec quatre chapitres de défilement.
- Mise en page responsive mobile / ordinateur.
- Gestion du mode mouvement réduit et message de repli WebGL.
- Aucun backend, compte, clé API ou service payant requis.

## Lancer localement
Ouvrir `index.html` via un serveur statique local. Three.js est chargé depuis jsDelivr : une connexion Internet est nécessaire pour le rendu 3D.

## Publication
Le workflow GitHub Actions publiera le site sur GitHub Pages. Si nécessaire, ouvrir Settings > Pages et sélectionner **GitHub Actions** comme source de publication.

## Transparence
NOIRÉ est une présentation conceptuelle fictive, pas un constructeur ni un catalogue de véhicules réels. Le véhicule est assemblé en 3D de façon procédurale avec Three.js ; ce n'est pas un scan d'une voiture de série.

## Crédit
Three.js — https://threejs.org/ (licence MIT).

## Animation du véhicule

La scène 3D présente désormais une rotation continue à 360° sur un plateau de studio, avec une rotation des roues et un léger mouvement de suspension. Le défilement ajoute une rotation complémentaire pour explorer le concept sous plusieurs angles. L'animation respecte le réglage système de réduction des mouvements.
