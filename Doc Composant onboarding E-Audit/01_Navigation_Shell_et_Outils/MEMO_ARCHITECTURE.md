# Mémo Architecture — 01 · Navigation, Shell Global, Thèmes & Outils

## 1. Rôle fonctionnel dans le projet E-audit
Ce module constitue l’**ossature shell transversale** de l’application de formation et d’onboarding **E-audit learning**. Il assure :
- La chaîne complète des **Providers React** au montage (`main.tsx`) ;
- La mise en page globale à **3 zones** (`App.tsx` : barre latérale sommaire collapsible + zone centrale de cours/vues + panneau droit `KeyInfoSidebar` d’aide-mémoire permanent) ;
- La **navigation inter-sections** (`AppNavigationContext.tsx` + `PageNavigationTabs.tsx`) permettant à l’utilisateur de basculer depuis **n’importe quel écran d’onboarding ou overlay plein écran** vers n’importe quelle autre section ;
- La barre d’**Outils transversale** (`ToolsMenuButton.tsx` + `SwitchSettingsModal.tsx` + `ThemeContext.tsx` + `ThemePickerPopover.tsx`) regroupant E-learning, Gemini Live, Thèmes, Screen Recorder, Toolbox CIA, Chronomètre, Mode résultat, Notes et Product Demo ;
- Les briques communes de présentation des chapitres (`CourseOverviewCard.tsx`, `CourseSlideWindow.tsx`, `ScreenshotViewerModal.tsx`).

---

## 2. Inventaire exact des fichiers du dossier

| Fichier | Origine dans `src/` | Rôle |
|---|---|---|
| `main.tsx` | `src/main.tsx` | Point d’entrée React 19, exposition globale `window.XLSX`, empilement des 6 Providers |
| `App.tsx` | `src/App.tsx` | Orchestrateur d’état global de navigation, sidebar accordéon multi-sections, rendu des vues et montage des overlays |
| `index.css` | `src/index.css` | Tailwind CSS v4 (`@import "tailwindcss";`), variables CSS `--theme-*`, surcharge `.theme-dark` et animation `.eaudit-comet-orbit` |
| `AppNavigationContext.tsx` | `src/contexts/AppNavigationContext.tsx` | Contrat `AppNavigationContextValue`, type `AppMainPageId` et hook `useAppNavigation()` |
| `PageNavigationTabs.tsx` | `src/components/PageNavigationTabs.tsx` | Barre d’onglets locaux + menu déroulant **Navigation** vers les 14 destinations principales |
| `ToolsMenuButton.tsx` | `src/components/ToolsMenuButton.tsx` | Bouton **Outils** + bouton **Plein écran** + badge `REC` + popover multi-sections (E-learning, Live Gemini, Thèmes, Recorder, Toolbox CIA, Notes, Product Demo, Paramètres) |
| `ThemeContext.tsx` | `src/contexts/ThemeContext.tsx` | 11 thèmes (`THEME_DEFINITIONS`) clairs/sombres injectant 26 variables `--theme-*` sur `document.documentElement` |
| `ThemePickerPopover.tsx` | `src/components/ThemePickerPopover.tsx` | Sélecteur autonome de thèmes (`variant?: 'header' \| 'overlay' \| 'sidebar'`) |
| `SwitchSettingsModal.tsx` | `src/components/SwitchSettingsModal.tsx` | Modale de configuration des switchs globaux (défaut au lancement + visibilité à l’écran + preset YouTube épuré + switchs Toolbox CIA) |
| `CourseOverviewCard.tsx` | `src/components/CourseOverviewCard.tsx` | Carte de présentation d’un chapitre du manuel (objectifs, bouton Lecture, bouton Note, validation, sommaire des sections) |
| `CourseSlideWindow.tsx` | `src/components/CourseSlideWindow.tsx` | Fenêtre modale / plein écran de lecture de slides avec sommaire latéral repliable, raccourcis clavier (`Esc`, `←`, `→`), `PageNavigationTabs`, bouton `Note` et `ToolsMenuButton` |
| `KeyInfoSidebar.tsx` | `src/components/KeyInfoSidebar.tsx` | Colonne droite persistante « Informations clés (tous les cours) » + lien PDF Menu Démarrer |
| `ScreenshotViewerModal.tsx` | `src/components/ScreenshotViewerModal.tsx` | Visionneuse Lightbox plein écran (`LightboxAsset`) |
| `screenshotsData.ts` | `src/data/screenshotsData.ts` | Catalogue typé des captures d’écran officielles de la suite E-audit |

---

## 3. Arbre des composants & contrats TypeScript clés

### 3.1 Empilement des Providers (`main.tsx`)
L’ordre d’imbrication est impératif (certaines dépendances consomment les contextes parents) :
```tsx
<ThemeProvider>
  <ScreenRecorderProvider>
    <CiaToolboxProvider>
      <AtelierProvider>
        <GeminiLiveProvider>
          <ProductDemoProvider>
            <App />
          </ProductDemoProvider>
        </GeminiLiveProvider>
      </AtelierProvider>
    </CiaToolboxProvider>
  </ScreenRecorderProvider>
</ThemeProvider>
```
Note : `App.tsx` fournit ensuite `<AppNavigationContext.Provider value={navigationContextValue}>` autour de tout l’arbre applicatif, rendant `useAppNavigation()` disponible dans toutes les vues, overlays et modales (`CiaNoteModal`, `ToolsMenuButton`, `PageNavigationTabs`).

### 3.2 `PageNavigationTabs` (`PageNavigationTabs.tsx`)
```ts
export interface PageTabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  active?: boolean;
  onClick?: () => void;
}

interface PageNavigationTabsProps {
  tabs: PageTabItem[];
  variant?: 'overlay' | 'default'; // 'overlay' = thème sombre cockpit (#1e1e1e / #ec4899), 'default' = clair (#8B0000)
  compact?: boolean;
  alignMenu?: 'left' | 'right';
}
```

### 3.3 `ToolsMenuButton` (`ToolsMenuButton.tsx`)
```ts
export interface ToolsElearningConfig {
  enabled: boolean;
  onToggle: () => void;
  autoAdvance?: boolean;
  onToggleAutoAdvance?: () => void;
  showTranscript?: boolean;
  onToggleTranscript?: () => void;
  hideAutoSwitch?: boolean;
}

interface ToolsMenuButtonProps {
  variant?: 'default' | 'overlay';
  compact?: boolean;
  showRecBadge?: boolean;
  showFullscreenButton?: boolean;
  label?: string;
  elearning?: ToolsElearningConfig;
}
```

### 3.4 `CourseOverviewCard` & `CourseSlideWindow`
- `CourseOverviewCardProps`: `chapterId`, `previewImage`, `previewAlt`, `isCompleted?`, `defaultSlideIndex?`, `onToggleComplete?`, `onOpenCourse(slideIndex?)`, `onSelectChapter?`.
- `CourseSlideWindowProps`: `isOpen`, `chapterNumber`, `chapterTitle`, `slides: CourseSlideItem[]`, `activeSlideIndex`, `onChangeSlide`, `onClose`, `nextChapterLabel?`, `onGoNextChapter?`, `softwareShortcuts?: SlideSoftwareShortcut[]`, `chapterId`, `isCompleted`, `onMarkCompleted`, `badgeText?`, `toolsElearning?`.
- `CourseSlideItem` accepte `wideContent?: boolean`, `compactHeader?: boolean`, `keepMounted?: boolean` (utilisé notamment pour garder l’Atelier Pratique monté entre deux changements de slide).

### 3.5 `ThemeContext` (`ThemeContext.tsx`)
Expose `ThemeId` (11 thèmes : `'normal'`, `'bordeaux'`, `'clair'`, `'claire'`, `'gris-clair'`, `'gris-moyen'`, `'marron'`, `'sombre'`, `'gris-fonce'`, `'noir'`, `'noir-fonce'`), `polarity: 'light' | 'dark'`, `setThemeId`, `togglePolarity`, `themes`.
Lorsque `polarity === 'dark'`, applique `.theme-dark` sur `<html>` et met à jour 26 variables CSS (`--theme-bg`, `--theme-surface`, `--theme-accent`, etc.).
Les overlays forcés sombres qui doivent conserver le mode clair quand le thème utilisateur est clair ajoutent `.theme-light-overlay` pour neutraliser les surcharges génériques.

---

## 4. Clés de persistance (`localStorage`) & sélecteurs `data-demo-id`

### Clés `localStorage`
- `eaudit_training_completed_chapters_v1` (`App.tsx`) : tableau JSON des `ChapterId` validés par l’apprenant.
- `eaudit_ui_theme_v2` & `eaudit_ui_theme_v1` (`ThemeContext.tsx`) : ID du thème actif et polarité héritée.
- `eaudit_slide_sommaire_collapsed_v1` (`CourseSlideWindow.tsx`) : `'1' | '0'`, mémorise l’état replié de la colonne de gauche dans la fenêtre de slides.
- `eaudit_switch_settings_v2` (`ScreenRecorderContext.tsx` / `SwitchSettingsModal.tsx`) : configuration par défaut et visibilité des 6 switchs.

### Sélecteurs `data-demo-id` (utilisés par le Product Demo Tour)
- `comp-header-nav` : conteneur `tablist` de `PageNavigationTabs`.
- `sub-nav-tab-active` : onglet actif dans `PageNavigationTabs`.
- `btn-nav-dropdown` : bouton déroulant `Navigation`.
- `comp-tools-bar` : conteneur principal de `ToolsMenuButton`.
- `sub-tools-popover` : menu popover d’outils ouvert.
- `btn-fullscreen-normal` : bouton Plein écran / Normal.
- `comp-course-slide-window` : fenêtre principale de `CourseSlideWindow`.
- `btn-fermer-fenetre` : bouton Fermer de `CourseSlideWindow`.
- `comp-keyinfo-sidebar` : panneau droit `KeyInfoSidebar`.

---

## 5. Dépendances npm & Assets requis
- **Dépendances npm** : `react`, `react-dom`, `lucide-react`, `xlsx` (exposé sur `window.XLSX` dans `main.tsx` pour `menu.js`), `tailwindcss` + `@tailwindcss/vite`.
- **Assets `public/`** :
  - `/assets/aistudio/Guide_menu_demarrer_V1_935e024d.pdf` (lien direct dans `KeyInfoSidebar.tsx`) ;
  - Captures référencées dans `screenshotsData.ts` sous `/assets/...` et `/assets/aistudio/...`.

---

## 6. Guide d’intégration dans le projet principal E-audit
1. **Conserver l’ordre des Providers** de `main.tsx` autour de la racine du module onboarding/formation (ou fusionner avec le routeur du projet principal).
2. **Brancher `AppNavigationContext`** : si le projet principal utilise React Router ou un store global, deux options existent :
   - **Option A (Recommandée — zéro refactor des vues)** : conserver `AppNavigationContext.Provider` en mappant ses méthodes (`openHeroTab`, `goToChapter`, `goToExamenCia`, etc.) vers le routeur ou l’état du projet hôte. Tous les composants d’onboarding (`PageNavigationTabs`, `ToolsMenuButton`, `CiaNoteModal`) continueront à fonctionner à l’identique.
   - **Option B (Intégration par routes)** : associer chaque valeur de `AppMainPageId` à une route URL dédiée et synchroniser `currentPageId` via `useLocation()`.
3. **Importer `index.css`** (ou copier les blocs `@layer base` / `.theme-dark` / `@keyframes eaudit-comet-orbit`) dans le CSS global du projet principal afin de préserver les thèmes dynamiques et les styles d’overlays.
4. **Monter les modales transversales une seule fois** à la racine de `App.tsx` : `<ScreenshotViewerModal />`, `<PageHeroOverlay />`, `<ProductDemoOverlay />`, `<SwitchSettingsModal />`, `<YouTubeLibraryModal />`, `<CiaNoteModal />`, `<GeminiLiveDock />`.
