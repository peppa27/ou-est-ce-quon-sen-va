# Où est-ce qu'on s'en va ?

Application web mobile-first pour un jeu d'ambiance : faire deviner des lieux à son équipe sans prononcer le nom.

## Fonctionnalités

- Deux équipes avec noms personnalisables et pointage.
- Tours de 60, 90 ou 120 secondes.
- Chronomètre démarrer / pause / réinitialiser.
- Boutons « Bonne réponse » et « Passer ».
- Banque de lieux modifiable dans l'interface : ajout, modification, retrait, type et difficulté.
- Filtres indépendants par type de lieu et par difficulté.
- Importation et exportation de la banque au format CSV.
- Mélange des cartes sans répétition avant d'avoir parcouru la pile.

## Banque de lieux (CSV)

Le fichier officiel est `public/lieux.csv`. Il contient les colonnes suivantes :

- `id` : identifiant unique.
- `name` : nom du lieu.
- `type` : type de lieu (ville, restaurant, parc/nature, attraction, monument, musée, commerce, lieu fictif, etc.).
- `difficulty` : `Facile`, `Moyen`, `Difficile` ou `Expert`.

Le site lit directement ce fichier public sur GitHub au chargement. Les changements faits dans l'interface sont conservés dans le navigateur de l'appareil utilisé. La banque actuelle compte 147 lieux uniques, chacun avec un type et une difficulté.

Pour partager tes changements avec les autres appareils :

1. Dans l'onglet **Banque de lieux**, clique sur **Exporter CSV**.
2. Dans GitHub, ouvre `public/lieux.csv` et remplace son contenu avec celui du fichier exporté (ou téléverse le fichier).
3. Le site pourra lire le nouveau CSV directement depuis GitHub. Sur un appareil qui avait déjà une banque locale, utilise **Restaurer la version GitHub** pour récupérer la version publiée. Aucun redéploiement du site n'est nécessaire pour une simple modification de la banque.

Tu peux aussi importer un CSV depuis l'interface. L'importation remplace la banque locale de cet appareil.

## Démarrer en local

Prérequis : Node.js 20 ou plus récent.

```bash
npm install
npm run dev
```

Ouvrir http://localhost:3000.

## Déploiement sur Vercel

Le projet utilise Next.js. Le dépôt GitHub est `peppa27/ou-est-ce-quon-sen-va`.

## Structure

- `app/page.tsx` : interface, logique du jeu et import/export CSV.
- `app/globals.css` : styles responsives.
- `app/layout.tsx` : métadonnées et structure HTML.
- `public/lieux.csv` : banque de lieux officielle.
