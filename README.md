# Minecraft Hub

Starter indépendant pour Minecraft Hub. Ce dépôt n'est pas un export Base44.

## Stack
- React + Vite pour l'interface
- Express pour le serveur API
- Modrinth API pour la recherche publique
- CurseForge API en option (clé conservée côté serveur)

## Lancer le projet
1. Installe Node.js (version 20 ou plus récente).
2. Dans ce dossier, lance `npm install`.
3. Copie `.env.example` vers `.env`.
4. Ajoute ta clé CurseForge dans `.env` si tu en as une.
5. Lance `npm run dev`.
6. Ouvre `http://localhost:5173`.

## Important pour la clé API
Ne publie jamais ta clé CurseForge dans GitHub et ne la mets jamais dans le code React. Le fichier `.env` est ignoré par Git.

## État actuel
Cette première version propose une interface responsive et une recherche Modrinth. La recherche CurseForge s'active quand `CURSEFORGE_API_KEY` est configurée côté serveur. Le catalogue n'est pas encore un installateur : les liens ouvrent les pages des projets sur leur plateforme d'origine.

Les catégories Bedrock, le téléchargement/installation, les profils de jeu et les launchers Java/Bedrock nécessitent des développements supplémentaires. Cette version ne prétend pas installer automatiquement des contenus.

## API
- `GET /api/health`
- `GET /api/search?query=sodium&type=mod`

Types pris en charge : `mod`, `modpack`, `shader`, `resourcepack`, `datapack`, `plugin`, `world`.
