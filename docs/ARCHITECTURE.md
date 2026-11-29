# Architecture

Ce document explique comment le code est organisé, pourquoi, et comment le faire évoluer.

## Vue d'ensemble

Le code est découpé en trois couches. Chacune ne dépend que de celles du dessous.

```
┌──────────────────────────────────────────────┐
│ ui/        affichage et événements (DOM)     │
├──────────────────────────────────────────────┤
│ services/  logique métier (aucun DOM)        │
├──────────────────────────────────────────────┤
│ core/      store, stockage, schéma, dates    │
└──────────────────────────────────────────────┘
          main.js assemble le tout
```

- **core/** : les fondations. Aucune notion de tâche ou d'écran, sauf `schema.js` qui décrit la forme des données.
- **services/** : les règles de l'application (3 priorités maximum, calcul du temps passé, série de jours…). Testables sans navigateur.
- **ui/** : tout ce qui touche au DOM. Les vues lisent les services et leur transmettent les actions de l'utilisateur.
- **main.js** : le seul fichier qui crée les objets et les relie entre eux (*composition root*).

## Flux de données

Le flux est à sens unique, ce qui évite le code spaghetti :

```
clic utilisateur → vue → service → store.update() → localStorage
                                        │
                                        └→ abonnés prévenus → router → vue.update()
```

1. Une vue reçoit un clic et appelle un service (`tasks.toggleDone(id)`).
2. Le service modifie l'état via `store.update(fn)`. Le store travaille sur une copie, l'enregistre, puis prévient ses abonnés.
3. Le routeur est abonné : il appelle `update()` sur la vue affichée, qui se redessine.

Les vues ne modifient jamais l'état directement, et les services ne touchent jamais au DOM.

## Les modules

### core/

| Fichier | Rôle |
|---|---|
| `storage.js` | Adaptateurs de stockage avec un contrat commun `load / save / remove`. `createLocalStorage()` pour le navigateur, `createMemoryStorage()` pour les tests. Les erreurs (navigation privée, quota dépassé) sont gérées et ne cassent pas l'application. |
| `store.js` | Source unique de vérité. `update(fn, { silent })`, `replace(state)`, `snapshot()`, `subscribe(fn)`. |
| `schema.js` | État initial, version du format, migrations et normalisation des données chargées ou importées. |
| `dates.js` | Clés de jour `AAAA-MM-JJ` en heure locale et formatage en français. |
| `id.js` | Identifiants uniques. |

### services/

| Fichier | Rôle |
|---|---|
| `taskService.js` | Ajouter, terminer, supprimer, mettre en priorité, ranger ; changement de jour. |
| `timerService.js` | Minuteur Pomodoro et temps passé par tâche. |
| `historyService.js` | Lecture seule : historique par jour, série, 7 derniers jours. |
| `reviewService.js` | Bilan du soir et priorité du lendemain. |
| `backupService.js` | Export / import JSON, remise à zéro. |
| `settingsService.js` | Réglage du son. |

Chaque service est une fonction `createXxxService(store, ...)` qui reçoit ses dépendances en paramètre. Pas de classe, pas de variable globale.

### ui/

| Fichier | Rôle |
|---|---|
| `router.js` | Navigation par ancre (`#today`, `#history`…), monte et démonte les vues. |
| `sidebar.js` | Menu latéral construit à partir de la liste des vues ; ouverture et fermeture sur mobile. |
| `views/*.js` | Un fichier par écran. |
| `components/timerWidget.js` | Le minuteur rond, réutilisable. |
| `timerBadges.js` | Minuteur affiché dans le menu, la barre du haut et le titre de l'onglet. |
| `toast.js`, `sound.js`, `ticker.js`, `icons.js`, `dom.js` | Petits outils à responsabilité unique. |

## Le contrat d'une vue

```js
export function createExempleView(deps) {
  return {
    id: 'exemple',          // ancre dans l'URL : #exemple
    label: 'Exemple',       // texte du menu
    icon: 'stats',          // nom d'une icône de icons.js
    mount(container) {
      container.innerHTML = `...`;
      // brancher les événements (de préférence avec onAction)
      return {
        update() { /* redessiner à partir des services */ },
        destroy() { /* retirer les écouteurs, timers, abonnements */ },
      };
    },
  };
}
```

## Les principes SOLID appliqués

- **Responsabilité unique (S)** : un fichier, un rôle. Le minuteur ne sait pas afficher, l'affichage ne sait pas enregistrer.
- **Ouvert / fermé (O)** : pour ajouter un écran, on crée une vue et on l'ajoute au tableau `views` de `main.js`. Le menu et le routeur s'adaptent seuls, sans modification.
- **Substitution de Liskov (L)** : tout objet qui respecte le contrat `load / save / remove` peut remplacer le stockage, et toute vue qui respecte le contrat ci-dessus peut être routée.
- **Ségrégation des interfaces (I)** : les services exposent de petites interfaces ciblées. `historyService` ne fait que lire ; `settingsService` ne gère que le son.
- **Inversion des dépendances (D)** : les services reçoivent le store et l'horloge (`clock`) en paramètre. Les tests passent une horloge factice et un stockage en mémoire ; seul `main.js` choisit les implémentations réelles.

## Modèle de données

```js
{
  version: 1,
  day: '2026-11-28',              // dernier jour vu (pour le changement de jour)
  tasks: [{
    id, title, step,              // titre et premier pas
    done, doneAt,                 // doneAt = jour de fin, sert à l'historique
    createdAt,
    spent,                        // temps total en ms
    log: { '2026-11-28': 900000 },// temps par jour, sert aux statistiques
    tomorrow,                     // ajoutée depuis le bilan du soir
    archived,                     // rangée : cachée de la liste, gardée dans l'historique
  }],
  top: [id, id, id],              // 3 priorités maximum, dans l'ordre
  focusId,                        // tâche en cours
  pomos: { '2026-11-28': 3 },
  checks: { phone: true },        // liste « Avant de commencer », remise à zéro chaque jour
  reviews: [{ date, text, tomorrow }],
  settings: { focusMin: 25, breakMin: 5, sound: true },
  timer: { mode, running, remaining, endsAt, segmentStart },
}
```

### Le minuteur

Le minuteur garde une **heure de fin** (`endsAt`) au lieu de décompter les secondes. Il reste donc juste quand l'onglet est en arrière-plan et survit à un rechargement : au démarrage, `timer.tick()` termine un pomodoro arrivé à échéance pendant que la page était fermée.

Le temps de concentration est ajouté à la tâche par **segments** : à chaque pause, arrêt, fin, et toutes les minutes (enregistrement silencieux). Le segment en cours est donné par `liveFocusMs()` pour l'affichage en direct.

## Faire évoluer l'application

**Changer le format des données**
1. Augmenter `SCHEMA_VERSION` dans `core/schema.js`.
2. Ajouter une étape dans `migrations`, par exemple `1: (s) => ({ ...s, version: 2, tags: [] })`.
3. Compléter `normalize()` pour le nouveau champ et ajouter un test.

**Remplacer le localStorage** (par exemple par une base en ligne)
Écrire un adaptateur qui respecte `load / save / remove` et le passer à `createStore` dans `main.js`. Aucun service ni aucune vue ne change.

**Ajouter un écran**
Créer `ui/views/monEcranView.js` selon le contrat ci-dessus, puis l'ajouter au tableau `views` dans `main.js`.

## Sécurité

- Tout texte saisi par l'utilisateur passe par `escapeHtml()` avant d'être inséré dans le HTML.
- Les données chargées ou importées sont validées et nettoyées par `migrate()` ; un fichier invalide est refusé sans rien modifier.
- La CSP de `vercel.json` n'autorise que les fichiers du site : aucun script inline, aucune ressource externe. Les largeurs dynamiques sont appliquées en JavaScript (`applyWidths`) plutôt qu'avec des attributs `style`.

## Conventions

- Modules ES, fonctions `createXxx()` (fabriques), pas de classes ni de variables globales.
- Délégation d'événements avec `data-action` et `onAction()` : un écouteur par vue.
- Chaque vue retire ses écouteurs dans `destroy()`.
- Code et commentaires en français, noms de variables en anglais.
