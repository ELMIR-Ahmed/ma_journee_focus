# Ma journée focus

Application web simple pour organiser ses tâches et se concentrer sans interruption.

La méthode : **vider sa tête**, choisir **3 priorités**, écrire un **premier pas minuscule**, travailler par **blocs Pomodoro**, **couper les interruptions**, faire un **bilan le soir**.

- Aucune installation pour l'utilisateur, aucun compte.
- Données enregistrées dans le navigateur (`localStorage`), avec export et import d'une sauvegarde.
- HTML, CSS et JavaScript (modules ES), sans framework ni étape de compilation.
- Thème clair et sombre automatique, adapté aux téléphones.

Le guide pour les utilisateurs se trouve dans [`guide.html`](guide.html), accessible depuis le lien « Guide d'utilisation » du menu.

## Fonctionnalités

| Écran | Ce qu'on y fait |
|---|---|
| **Aujourd'hui** | 3 priorités avec leur premier pas, minuteur Pomodoro, temps passé par tâche, liste « Avant de commencer », mode focus |
| **Vider ma tête** | Liste de toutes les tâches, choix des priorités, suppression avec « Annuler » |
| **Historique** | Tâches accomplies jour par jour, temps passé, pomodoros, note du soir |
| **Bilan du soir** | Ce qui a été fait, priorité de demain (ajoutée automatiquement à la liste) |
| **Statistiques** | Les 7 derniers jours : concentration, tâches terminées, série de jours |
| **Réglages** | Durées du minuteur, son, export / import, tout effacer |

## Lancer en local

Les modules JavaScript ne fonctionnent pas en ouvrant `index.html` directement (`file://`) : il faut un petit serveur.

```bash
# Avec Python (déjà installé sur macOS et Linux)
python3 -m http.server 8000

# ou avec Node.js
npx serve .
```

Puis ouvrir <http://localhost:8000>.

## Tests

Les tests couvrent la logique (tâches, minuteur, historique, bilan, sauvegarde). Ils utilisent l'outil de test intégré à Node.js, sans dépendance.

```bash
npm test        # nécessite Node.js 18 ou plus
```

## Déployer sur Vercel

Le site est entièrement statique : il n'y a rien à compiler.

**Avec GitHub (recommandé)**

1. Mettre le dossier dans un dépôt GitHub.
2. Sur [vercel.com](https://vercel.com), cliquer **Add New → Project** et importer le dépôt.
3. Réglages du projet :
   - Framework Preset : **Other**
   - Build Command : laisser vide
   - Output Directory : laisser vide (racine du projet)
4. Cliquer **Deploy**. Chaque `git push` redéploie automatiquement.

**Avec la ligne de commande**

```bash
npm i -g vercel
vercel          # aperçu
vercel --prod   # mise en production
```

Le fichier `vercel.json` active les URL propres (`/guide` au lieu de `/guide.html`) et des en-têtes de sécurité, dont une politique de sécurité du contenu (CSP) qui n'autorise que les fichiers du site. Le fichier `.vercelignore` exclut les tests et la documentation du déploiement.

## Structure

```
focus-app/
├── index.html              application
├── guide.html              guide d'utilisation
├── favicon.svg
├── vercel.json             configuration Vercel
├── css/
│   ├── base.css            couleurs, typographie
│   ├── layout.css          menu latéral, grilles, mobile
│   ├── components.css      boutons, cartes, minuteur, listes
│   └── guide.css           page du guide
├── js/
│   ├── main.js             point d'entrée : assemble les pièces
│   ├── core/               stockage, store, schéma des données, dates
│   ├── services/           logique métier (sans DOM)
│   └── ui/                 menu, navigation, vues, composants
├── tests/                  tests de la logique (node --test)
└── docs/ARCHITECTURE.md    explication du code
```

L'architecture est détaillée dans [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Données et vie privée

Toutes les données restent dans le navigateur de l'utilisateur, sous la clé `ma-journee-focus:state`. Rien n'est envoyé à un serveur. Conséquence : vider les données du navigateur efface les tâches. L'export (Réglages) produit un fichier JSON qui sert de sauvegarde et permet de changer d'appareil.

## Compatibilité

Navigateurs récents : Chrome, Edge, Firefox, Safari (version 17.5 ou plus récente pour le thème sombre automatique via `light-dark()`).
