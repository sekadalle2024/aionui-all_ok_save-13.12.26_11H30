# Mémo Architecture — 04 · Sommaire Général & Fiches Logiciels / Vidéos

## 1. Rôle fonctionnel dans le projet E-audit
Ce module forme le **hub d’accueil du manuel interactif** après fermeture de la Page Hero :
- **`SommaireView.tsx`** : page d’accueil par défaut du manuel (`activeChapter = 'sommaire'`). Elle présente la vue d’ensemble des **6 logiciels de la Suite E-audit** (`SUITE_SOFTWARES`), la grille complète des chapitres de formation (`CHAPTERS`), le suivi de progression (`completedChapters`), les raccourcis vers les sections transversales (Interface, Examen CIA, Études de cas, FAQ, QCM, Atelier) et l’ouverture en mode slides (`CourseSlideWindow`) d’une présentation rapide du sommaire.
- **`SoftwareDetailView.tsx`** : page dédiée à un logiciel spécifique (`softwareId: SoftwareId`), incluant ses cas d’usage, ses écrans capturés avec Lightbox, ses raccourcis vers l’Atelier Pratique et un lecteur média / parcours logiciel.

---

## 2. Inventaire exact des fichiers du dossier

| Fichier | Origine dans `src/` | Rôle |
|---|---|---|
| `SommaireView.tsx` | `src/components/SommaireView.tsx` | Vue d’accueil et table des matières interactive de la formation et des 6 logiciels |
| `SoftwareDetailView.tsx` | `src/components/SoftwareDetailView.tsx` | Fiche détaillée d’un logiciel (`E-audit Pro`, `E-Audit Révision`, `E-Contrôle`, `E-Cartographie`, `E-CIA Exam`, `E-Audit Plan`) |
| `suiteData.ts` | `src/data/suiteData.ts` | Référentiel maître : types `ChapterId` et `SoftwareId`, tableaux `CHAPTERS` et `SUITE_SOFTWARES` |
| `manualContentData.ts` | `src/data/manualContentData.ts` | Contenu textuel détaillé, tableaux de références, règles de syntaxe et exemples issus du manuel officiel |

---

## 3. Types & Contrats TypeScript maîtres (`suiteData.ts`)

Les identifiants exportés par `suiteData.ts` structurent toute la navigation de l’application :
```ts
export type ChapterId =
  | 'sommaire'
  | 'suite'
  | 'demarrer'
  | 'commandes'
  | 'parcours'
  | 'revision'
  | 'perfectionnement'
  | 'atelier';

export type SoftwareId =
  | 'e-audit-pro'
  | 'e-audit-revision'
  | 'e-controle'
  | 'e-cartographie'
  | 'e-cia-exam'
  | 'e-audit-plan';
```

### Props de `SommaireView`
```ts
interface SommaireViewProps {
  completedChapters: ChapterId[];
  onToggleComplete: (id: ChapterId) => void;
  onSelectChapter: (id: ChapterId, slideIndex?: number) => void;
  onSelectSoftware: (id: SoftwareId) => void;
  onOpenLightbox: (asset: LightboxAsset) => void;
  slideOpen: boolean;
  activeSlideIndex: number;
  onOpenSlide: (index: number) => void;
  onCloseSlide: () => void;
  onChangeSlide: (index: number) => void;
}
```

### Props de `SoftwareDetailView`
```ts
interface SoftwareDetailViewProps {
  softwareId: SoftwareId;
  onSelectSoftware: (id: SoftwareId) => void;
  onBackToSommaire: () => void;
  onOpenLightbox: (asset: LightboxAsset) => void;
  onOpenAtelier: () => void;
}
```

---

## 4. Navigation & Interactions inter-sections
- `SommaireView` délègue le routage vers :
  - Chaque chapitre de formation via `onSelectChapter(id, slideIndex)` ;
  - Chaque logiciel via `onSelectSoftware(id)` ;
  - Les modules complémentaires (Examen CIA, Examen Blanc, Dashboard CIA, Études de cas, FAQ, QCM, Notes) via `useAppNavigation()` si disponible.
- `SoftwareDetailView` permet de passer directement d’un logiciel à un autre via `onSelectSoftware`, d’ouvrir un exercice dans l’Atelier (`onOpenAtelier`), ou de revenir au sommaire (`onBackToSommaire`).
- Dans `App.tsx`, la sélection d’un logiciel met `currentPageId` à `software:${selectedSoftwareId}` et actualise le contexte d’enregistrement vidéo (`updateRecordingContext`).

---

## 5. Dépendances & Assets requis
- **Composants partagés (`01`)** : `CourseSlideWindow`, `PageNavigationTabs`, `ToolsMenuButton`, `LightboxAsset`.
- **Assets `public/`** : captures d’écrans référencées dans `suiteData.ts` / `manualContentData.ts` et audios optionnels `/audio/logiciels/*.wav`.

---

## 6. Guide d’intégration dans le projet principal E-audit
1. `suiteData.ts` est une dépendance transversale utilisée par presque toutes les vues (y compris `AppNavigationContext.tsx` et `CourseSlideWindow.tsx`). Il doit être importé en priorité dans le projet cible.
2. Conserver la persistance de `completedChapters` (`eaudit_training_completed_chapters_v1` ou store utilisateur côté serveur/Firebase dans le projet principal) pour garder la jauge de progression synchronisée entre le Sommaire, la barre latérale et les chapitres.
3. Relier `nav.goToChapter('sommaire')` et `nav.goToSoftware(id)` dans `AppNavigationContext` pour garantir le retour au sommaire depuis n’importe quel menu de navigation.
