# CONTEXT.md — brandlyframes

Mis à jour : 31/12/2026 — création du site GitHub Pages (`site/`).

> Langage partagé du package `brandlyframes`. Tous les agents et humains s'y réfèrent pour parler le même vocabulaire.

## 🏢 Vocabulaire brandlyframes

| Terme | Définition |
|---|---|
| BrandlyFrames | SDK vidéo programmatif pour React — une vidéo est une pure fonction du numéro de frame : `frame → pixels` |
| Composition | Enregistre un composant React avec id, durée, fps, résolution ; unités de rendu indépendantes |
| FrameContext | Contexte d'horloge piloté par le frame (useCurrentFrame, useVideoConfig) — aucune horloge murale |
| Déterminisme | Même (frame, seed, props) → mêmes octets ; tests d'octet-identité partout |
| Clean-room implémentation | Étudié l'architecture de Remotion, jamais son code/docs/assets ; MIT, sans frais de rendu |
| MCP serveur | 13 outils (compositions, rendu, IA) pour piloter le SDK par agent |
| Cinema Black | Système de design du site : fond #0A0A0A, accent orange #FF6A00, Bebas Neue + Inter + JetBrains Mono |

## 📁 Structure du package

```
/home/dimona/Dream-Pixels-Forge/Dev/Packages/brandlyframes/
├── site/                 # Landing page GitHub Pages (Vite + React + Tailwind v4)
│   ├── src/App.tsx       # Composition : Navbar, Hero, Features, Ecosystem, CTA, Footer
│   ├── src/components/   # Un composant par section
│   ├── src/styles/globals.css  # Tokens Cinema Black + animations
│   ├── public/favicon.svg
│   ├── dist/             # Build statique (déployé par GitHub Actions)
│   └── vite.config.ts
├── packages/*            # 47 paquets @brandlyframes/* (core, renderer, player, ai, mcp, …)
├── docs-site/            # Documentation (TanStack Router, déploie séparément)
├── .github/workflows/    # CI + pages.yml (déploiement GitHub Pages de site/dist)
├── AGENTS.md             # Règles de fonctionnement du package
└── README.md             # Présentation du SDK
```

## 🔗 Règles clés

- **Build statique :** `pnpm --filter @brandlyframes/site run build` → `site/dist/`
- **Déploiement :** GitHub Actions (`.github/workflows/pages.yml`) publie `site/dist/` sur GitHub Pages à chaque push sur `main`
- **Design :** réutiliser le système Cinema Black du docs-site (pas de nouveau langage visuel)
- **Branche :** `feat/` depuis `main`, commit conventionnel, PR + revue avant merge
- **Aucun secret dans le code** ; `.env` jamais commit

## 📄 Liens

- `AGENTS.md` (racine du package) — comment le package fonctionne
- `README.md` — présentation du SDK
- `docs-site/` — documentation détaillée
- `_admin/NOW.md` (Forge) — état global de la Forge
