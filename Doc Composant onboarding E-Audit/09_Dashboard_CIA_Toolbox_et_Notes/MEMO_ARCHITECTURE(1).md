# Mémo Architecture — 09 · Dashboard CIA, Toolbox Télémétrie & Carnet de Notes

## 1. Rôle fonctionnel dans le projet E-audit
Ce dossier regroupe le **système d’analytique pédagogique CIA et de prise de notes structurée** :
1. **`CiaToolboxContext.tsx`** : moteur central de télémétrie et de préférences utilisateur. Il enregistre en continu :
   - Les lectures de **Cours** (`CiaCoursSessionLog`) ;
   - Les réponses aux **QCM** (`CiaQcmSessionLog`) ;
   - Les sessions d’**Examen Blanc** (`CiaExamenBlancSessionLog`, avec suivi individuel par session `#1`, `#2`... et drapeau `includedInStats`) ;
   - Le **Chronomètre de révision** (`CiaChronoSessionLog`) ;
   - Les **Notes personnelles** (`CiaUserNote`) rattachées à un cours, un QCM, un examen blanc ou créées librement ;
   - Les réglages globaux Toolbox CIA (`ToolboxCiaSettings` : capteurs on/off, `resultModeQcm`, `resultModeExamenBlanc`, options E-learning audio CIA).
2. **`DashboardCiaView.tsx` & `DashboardCiaCharts.tsx`** : tableau de bord analytique plein écran (`data-demo-id="page-dashboard-cia"`) propulsé par **Recharts** (Donut statut, BarChart sections) et **D3.js** (Matrice thermique Section × Statut et graphe Chronomètre/Cadence vs seuil officiel 72 s/Q), avec sélecteur de vue **Performances globales vs Session par session**, filtrage croisé interactif et exports **CSV / JSON**.
3. **`DashboardCiaDescriptiveStatsModal.tsx`** : page/modale coulissante **« Statistique descriptive · Dashboard Pilotage CIA »** (7 étapes guidées expliquant chaque graphique, KPI, seuil 600/750 et valeurs possibles avec aperçu temps réel des graphiques).
4. **`DashboardCiaSettingsModal.tsx`** : panneau **Paramètres** permettant à l’utilisateur de cocher/décocher individuellement les **8 widgets** affichés dans le Dashboard final (`kpiBandeau`, `filterBar`, `donutStatut`, `matrixSection`, `barSections`, `chronoCadence`, `tableSectionProgress`, `tableChapterPortfolio`).
5. **`NotesView.tsx` & `CiaNoteModal.tsx`** : modale d’ajout/édition rapide de notes accessible depuis tous les cours/QCM/Toolbox, et page dédiée **« Mes Notes »** permettant de consulter toutes ses notes en intégralité ou filtrées par **Nature, Partie, Section, Chapitre, Titre, Tag et recherche texte**, avec export Markdown/JSON.

---

## 2. Inventaire exact des fichiers du dossier

| Fichier | Origine dans `src/` | Rôle |
|---|---|---|
| `CiaToolboxContext.tsx` | `src/contexts/CiaToolboxContext.tsx` | Contexte télémétrie, chronomètre, notes, mode résultat & E-learning audio CIA |
| `DashboardCiaView.tsx` | `src/components/DashboardCiaView.tsx` | Tableau de bord CIA complet (KPI, filtres, graphiques, sessions individuelles, exports) |
| `DashboardCiaCharts.tsx` | `src/components/DashboardCiaCharts.tsx` | Composants graphiques Recharts & D3 (`D3ChronoCadenceChart`, `DashboardChartTooltip`, helpers) |
| `DashboardCiaDescriptiveStatsModal.tsx` | `src/components/DashboardCiaDescriptiveStatsModal.tsx` | Guide interactif coulissant de statistique descriptive des 7 blocs du Dashboard CIA |
| `DashboardCiaSettingsModal.tsx` | `src/components/DashboardCiaSettingsModal.tsx` | Modale Paramètres d’affichage des 8 widgets du Dashboard |
| `NotesView.tsx` | `src/components/NotesView.tsx` | Page complète de consultation et filtrage hiérarchique des notes |
| `CiaNoteModal.tsx` | `src/components/CiaNoteModal.tsx` | Modale de saisie/édition de note liée au contexte courant (Cours, QCM, Examen Blanc, Libre) |

---

## 3. Contrats TypeScript clés

### `ToolboxCiaSettings` (`CiaToolboxContext.tsx`)
```ts
export interface ToolboxCiaSettings {
  recordCours: boolean;
  recordQcm: boolean;
  recordExamenBlanc: boolean;
  recordChronometre: boolean;
  resultModeQcm: 'immediatement' | 'plus_tard';     // défaut: 'immediatement'
  resultModeExamenBlanc: 'immediatement' | 'plus_tard'; // défaut: 'plus_tard'
  elearningAudioCia: boolean;
  elearningAutoAdvanceCia: boolean;
  elearningTranscriptCia: boolean;
  elearningMediaModeCia: 'audio' | 'video';
}
```

### `CiaUserNote` & `openNoteComposer`
```ts
export interface CiaNoteComposerContext {
  sourceType: 'cours' | 'qcm' | 'examen-blanc' | 'libre';
  itemId?: string;
  itemCode?: string;
  partie: string;
  section: string;
  chapitre: string;
  titre: string;
  editingNoteId?: string;
}
```

### `DashboardCiaWidgetKey` (`DashboardCiaSettingsModal.tsx`)
Union des 8 clés configurables : `'kpiBandeau' | 'filterBar' | 'donutStatut' | 'matrixSection' | 'barSections' | 'chronoCadence' | 'tableSectionProgress' | 'tableChapterPortfolio'`.

---

## 4. Clés `localStorage` & Dépendances npm

### Clés `localStorage`
- `eaudit_toolbox_cia_settings_v1` (`CiaToolboxContext.tsx`)
- `eaudit_toolbox_cia_telemetry_v1` (`CiaToolboxContext.tsx`)
- `eaudit_toolbox_cia_notes_v1` (`CiaToolboxContext.tsx`)
- `eaudit-dashboard-cia-visible-widgets-v1` (`DashboardCiaView.tsx`)

### Dépendances npm
- `recharts`, `d3`, `@types/d3`, `lucide-react`.

---

## 5. Guide d’intégration dans le projet principal E-audit
1. Monter `<CiaToolboxProvider>` près de la racine (sous `ScreenRecorderProvider` et au-dessus de `App`).
2. Monter `<CiaNoteModal />` globalement dans le shell principal pour que n’importe quel bouton **Note** (dans `CourseOverviewCard`, `CourseSlideWindow`, `ToolsMenuButton`, `ExamenCiaView`, `ExamenBlancCiaHeroOverlay`, `QcmHeroOverlay`) puisse ouvrir le compositeur contextuel sans prop drilling.
3. Exposer `nav.goToDashboardCia()` (`AppMainPageId = 'dashboard-cia'`) et `nav.goToNotes()` (`AppMainPageId = 'notes'`) dans `AppNavigationContext`. Dans `App.tsx`, lorsque `dashboardCiaMode === true`, le Dashboard est rendu en plein écran à la place du layout 3 colonnes et intègre `<PageNavigationTabs>` dans sa barre supérieure.
4. Si le projet principal souhaite synchroniser les notes et statistiques CIA entre appareils dans le futur, il suffit de remplacer les effets `localStorage` de `CiaToolboxContext.tsx` par des appels API/Firestore tout en conservant exactement le même contrat `useCiaToolbox()`.
