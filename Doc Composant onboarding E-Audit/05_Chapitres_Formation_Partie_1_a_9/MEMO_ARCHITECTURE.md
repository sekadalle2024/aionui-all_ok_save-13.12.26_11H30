# Mémo Architecture — 05 · Chapitres de Formation (Parties 1 à 9)

## 1. Rôle fonctionnel dans le projet E-audit
Ce dossier regroupe les **6 composants de chapitres structurant le manuel de formation E-audit** (de la présentation de la Suite jusqu’au perfectionnement avancé, en complément du Sommaire et de l’Atelier Pratique) :
1. **`SuiteView.tsx` (`chapterId = 'suite'`)** — *Partie 1 : La Suite E-audit & l’architecture multi-logiciels*.
2. **`DemarrerView.tsx` (`chapterId = 'demarrer'`)** — *Partie 2 : Le Menu Démarrer et la règle des 30 secondes* (Logiciel → Phase → Étape → Mode).
3. **`CommandesView.tsx` (`chapterId = 'commandes'`)** — *Partie 3–4 : Syntaxe des commandes, Mode Document vs Database, règles CTR / workspace*.
4. **`ParcoursView.tsx` (`chapterId = 'parcours'`)** — *Partie 5–6 : Parcours guidé des 14 étapes de mission d’audit (Planification → Exécution → Finalisation)*.
5. **`RevisionView.tsx` (`chapterId = 'revision'`)** — *Partie 7 : Cycle d’Audit & Révision des comptes OHADA (Lead Balance, Pointage, FRAP, Feuille de couverture)*.
6. **`AllerPlusLoinView.tsx` (`chapterId = 'perfectionnement'`)** — *Partie 8–9 : Automatisation, exports Word/Excel, bonnes pratiques et support*.

Chaque vue suit le même motif ergonomique à **deux niveaux** :
- Une **vue d’ensemble inline** rendue via `CourseOverviewCard` (résumé, objectifs, prérequis, aperçu visuel, bouton « Ouvrir le cours », bouton « Note », sommaire cliquable section par section) ;
- Une **fenêtre modale interactive de slides** (`CourseSlideWindow`) présentant le cours slide par slide avec exemples copiables, captures Zoom/Lightbox et validation du chapitre.

---

## 2. Inventaire exact des fichiers du dossier

| Fichier | Origine dans `src/` | `ChapterId` associé |
|---|---|---|
| `SuiteView.tsx` | `src/components/SuiteView.tsx` | `'suite'` |
| `DemarrerView.tsx` | `src/components/DemarrerView.tsx` | `'demarrer'` |
| `CommandesView.tsx` | `src/components/CommandesView.tsx` | `'commandes'` |
| `ParcoursView.tsx` | `src/components/ParcoursView.tsx` | `'parcours'` |
| `RevisionView.tsx` | `src/components/RevisionView.tsx` | `'revision'` |
| `AllerPlusLoinView.tsx` | `src/components/AllerPlusLoinView.tsx` | `'perfectionnement'` |
| `commandsData.ts` | `src/data/commandsData.ts` | Catalogue des modèles de commandes et exemples copiables utilisés dans `CommandesView`, `DemarrerView` et `RevisionView` |

---

## 3. Contrats TypeScript uniformisés

Toutes les vues de chapitres partagent une signature quasi identique :
```ts
interface ChapterViewProps {
  onSelectChapter: (id: ChapterId) => void;
  onOpenLightbox?: (asset: LightboxAsset) => void; // présent sur Suite, Demarrer, Parcours, Revision, AllerPlusLoin
  onMarkCompleted: (id: ChapterId) => void;
  onToggleComplete: (id: ChapterId) => void;
  isCompleted: boolean;
  slideOpen: boolean;
  activeSlideIndex: number;
  onOpenSlide: (index: number) => void;
  onCloseSlide: () => void;
  onChangeSlide: (index: number) => void;
}
```
Note : `CommandesViewProps` n’a pas `onOpenLightbox` car ses slides contiennent essentiellement des blocs de syntaxe et des tableaux interactifs copiables.

---

## 4. Navigation interne & passerelles
- **Enchaînement naturel** : le bouton `nextChapterLabel` / `onGoNextChapter` en bas de `CourseSlideWindow` appelle `onMarkCompleted(chapterId)` puis `onSelectChapter(nextId)` pour fluidifier la progression du chapitre 1 au chapitre 9 (`suite` → `demarrer` → `commandes` → `parcours` → `revision` → `perfectionnement` → `atelier`).
- **Accès direct par slide** : `SommaireView` et `App.tsx` peuvent ouvrir n’importe quel chapitre sur une slide précise via `nav.goToChapter(chapterId, slideIndex)`.
- **Navigation globale** : à l’intérieur de la fenêtre de slides de chaque chapitre, `CourseSlideWindow` embarque `PageNavigationTabs` et le bouton `Note` (via `CiaToolboxContext`), permettant de passer à la Page Hero, à l’Atelier ou aux Examens CIA en 1 clic.
- **Raccourcis logiciels dans `ParcoursView`** : la prop `softwareShortcuts` de `CourseSlideWindow` relie les étapes de mission directement aux pages Hero / Démos des logiciels concernés.

---

## 5. Dépendances & Assets requis
- **Composants & données partagés** :
  - Dossier `01` : `CourseOverviewCard`, `CourseSlideWindow`, `LightboxAsset` (`ScreenshotViewerModal`), `screenshotsData.ts`.
  - Dossier `04` : `suiteData.ts` (`CHAPTERS`, `ChapterId`), `manualContentData.ts`.
- **Dépendances npm** : `react`, `lucide-react`.

---

## 6. Guide d’intégration dans le projet principal E-audit
1. Ces 6 composants étant **100 % contrôlés par props** (`slideOpen`, `activeSlideIndex`, `isCompleted`), ils s’intègrent sans couplage fort dans n’importe quel routeur ou gestionnaire d’état du projet principal.
2. Il suffit de maintenir un `activeChapter: ChapterId` et un état `(slideOpen, activeSlideIndex)` dans le conteneur hôte (ou des paramètres d’URL `?chapter=demarrer&slide=2`).
3. Vérifier que les fonctions `onOpenLightbox` et `openNoteComposer` (de `CiaToolboxContext`) sont disponibles au niveau supérieur afin que tous les boutons de zoom sur image et de prise de notes fonctionnent sur chaque slide.
