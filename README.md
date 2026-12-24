# Où est-ce qu'on s'en va ?

Application web mobile-first pour un jeu d'ambiance : faire deviner des lieux à son équipe sans prononcer le nom.

## Fonctionnalités de cette première version

- Deux équipes avec noms personnalisables et pointage.
- Tours de 60, 90 ou 120 secondes.
- Chronomètre démarrer / pause / réinitialiser.
- Boutons « Bonne réponse » et « Passer ».
- Banque de lieux modifiable dans l'interface : ajout et retrait, catégorie et difficulté.
- Mélange des cartes sans répétition avant d'avoir parcouru la pile.
- Sauvegarde locale dans le navigateur de l'appareil.

## Démarrer en local

Prérequis : Node.js 20 ou plus récent.

```bash
npm install
npm run dev
```

Ouvrir http://localhost:3000.

## Déploiement sur Vercel

1. Ouvrir Vercel et choisir **Add New → Project**.
2. Importer le dépôt GitHub `peppa27/ou-est-ce-quon-sen-va`.
3. Garder le framework **Next.js** détecté automatiquement.
4. Cliquer sur **Deploy**.

Les prochains commits sur `main` déclencheront normalement un nouveau déploiement si le projet Vercel est relié au dépôt.

## Limite connue de la bêta

La banque est enregistrée dans le stockage local du navigateur. Les modifications faites sur un téléphone ne sont donc pas encore visibles sur les autres téléphones. La prochaine étape technique est de connecter une base de données (par exemple Supabase) et de sécuriser l'écran d'administration.

## Structure

- `app/page.tsx` : interface et logique du jeu.
- `app/globals.css` : styles responsives.
- `app/layout.tsx` : métadonnées et structure HTML.
