# Mémo Architecture — 08 · Simulateur Examen Blanc CIA (125 Q · 2 h 30)

## 1. Rôle fonctionnel dans le projet E-audit
Ce module implémente le **simulateur complet d’Examen Blanc CIA (Partie 1 : 125 questions en 2 h 30, soit 72 s/question)** en reproduisant les conditions réelles de l’épreuve IIA :
- **Vue d’accueil et paramétrage (`ExamenBlancCiaView.tsx`)** : présentation des spécifications officielles des 3 parties CIA (`CIA_EXAM_PARTIE_SPECS`), choix du mode (`Examen réel` chronométré 2h30 vs `Entraînement`), filtrage optionnel par Section (Toutes A–D ou Section A/B/C/D), reprise de brouillon, et bouton **« Démarrer »** ouvrant le simulateur plein écran.
- **Simulateur plein écran (`ExamenBlancCiaHeroOverlay.tsx`)** :
  - Barre de recherche & filtres par section (`Toutes (125)`, `Sec. A`, `Sec. B`, `Sec. C`, `Sec. D`) + **liste unique de navigation** des questions à gauche ;
  - Chronomètre compte à rebours / temps écoulé, bouton Pause, indicateur **cadence moyenne (s/Q)** ;
  - Interrupteur **« Session enregistrée »** (activé par défaut au clic sur *Démarrer* ; lorsqu’il est décoché, les statistiques de la session sont exclues des métriques globales du Dashboard CIA, et la session est numérotée et tracée individuellement lorsqu’il est coché) ;
  - Respect du **Mode résultat** configuré dans Toolbox CIA (`plus_tard` par défaut pour Examen Blanc, ou `immediatement` si basculé) avec onglets `Questionnaire` / `Corrigé` ;
  - Bouton **Note** sur chaque question pour enregistrer des fiches liées à la question exacte (`EB1-012`, etc.) + bouton d’accès direct vers `Dashboard CIA` + barre `PageNavigationTabs`.

---

## 2. Inventaire exact des fichiers du dossier

| Fichier | Origine dans `src/` | Rôle |
|---|---|---|
| `ExamenBlancCiaView.tsx` | `src/components/ExamenBlancCiaView.tsx` | Vue d’entrée du simulateur (peut être affichée en page autonome ou embarquée via `embeddedInStaticMode`) + gestion du brouillon et de la session active |
| `ExamenBlancCiaHeroOverlay.tsx` | `src/components/ExamenBlancCiaHeroOverlay.tsx` | Cockpit plein écran d’examen blanc (timer, liste unique, QCM A/B/C/D, corrigé détaillé, validation et sauvegarde vers `CiaToolboxContext`) |
| `examenBlancCiaData.ts` | `src/data/examenBlancCiaData.ts` | Banque complète des 125 questions `EXAMEN_BLANC_PARTIE1_QUESTIONS` et spécifications `CIA_EXAM_PARTIE_SPECS` |

---

## 3. Contrats TypeScript clés

### `ExamenBlancCiaViewProps`
```ts
interface ExamenBlancCiaViewProps {
  slideOpen: boolean;
  onOpenSlide: () => void;
  onCloseSlide: () => void;
  theme?: 'light' | 'dark';
  embeddedInStaticMode?: boolean; // true lorsqu'affiché dans l'onglet Examen Blanc de ExamenCiaView
}
```

### `ExamenBlancCiaHeroOverlayProps`
```ts
interface ExamenBlancCiaHeroOverlayProps {
  isOpen: boolean;
  questions: ExamenBlancQuestion[];
  activeTab: 'questionnaire' | 'corrige';
  runMode: 'examen' | 'entrainement';
  sectionFilter: 'ALL' | 'A' | 'B' | 'C' | 'D';
  selectedAnswers: Record<string, number>;
  correctedQuestions: Record<string, boolean>;
  elapsedSec: number;
  durationSec: number;
  timerRunning: boolean;
  examSubmitted: boolean;
  sessionRecorded: boolean;
  sessionStarted: boolean;
  sessionNumber: number;
  initialQuestionIndex?: number;
  onChangeTab: (tab: ...) => void;
  onChangeRunMode: (mode: ...) => void;
  onChangeSectionFilter: (filter: ...) => void;
  onSelectOption: (questionId: string, optionIndex: number) => void;
  onCorrectQuestion: (questionId: string) => void;
  onToggleTimer: () => void;
  onToggleSessionRecorded: (checked: boolean) => void;
  onResetExam: () => void;
  onSubmitAndSave: () => void;
  theme?: 'light' | 'dark';
  onClose: () => void;
}
```

---

## 4. Persistance, Télémétrie & Navigation

### Persistance (`localStorage`)
- `eaudit_examen_blanc_draft_v1` (`ExamenBlancCiaView.tsx`) : sauvegarde continue des réponses sélectionnées, filtre, mode, temps écoulé, état de soumission et numéro de session pour éviter toute perte en cas de rafraîchissement ou changement de section.

### Intégration `CiaToolboxContext`
- Enregistre la session via `startExamenBlancSession(...)` / `updateExamenBlancSession(...)` / `logExamenBlancSession(...)` uniquement si `settings.recordExamenBlanc` est actif ET `sessionRecorded` est coché (`includedInStats`).
- Lit `settings.resultModeExamenBlanc` (`'plus_tard'` par défaut, `'immediatement'` à la demande).
- Ouvre `CiaNoteModal` avec `sourceType: 'examen-blanc'`, `itemCode: q.code`, `partie`, `section`, `chapitre`, `titre`.

### Navigation inter-sections
- `AppMainPageId = 'examen-blanc-cia'` → `nav.goToExamenBlancCia(true)` ouvre directement le simulateur plein écran depuis n’importe quel menu **Navigation** (ce qui garantit qu’un clic sur « Examen Blanc CIA » ouvre immédiatement l’interface de test plutôt que de rester sur une page intermédiaire).
- Depuis l’en-tête du simulateur, `<PageNavigationTabs variant="overlay" />` permet de basculer directement vers Dashboard CIA, Mes Notes, Cours CIA ou Hero sans perdre le brouillon `eaudit_examen_blanc_draft_v1`.

---

## 5. Guide d’intégration dans le projet principal E-audit
1. S’assurer que `CiaToolboxProvider` et `ScreenRecorderProvider` englobent `ExamenBlancCiaView` et `ExamenBlancCiaHeroOverlay`.
2. Attention au point critique d’UX déjà résolu dans `App.tsx` : lorsque l’utilisateur clique sur « Examen Blanc CIA » depuis la barre latérale ou `PageNavigationTabs`, appeler `goToExamenBlancCia(true)` (avec `openSlides = true`) afin d’ouvrir directement le simulateur `ExamenBlancCiaHeroOverlay` et non seulement la carte d’intro.
3. En mode `embeddedInStaticMode = true` (dans `ExamenCiaView`), la vue sert de lanceur compact vers le même `ExamenBlancCiaHeroOverlay`.
