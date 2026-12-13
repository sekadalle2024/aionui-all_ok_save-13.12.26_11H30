# Mémo Architecture — 12 · QCM & Évaluation (Liste Unique & Double Mode Résultat)

## 1. Rôle fonctionnel dans le projet E-audit
Cette section correspond à l’entrée **« QCM & Évaluation »** (`AppMainPageId = 'qcm'`). Elle évalue la maîtrise de la formation E-audit grâce à des modules de QCM regroupés dans une **liste unique unifiée** (alignée sur l’ergonomie de l’Examen Blanc CIA) :
- **Vue d’accueil (`QcmView.tsx`)** : présentation des modules (`QCM_MODULES`, `TOTAL_QCM_QUESTIONS`), suivi rapide de progression, et déclenchement du questionnaire plein écran (`QcmHeroOverlay`) avec conservation de l’état des réponses.
- **Overlay d’évaluation (`QcmHeroOverlay.tsx`)** :
  - Navigation à gauche en **liste unique** filtrable par module (`moduleFilter: 'all' | string`) ;
  - Switch **Mode résultat** synchronisé avec Toolbox CIA : **« Immédiatement »** (par défaut pour les QCM, affiche explication et validation à chaque clic) ou **« Plus tard »** (attend la validation finale `onValidateAll` avant de révéler le corrigé), basculable à tout moment par l’utilisateur ;
  - Onglets `Questionnaire` / `Corrigé`, prise de **Note** liée à chaque question (`CiaNoteModal`), barre `PageNavigationTabs` et `ToolsMenuButton`.

---

## 2. Inventaire exact des fichiers du dossier

| Fichier | Origine dans `src/` | Rôle |
|---|---|---|
| `QcmView.tsx` | `src/components/QcmView.tsx` | Vue d’ensemble, gestion de l’état partagé des réponses/corrections, passerelle vers `CiaToolboxContext` et montage de `QcmHeroOverlay` |
| `QcmHeroOverlay.tsx` | `src/components/QcmHeroOverlay.tsx` | Simulateur QCM en liste unique avec switch mode résultat, barre latérale filtrable, corrigé et prise de notes |
| `qcmData.ts` | `src/data/qcmData.ts` | Banque complète `QCM_MODULES` et constante `TOTAL_QCM_QUESTIONS` |

---

## 3. Contrats TypeScript clés

### `QcmViewProps`
```ts
interface QcmViewProps {
  activeModuleIndex: number;
  onSelectModule: (index: number) => void;
  slideOpen: boolean;
  onOpenSlide: (index: number) => void;
  onCloseSlide: () => void;
  onOpenAtelier?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}
```

### `QcmHeroOverlayProps`
```ts
interface QcmHeroOverlayProps {
  isOpen: boolean;
  questions: FlatQcmQuestion[];
  activeTab: QcmTab;
  resultMode: QcmResultMode; // 'immediatement' | 'plus_tard'
  moduleFilter: 'all' | string;
  selectedAnswers: Record<string, number>;
  correctedQuestions: Record<string, boolean>;
  qcmSubmitted: boolean;
  initialQuestionIndex?: number;
  onChangeTab: (tab: QcmTab) => void;
  onChangeResultMode: (mode: QcmResultMode) => void;
  onChangeModuleFilter: (filter: 'all' | string) => void;
  onSelectOption: (question: FlatQcmQuestion, optionIndex: number) => void;
  onCorrectQuestion: (questionId: string) => void;
  onValidateAll: () => void;
  onResetAll: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onClose: () => void;
}
```

---

## 4. Télémétrie, Navigation & Intégration
- **Télémétrie `CiaToolboxContext`** : `QcmView` lit `settings.resultModeQcm`, `settings.recordQcm` et appelle `logQcmAnswer(...)` (ou `setResultModeQcm(...)`) afin que le score alimente directement le `DashboardCiaView` lorsque la collecte QCM est active.
- **Navigation globale** : `nav.goToQcm(moduleIndex?, openSlides?)` (`AppMainPageId = 'qcm'`). `PageNavigationTabs` ouvre par défaut le module 0 en mode overlay (`goToQcm(0, true)`).
- **Intégration dans le projet principal** : copier les 3 fichiers et conserver `CiaToolboxProvider` au-dessus pour la synchronisation du Mode résultat (y compris depuis `ToolsMenuButton`), le chronomètre, les statistiques et la prise de notes.
