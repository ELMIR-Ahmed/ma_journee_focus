<div align="center">

<img src="favicon.svg" alt="Logo Ma journée focus" width="88" height="88">

# Ma journée focus

**Organise tes tâches, choisis 3 priorités et travaille sans interruption.**

Une application web simple, inspirée de la méthode Pomodoro, pour celles et ceux qui ont du mal à se concentrer et ne savent plus par où commencer.

[![En ligne sur Vercel](https://img.shields.io/badge/Vercel-en%20ligne-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://majourneefocus.vercel.app/)
[![JavaScript](https://img.shields.io/badge/JavaScript-modules%20ES-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#-architecture)
[![Dépendances](https://img.shields.io/badge/d%C3%A9pendances-0-4d7c69?style=for-the-badge)](#-lancer-en-local)
[![Tests](https://img.shields.io/badge/tests-24%20r%C3%A9ussis-4d7c69?style=for-the-badge&logo=nodedotjs&logoColor=white)](#-tests)

### [▶ Ouvrir l'application](https://majourneefocus.vercel.app/) &nbsp;·&nbsp; [📖 Lire le guide](https://majourneefocus.vercel.app/guide)

<br>

<img src="docs/screenshots/aujourdhui.png" alt="Écran Aujourd'hui : trois priorités, minuteur Pomodoro en cours et chiffres du jour" width="900">

</div>

<br>

## Sommaire

- [La méthode](#-la-méthode)
- [Fonctionnalités](#-fonctionnalités)
- [Captures d'écran](#-captures-décran)
- [Lancer en local](#-lancer-en-local)
- [Tests](#-tests)
- [Déployer sur Vercel](#-déployer-sur-vercel)
- [Architecture](#-architecture)
- [Données et vie privée](#-données-et-vie-privée)
- [Compatibilité](#-compatibilité)
- [Contribuer](#-contribuer)

<br>

## 🧭 La méthode

L'application suit six étapes simples. Le [guide d'utilisation](https://majourneefocus.vercel.app/guide) les détaille.

| | Étape | Pourquoi |
|:---:|---|---|
| **1** | **Vider sa tête** : tout noter, sans trier | Garder des tâches en mémoire fatigue et disperse |
| **2** | **Choisir 3 priorités**, pas une de plus | Une longue liste paralyse, trois tâches donnent un cap |
| **3** | **Écrire un premier pas minuscule** | Le plus dur, c'est de commencer |
| **4** | **Travailler par blocs** de 25 minutes | Une seule tâche à la fois, puis une vraie pause |
| **5** | **Couper les interruptions** | Téléphone loin, onglets fermés, entourage prévenu |
| **6** | **Faire un bilan le soir** | Voir le chemin parcouru et préparer demain |

<br>

## ✨ Fonctionnalités

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>☀️ Aujourd'hui</h3>
      <ul>
        <li>3 priorités avec leur <b>premier pas</b></li>
        <li><b>Minuteur Pomodoro</b> : 25/5, 50/10, 15/3 ou durées libres</li>
        <li><b>Temps passé</b> compté sur chaque tâche</li>
        <li>Liste <b>« Avant de commencer »</b> contre les distractions</li>
        <li><b>Mode focus</b> : tout disparaît sauf le minuteur</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>📝 Vider ma tête</h3>
      <ul>
        <li>Ajout rapide avec la touche Entrée</li>
        <li>Un clic pour passer une tâche en priorité</li>
        <li>Suppression avec <b>Annuler</b></li>
        <li>Une idée pendant un bloc ? Elle se note sans quitter le minuteur</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🕓 Historique et 🌙 Bilan du soir</h3>
      <ul>
        <li>Les tâches accomplies <b>jour par jour</b>, avec le temps passé</li>
        <li>Pomodoros et temps de concentration de chaque jour</li>
        <li>Bilan du soir : la <b>priorité de demain</b> s'ajoute toute seule à la liste</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>📊 Statistiques et ⚙️ Réglages</h3>
      <ul>
        <li>Les <b>7 derniers jours</b> en un coup d'œil</li>
        <li>Série de <b>jours d'affilée</b></li>
        <li><b>Export / import</b> d'une sauvegarde JSON</li>
        <li>Son de fin doux, désactivable</li>
      </ul>
    </td>
  </tr>
</table>

Et aussi : **thème sombre automatique**, interface **adaptée au téléphone**, minuteur qui **survit à un rechargement**, et **aucun compte** à créer.

<br>

## 📸 Captures d'écran

<table>
  <tr>
    <td width="68%"><img src="docs/screenshots/aujourdhui-sombre.png" alt="Écran Aujourd'hui en thème sombre"></td>
    <td width="32%" rowspan="2"><img src="docs/screenshots/mobile.png" alt="Écran Aujourd'hui sur téléphone"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Thème sombre</b>, activé automatiquement selon le système · à droite : version <b>téléphone</b></sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/vider-ma-tete.png" alt="Écran Vider ma tête"></td>
    <td width="33%"><img src="docs/screenshots/historique.png" alt="Écran Historique"></td>
    <td width="33%"><img src="docs/screenshots/statistiques.png" alt="Écran Statistiques"></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Vider ma tête</b></sub></td>
    <td align="center"><sub><b>Historique</b></sub></td>
    <td align="center"><sub><b>Statistiques</b></sub></td>
  </tr>
</table>

<sub>Les tâches visibles sur les captures sont des exemples.</sub>

<br>

## 🚀 Lancer en local

Aucune installation de dépendances n'est nécessaire. Il faut seulement un petit serveur web, car les modules JavaScript ne se chargent pas en ouvrant `index.html` directement (`file://`).

```bash
git clone <url-de-ton-depot>
cd focus-app

# Avec Python (déjà installé sur macOS et Linux)
python3 -m http.server 8000

# ou avec Node.js
npx serve .
```

Puis ouvre **<http://localhost:8000>**.

<br>

## 🧪 Tests

La logique de l'application (tâches, minuteur, historique, bilan, sauvegarde) est couverte par **24 tests**. Ils utilisent l'outil de test intégré à Node.js, sans aucune dépendance.

```bash
npm test    # nécessite Node.js 18 ou plus
```

```text
# tests 24
# pass 24
# fail 0
```

<br>

## ☁️ Déployer sur Vercel

L'application est en ligne sur **[majourneefocus.vercel.app](https://majourneefocus.vercel.app/)**.

Le site est entièrement statique : il n'y a **rien à compiler**.

<details>
<summary><b>Déployer depuis GitHub (recommandé)</b></summary>

<br>

1. Pousse le projet sur un dépôt GitHub.
2. Sur [vercel.com](https://vercel.com), clique **Add New → Project** et importe le dépôt.
3. Réglages du projet :

   | Réglage | Valeur |
   |---|---|
   | Framework Preset | `Other` |
   | Build Command | *(vide)* |
   | Output Directory | *(vide, racine du projet)* |

4. Clique **Deploy**. Ensuite, chaque `git push` redéploie automatiquement.

</details>

<details>
<summary><b>Déployer en ligne de commande</b></summary>

<br>

```bash
npm i -g vercel
vercel          # aperçu
vercel --prod   # mise en production
```

</details>

Le fichier [`vercel.json`](vercel.json) active :

- les **URL propres** : `/guide` au lieu de `/guide.html` ;
- des **en-têtes de sécurité**, dont une politique de sécurité du contenu (CSP) qui n'autorise que les fichiers du site.

Le fichier [`.vercelignore`](.vercelignore) exclut les tests et la documentation du site publié.

<br>

## 🏗 Architecture

HTML, CSS et JavaScript (modules ES), **sans framework ni étape de build**. Le code est découpé en trois couches, et le flux de données va toujours dans le même sens.

```text
┌───────────────────────────────────────────────┐
│  ui/        écrans, menu, navigation (DOM)    │
├───────────────────────────────────────────────┤
│  services/  logique métier, sans DOM, testée  │
├───────────────────────────────────────────────┤
│  core/      store, localStorage, schéma       │
└───────────────────────────────────────────────┘
            main.js assemble les pièces

clic → vue → service → store.update() → localStorage
                              └→ la vue se redessine
```

<details>
<summary><b>Structure des fichiers</b></summary>

<br>

```text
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
│   ├── core/               store, stockage, schéma versionné, dates
│   ├── services/           tâches, minuteur, historique, bilan, sauvegarde
│   └── ui/                 menu, navigation, composants, vues
│       └── views/          un fichier par écran
├── tests/                  tests de la logique (node --test)
└── docs/
    ├── ARCHITECTURE.md     explication détaillée du code
    └── screenshots/        captures pour ce README
```

</details>

**Principes appliqués :**

- **Une responsabilité par fichier** : le minuteur ne sait pas afficher, l'affichage ne sait pas enregistrer.
- **Ajouter un écran sans rien casser** : on crée une vue et on l'ajoute à la liste dans `main.js` ; le menu et la navigation s'adaptent seuls.
- **Dépendances injectées** : les services reçoivent le stockage et l'horloge en paramètre. Les tests utilisent une fausse horloge, et le `localStorage` peut être remplacé par une base en ligne sans toucher au reste.
- **Données versionnées** : si le format change, les anciennes données sont converties au lieu d'être perdues.

👉 Tous les détails sont dans [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

<br>

## 🔒 Données et vie privée

> [!NOTE]
> Toutes les données restent **dans le navigateur** de l'utilisateur (`localStorage`, clé `ma-journee-focus:state`). **Rien n'est envoyé à un serveur**, il n'y a ni compte, ni cookie, ni outil de mesure d'audience.

> [!TIP]
> Les données sont propres à chaque navigateur et à chaque appareil. Pour passer de l'ordinateur au téléphone, ou pour garder une copie : **Réglages → Exporter mes données**, puis **Importer une sauvegarde** sur l'autre appareil.

> [!WARNING]
> Vider les données de navigation du navigateur efface aussi les tâches. Pense à exporter une sauvegarde de temps en temps.

<br>

## 🌐 Compatibilité

| Navigateur | Version minimale |
|---|---|
| Chrome / Edge | 123 |
| Firefox | 120 |
| Safari (macOS et iPhone) | 17.5 |

Ces versions sont nécessaires pour le thème sombre automatique (`light-dark()`). Sur un navigateur plus ancien, l'application fonctionne mais les couleurs peuvent manquer.

<br>

## 🤝 Contribuer

1. Crée une branche : `git checkout -b feat/ma-fonctionnalite`
2. Lance les tests : `npm test`
3. Fais des commits courts, au format [Conventional Commits](https://www.conventionalcommits.org/fr/) :
   `feat:` nouvelle fonctionnalité · `fix:` correction · `docs:` documentation · `style:` apparence · `refactor:` réorganisation · `test:` tests · `chore:` configuration
4. Ouvre une pull request.

<br>

<div align="center">

**[Ouvrir l'application](https://majourneefocus.vercel.app/)** · **[Guide d'utilisation](https://majourneefocus.vercel.app/guide)** · **[Architecture](docs/ARCHITECTURE.md)**

<sub>Fait pour avancer un pas après l'autre, trois priorités à la fois.</sub>

</div>
