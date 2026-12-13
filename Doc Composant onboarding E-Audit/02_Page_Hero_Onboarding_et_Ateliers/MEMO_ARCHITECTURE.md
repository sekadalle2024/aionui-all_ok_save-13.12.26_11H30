# Mémo Architecture — 02 · Page Hero Onboarding, E-learning & Ateliers

## 1. Rôle fonctionnel dans le projet E-audit
Ce dossier regroupe la **porte d’entrée onboarding plein écran** (`PageHeroOverlay.tsx`), lancée par défaut au démarrage (`heroOpen = true` dans `App.tsx`) et accessible depuis n’importe quel écran via `nav.openHeroTab(...)`. Elle propose **3 onglets intégrés** dans un cockpit immersif :
1. **Présentation (`presentation`)** : carrousel de 5 slides présentant les logiciels de la suite **E-audit**, enrichi d’un lecteur **E-learning audio synchronisé avec défilement automatique** (`ElearningAudioBar.tsx` + `useSlideAudioPlayer.ts`) et d’un tiroir **Explorateur des 14 étapes de mission** (`MissionStepDataView.tsx` + `missionSteps/`) avec données comptables OHADA interactives et lecture audio étape par étape.
2. **Atelier Live (`atelier-live`)** : espace interactif (`HeroAtelierWorkspace.tsx`) piloté par `AtelierContext` et `menu.js` (`atelierTemplatesBridge.ts`), affichant en direct les tables de mission (Lead Balance, Rapports, Programme de contrôle), le **menu contextuel unifié** (`AtelierTemplateContextMenu.tsx`), le mode **Database / RAG Pinecone** et le curseur MCP.
3. **Atelier pratique (`atelier-pratique`)** : console d’exécution de commandes réelle connectée au composant `CommandExecutionView.tsx` (du dossier `06_Atelier_Pratique_et_Execution_N8N`) et aux 14 commandes de `MISSION_STEP_DATA_MAP`.

---

## 2. Inventaire exact des fichiers du dossier

| Fichier | Origine dans `src/` | Rôle |
|---|---|---|
| `PageHeroOverlay.tsx` | `src/components/PageHeroOverlay.tsx` | Cockpit plein écran à 3 onglets (`presentation`, `atelier-live`, `atelier-pratique`) + tiroir Explorateur 14 étapes |
| `HeroAtelierWorkspace.tsx` | `src/components/atelier/HeroAtelierWorkspace.tsx` | Espace Atelier Live avec sélection Menu Démarrer, affichage des tables live, menu contextuel unifié et RAG |
| `AtelierTemplateContextMenu.tsx` | `src/components/atelier/AtelierTemplateContextMenu.tsx` | Menu contextuel flottant « Templates & Actions » déclenché par clic droit ou bouton sur les tables |
| `ElearningAudioBar.tsx` | `src/components/ElearningAudioBar.tsx` | Lecteur audio fixe E-learning (Play/Pause, progression, toggle défilement auto, script texte) |
| `MissionStepDataView.tsx` | `src/components/MissionStepDataView.tsx` | Rendu structuré des données comptables/audit pour les 14 étapes de mission |
| `heroSlidesData.ts` | `src/data/heroSlidesData.ts` | Données des 5 slides Hero + étapes de l’explorateur de mission associées |
| `elearningData.ts` | `src/data/elearningData.ts` | Mapping des fichiers audio WAV `/audio/page-hero/*.wav` et `/audio/logiciels/*.wav` + scripts textes |
| `missionStepData.ts` | `src/data/missionStepData.ts` | Index agrégé `MISSION_STEP_DATA_MAP` |
| `missionSteps/*` | `src/data/missionSteps/` | Modules de données par phase (Planification, Exécution, Finalisation) |
| `useSlideAudioPlayer.ts` | `src/hooks/useSlideAudioPlayer.ts` | Hook audio multi-pistes gérant lecture HTMLAudioElement, enregistrement dans `audioTap`, avance auto en fin de piste |
| `atelierTemplatesBridge.ts` | `src/utils/atelierTemplatesBridge.ts` | Pont bidirectionnel entre React (`AtelierContext` / `HeroAtelierWorkspace`) et le script hérité `/public/scripts/menu.js` (import/export Word, Excel, suppression tables) |

---

## 3. Contrats TypeScript & API des composants

### 3.1 `PageHeroOverlay`
```ts
export type HeroTab = 'presentation' | 'atelier-live' | 'atelier-pratique';

export interface HeroNavigationRequest {
  slideIndex: number;
  openExplorer: boolean;
  stepIndex?: number;
  initialTab?: HeroTab;
  nonce: number; // Permet de re-déclencher la navigation même vers le même index
}

interface PageHeroOverlayProps {
  isOpen: boolean;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onClose: () => void;
  navigationRequest?: HeroNavigationRequest | null;
  onTabChange?: (tab: HeroTab) => void;
}
```
Note importante : le champ `nonce` permet à `App.tsx` ou à `ProductDemoContext` d’ouvrir à nouveau la même slide ou le même onglet même si l’index n’a pas changé.

### 3.2 `HeroAtelierWorkspace`
```ts
interface HeroAtelierWorkspaceProps {
  onBackToPresentation: () => void;
  onCloseHero: () => void;
}
```

### 3.3 `useSlideAudioPlayer` (`src/hooks/useSlideAudioPlayer.ts`)
Prend la piste courante (`SlideAudioTrack`: `id`, `audioUrl`, `title`, `transcript`) et les booléens `enabled`, `autoAdvance`, `onAutoAdvance`. Enregistre automatiquement l’élément `<audio>` via `audioTap` pour qu’il soit mixé dans l’enregistreur vidéo `ScreenRecorderContext`.

---

## 4. Contextes, événements custom & sélecteurs `data-demo-id`

### Contextes consommés
- `useAtelier()` (`AtelierContext`) : état de l’Atelier Live, tables, curseur, RAG.
- `useScreenRecorder()` : `isFullscreen`, `toggleFullscreenManual`, `applyAutoFullscreenForView`, `registerFullscreenHost`, `updateRecordingContext`, `switchSettings`.
- `useAppNavigation()` (via `PageNavigationTabs`) : changement d’onglet ou saut vers une autre section principale.

### Événements DOM / Window
- `eaudit:hero-mcp-command` (écouté dans `PageHeroOverlay`) : permet à **Gemini Live** (via l’outil MCP `hero_control` ou `elearning_control`) de changer de slide, d’onglet, d’ouvrir l’explorateur ou de lancer l’audio.
- `eaudit:switch-to-template-menu` : bascule entre le menu contextuel JS (`menu.js`) et `AtelierTemplateContextMenu.tsx`.

### Sélecteurs `data-demo-id`
- `comp-hero-carousel` : carrousel de slides de présentation.
- `page-hero-atelier-live` : conteneur de l’onglet Atelier Live.
- `page-hero-atelier-pratique` : conteneur de l’onglet Atelier Pratique.
- `sub-elearning-bar` : barre audio `ElearningAudioBar`.
- `btn-fermer-fenetre` : bouton Fermer de la barre supérieure Hero.
- `spec-menu-demarrer`, `wf-database-rag`, `spec-zone-saisie`, `spec-context-unifie` : éléments cibles des étapes démo dans `HeroAtelierWorkspace` et `AtelierTemplateContextMenu`.

---

## 5. Assets `public/` & scripts requis
- **Images carrousel Hero** : `/assets/hero/slide_1_eaudit_pro.jpg` à `slide_5_*` (définis dans `heroSlidesData.ts`).
- **Audio WAV E-learning Page Hero** :
  - `/audio/page-hero/E-audit pro.wav`
  - `/audio/page-hero/E-revision.wav`
  - `/audio/page-hero/E-contrôle.wav`
  - `/audio/page-hero/E-cartographie - E-audit plan.wav`
  - `/audio/page-hero/E-CIA exam.wav`
- **Audio WAV Explorateur & Logiciels** : `/audio/logiciels/*.wav` (`E-audit Pro.wav`, `E-Audit Révision.wav`, `E-Contrôle.wav`, `E-Cartographie.wav`, `E-CIA Exam.wav`, `E-Audit Plan.wav`).
- **Script externe hérité** (si `HeroAtelierWorkspace` utilise `window.contextualMenuManager`) : s’assurer que `/public/scripts/menu.js` est chargé dans `index.html` et que `window.XLSX` est initialisé.

---

## 6. Intégration dans le projet principal E-audit
1. **Dépendances inter-dossiers** : `PageHeroOverlay.tsx` importe `CommandExecutionView` (dossier `06_Atelier_Pratique_et_Execution_N8N`), `PageNavigationTabs` et `ToolsMenuButton` (dossier `01`). Copier les 3 dossiers ou adapter les chemins d’import.
2. **Montage conditionnel** : dans le shell principal, monter `<PageHeroOverlay isOpen={heroOpen} ... />` au niveau racine (`z-50`). Lorsque l’utilisateur sélectionne une destination dans `PageNavigationTabs` depuis la Page Hero, `nav.openHeroTab(...)` met à jour `heroTab` si on reste dans Hero, tandis que tout autre `nav.goTo*` passe `heroOpen` à `false` et active la section cible.
3. **Capture vidéo & plein écran** : `PageHeroOverlay` appelle `registerFullscreenHost(overlayRef.current)` à l’ouverture et `updateRecordingContext('Page Hero', ...)` à chaque changement d’onglet/slide pour classer automatiquement les vidéos enregistrées.
