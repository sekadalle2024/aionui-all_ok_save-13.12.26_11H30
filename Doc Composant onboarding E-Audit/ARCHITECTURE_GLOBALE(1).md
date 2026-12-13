# Architecture Globale — Kit d’Intégration Onboarding & Formation E-audit

Ce document décrit l’**architecture globale** de l’application **E-audit learning** afin qu’un agent de code ou un développeur puisse intégrer proprement tout ou partie des **13 sous-dossiers** dans le **projet principal E-audit**.

Il explique en particulier **comment fonctionne le passage fluide d’une section à une autre grâce au composant de navigation (`PageNavigationTabs` + `AppNavigationContext`)** affiché dans toutes les sections et fenêtres d’onboarding.

---

## 1. Vue d’ensemble de l’architecture Shell & Providers

L’application est une SPA React 19 + TypeScript + Tailwind CSS v4 (Vite) adossée à un serveur Node/Express + WebSocket (`server.ts`).

### 1.1 Hiérarchie obligatoire des Providers (`main.tsx`)
Chaque sous-module d’onboarding s’appuie sur des contextes transversaux. Leur ordre d’imbrication au point d’entrée doit être respecté :

```text
<ThemeProvider>                     ──► 11 thèmes clairs/sombres (--theme-* sur <html>)
  <ScreenRecorderProvider>          ──► Capture vidéo Studio/OS + Plein écran + SwitchSettings
    <CiaToolboxProvider>            ──► Télémétrie CIA, Chrono, Mode résultat, Notes, E-learning CIA
      <AtelierProvider>             ──► État Atelier Live, tables, menu contextuel, RAG Pinecone
        <GeminiLiveProvider>        ──► WebSocket /api/gemini-live + micro PCM + vision DOM + MCP
          <ProductDemoProvider>     ──► Tour guidé spotlight sur [data-demo-id] + navigation auto
            <App />                 ──► Fournit <AppNavigationContext.Provider> + Shell & Vues
          </ProductDemoProvider>
        </GeminiLiveProvider>
      </AtelierProvider>
    </CiaToolboxProvider>
  </ScreenRecorderProvider>
</ThemeProvider>
```

> **Pourquoi cet ordre ?** `GeminiLiveProvider` appelle `useScreenRecorder()`, `ProductDemoOverlay` cible des nœuds montés dans `App`, et `CiaNoteModal` / `ToolsMenuButton` consomment à la fois `useCiaToolbox()` et `useAppNavigation()`.

### 1.2 Architecture visuelle de `App.tsx` (Layout 3 zones + Overlays plein écran)
Hors Dashboard CIA (qui prend 100 % du viewport quand `dashboardCiaMode === true`), `App.tsx` s’organise en :
1. **Header Sticky (`z-30`)** : logo + titre, `<PageNavigationTabs variant="default" />`, bouton **Product Demo**, `<ToolsMenuButton variant="default" />`, et bouton menu mobile.
2. **Corps principal à 3 colonnes** (`lg:grid-cols-12`) :
   - **Gauche (Barre latérale Sommaire, collapsible)** : accordéons multi-sections (*Interface Logicielle*, *Sommaire Formation*, *Logiciels Suite E-audit*, *E-CIA EXAM*, *Études de cas*, *Manuel FAQ*, *QCM & Évaluation*, *Mes Notes*) + barre de progression des chapitres ;
   - **Centre (Zone active)** : rend la vue correspondant au drapeau actif (`SommaireView`, `SuiteView`, `DemarrerView`, `CommandesView`, `ParcoursView`, `RevisionView`, `AllerPlusLoinView`, `AtelierView`, `SoftwareDetailView`, `InterfaceView`, `ExamenCiaView`, `ExamenBlancCiaView`, `EtudeCasView`, `FaqView`, `QcmView`, `NotesView`) ;
   - **Droite (`KeyInfoSidebar`)** : mémo permanent des règles d’or E-audit + lien PDF Menu Démarrer (`hidden xl:block`).
3. **Couche Overlays & Modales racine** (montées en haut niveau par-dessus le shell) :
   - `PageHeroOverlay` (`z-50`) : porte d’entrée onboarding (`Présentation`, `Atelier Live`, `Atelier pratique`) ;
   - Overlays spécialisés : `CourseSlideWindow`, `ExamenCiaHeroOverlay`, `ExamenBlancCiaHeroOverlay`, `EtudeCasHeroOverlay`, `FaqHeroOverlay`, `QcmHeroOverlay` ;
   - Modales/Docks transversaux : `ScreenshotViewerModal`, `ProductDemoOverlay`, `SwitchSettingsModal`, `YouTubeLibraryModal`, `CiaNoteModal`, `GeminiLiveDock`.

---

## 2. Système de Navigation Inter-Sections (`PageNavigationTabs` + `AppNavigationContext`)

### 2.1 Problème résolu
Les parcours d’onboarding et d’apprentissage E-audit s’affichent souvent dans des **cockpits plein écran** (*Page Hero*, *Simulateur Examen Blanc*, *QCM liste unique*, *Slides de cours*, *Dashboard CIA*, *Vidéos CIA*, *Études de cas*, *FAQ*). Sans navigation unifiée, l’utilisateur devrait fermer son overlay courant, revenir à l’accueil puis ouvrir une autre section.

Le couple **`AppNavigationContext` + `PageNavigationTabs`** résout ce problème en injectant dans **chaque section et chaque en-tête d’overlay** :
- Les **onglets locaux** propres à l’écran affiché (ex. *Présentation / Atelier Live / Atelier pratique* dans Page Hero, ou *Questionnaire / Corrigé* dans QCM) ;
- Un bouton déroulant universel **`Navigation`** ouvrant la liste des **14 destinations principales** de l’application, avec indication visuelle de la page courante (`currentPageId`) et saut direct en 1 clic.

### 2.2 Contrat du Contexte (`src/contexts/AppNavigationContext.tsx`)

```ts
export type AppMainPageId =
  | 'hero-presentation'
  | 'hero-atelier-live'
  | 'hero-atelier-pratique'
  | 'sommaire'
  | 'interface'
  | 'examen-cia-statique'
  | 'examen-cia-dynamique'
  | 'examen-cia-video-login'
  | 'examen-blanc-cia'
  | 'dashboard-cia'
  | 'etude-cas'
  | 'faq'
  | 'qcm'
  | 'notes'
  | `chapter:${ChapterId}`
  | `software:${SoftwareId}`;

export interface AppNavigationContextValue {
  currentPageId: AppMainPageId;
  currentPageLabel: string;
  openHeroTab: (tab: 'presentation' | 'atelier-live' | 'atelier-pratique') => void;
  goToChapter: (id: ChapterId, initialSlideIndex?: number) => void;
  goToSoftware: (id: SoftwareId) => void;
  goToInterface: (initialSlideIndex?: number) => void;
  goToExamenCia: (
    subMode?: CiaSubMode,
    openSlides?: boolean,
    staticSection?: CiaStaticSection
  ) => void;
  goToExamenBlancCia: (openSlides?: boolean) => void;
  goToDashboardCia: () => void;
  goToEtudeCas: (openSlides?: boolean) => void;
  goToFaq: (openSlides?: boolean) => void;
  goToQcm: (moduleIndex?: number, openSlides?: boolean) => void;
  goToNotes: () => void;
}
```

> **Note de résilience** : `useAppNavigation()` retourne `AppNavigationContextValue | null`. Ainsi, même si un composant est prévisualisé isolément sans `AppNavigationContext.Provider`, `PageNavigationTabs` rend simplement les onglets locaux sans planter et masque le menu déroulant `Navigation`.

### 2.3 Mécanique interne de transition dans `App.tsx`
1. **Calcul de `currentPageId`** : `App.tsx` déduit dynamiquement `currentPageId` et `currentPageLabel` selon la priorité d’affichage (`heroOpen` > `interfaceMode` > `examenBlancCiaMode` > `dashboardCiaMode` > `examenCiaMode` > `etudeCasMode` > `faqMode` > `qcmMode` > `notesMode` > `selectedSoftwareId` > `activeChapter`).
2. **Transitions atomiques sans états zombies** :
   - Pour aller vers **Hero** (`openHeroTab(tab)`) : met à jour `heroActiveTab`, émet un nouveau `heroNavRequest` avec un `nonce` unique (pour réinitialiser/ouvrir l’onglet même si l’utilisateur était déjà dans Hero) et passe `heroOpen = true`.
   - Pour aller vers **n’importe quelle autre section** (`goToChapter`, `goToInterface`, `goToExamenCia`, `goToExamenBlancCia`, `goToDashboardCia`, `goToEtudeCas`, `goToFaq`, `goToQcm`, `goToNotes`, `goToSoftware`) :
     1. Passe systématiquement `setHeroOpen(false)` (ferme automatiquement la Page Hero si le clic provenait de `PageHeroOverlay`) ;
     2. Active le mode cible à `true` et remet tous les autres drapeaux de mode à `false` ;
     3. Ouvre la section correspondante dans la barre latérale (`openSidebarSections`) ;
     4. Fixe `slideOpen` (ex. `true` pour ouvrir directement le simulateur plein écran depuis le menu Navigation sur *Examen Blanc*, *Études de cas*, *FAQ*, *QCM*, *E-CIA Statique*) ;
     5. Ferme le menu mobile et remonte le scroll (`window.scrollTo({ top: 0, behavior: 'smooth' })`).

### 2.4 Le composant UI `PageNavigationTabs.tsx`
`PageNavigationTabs` accepte 4 props :
- `tabs: PageTabItem[]` : onglets contextuels propres à la vue courante ;
- `variant?: 'overlay' | 'default'` :
  - `'overlay'` (défaut) : palette sombre cockpit (`bg-[#1e1e1e]`, accent `#ec4899`) pour `PageHeroOverlay`, `ExamenCiaHeroOverlay`, `ExamenBlancCiaHeroOverlay`, `EtudeCasHeroOverlay`, `FaqHeroOverlay`, `QcmHeroOverlay`, `DashboardCiaView` ;
  - `'default'` : palette claire (`bg-slate-100` / `bg-white`, accent `#8B0000`, adaptée automatiquement en dark via `.theme-dark`) pour le header sticky de `App.tsx`, `CourseSlideWindow`, `NotesView`, `ExamenCiaView` (onglet Vidéos Login) ;
- `compact?: boolean` : taille réduite pour les en-têtes denses ;
- `alignMenu?: 'left' | 'right'` : ancrage du menu déroulant pour éviter tout débordement hors écran (ex. `'right'` dans `CourseSlideWindow` et `DashboardCiaView`).

### 2.5 Catalogue des 14 destinations du menu déroulant `Navigation`

| `AppMainPageId` | Libellé dans le menu | Action déclenchée |
|---|---|---|
| `hero-presentation` | Page Hero · Présentation | `nav.openHeroTab('presentation')` |
| `hero-atelier-live` | Atelier Live | `nav.openHeroTab('atelier-live')` |
| `hero-atelier-pratique` | Atelier pratique | `nav.openHeroTab('atelier-pratique')` |
| `sommaire` | Accueil & Sommaire | `nav.goToChapter('sommaire')` |
| `interface` | Guide Interface | `nav.goToInterface()` |
| `examen-cia-statique` | E-CIA EXAM · Statique | `nav.goToExamenCia('statique', true)` |
| `examen-cia-dynamique` | E-CIA EXAM · Dynamique | `nav.goToExamenCia('dynamique', false)` |
| `examen-cia-video-login` | E-CIA EXAM · Vidéos (Page Login) | `nav.goToExamenCia('statique', false, 'video-login')` |
| `examen-blanc-cia` | Examen Blanc CIA | `nav.goToExamenBlancCia(true)` |
| `dashboard-cia` | Dashboard CIA & Toolbox | `nav.goToDashboardCia()` |
| `etude-cas` | Études de cas · Commandes | `nav.goToEtudeCas(true)` |
| `faq` | Manuel FAQ (Top 100) | `nav.goToFaq(true)` |
| `qcm` | QCM & Évaluation | `nav.goToQcm(0, true)` |
| `notes` | Mes Notes | `nav.goToNotes()` |

---

## 3. Autres passerelles de navigation transversales

En complément de `PageNavigationTabs`, 3 autres mécanismes déclenchent des changements de section :
1. **Product Demo Tour (`ProductDemoContext.registerNavigateHandler`)** : `App.tsx` expose `dispatchDemoNavigation(target: DemoNavigationTarget)`. Avant d’afficher le spotlight sur un `[data-demo-id]`, `ProductDemoContext` appelle le handler pour naviguer automatiquement vers la section cible (`hero`, `chapter`, `software`, `interface`, `examen-cia`, `etude-cas`, `faq`, `qcm`).
2. **ToolsMenuButton & CiaNoteModal (`useAppNavigation()`)** : depuis n’importe quel écran, le bouton *Outils → Toolbox CIA → Mes Notes / Dashboard CIA* ou le bouton *Page Notes* de `CiaNoteModal` appelle directement `nav.goToNotes()` ou `nav.goToDashboardCia()`.
3. **Gemini Live MCP (`eaudit:hero-mcp-command` & `eaudit:mcp-ui-dispatch`)** : l’assistant vocal Gemini Live peut ouvrir les onglets Hero, l’Explorateur de mission ou déclencher l’E-learning audio via WebSocket MCP.

---

## 4. Stratégie d’intégration dans le projet principal E-audit

### Scénario 1 : Le projet principal utilise React Router (ou équivalent)
1. Conserver **`AppNavigationContext.Provider`** autour des pages d’onboarding importées.
2. Remplacer les `set*Mode(...)` de `App.tsx` par vos appels `navigate('/formation/...')` (ou mise à jour de votre store global).
3. Calculer `currentPageId` à partir de l’URL ou du store actif.
4. **Résultat** : `PageNavigationTabs`, `ToolsMenuButton`, `CiaNoteModal`, `PageHeroOverlay`, `ExamenCiaView`, `ExamenBlancCiaView`, `DashboardCiaView`, `NotesView`, `CourseSlideWindow`, `QcmView`, `EtudeCasView` et `FaqView` fonctionnent **sans modifier une seule ligne à l’intérieur des composants**.

### Scénario 2 : Intégration dans un espace dédié (modale ou sous-application)
1. Importer directement `App.tsx` (renommé par ex. `OnboardingPortal.tsx`) avec la pile de Providers de `main.tsx`.
2. L’utilisateur dispose immédiatement du shell autonome complet avec barre latérale, Page Hero d’onboarding et navigation croisée.

### Remarques importantes lors de la copie des fichiers
- Les fichiers copiés dans les 13 sous-dossiers proviennent directement de `src/` : lorsque vous les déplacez dans l’arborescence du projet principal, conservez la structure relative (`components/`, `components/atelier/`, `components/cia-motion/`, `components/execution/`, `contexts/`, `data/`, `hooks/`, `types/`, `utils/`) ou mettez à jour les imports relatifs (`../contexts/...`, `../data/...`, `../../Ressources logiciel/...`).
- Vérifier que `tsconfig.json` n’inclut pas de dossiers de documentation pure dans la compilation TypeScript.

---

## 5. Inventaire consolidé des ressources externes & prérequis serveur

### 5.1 Dépendances npm à installer dans le projet principal
```json
{
  "@google/genai": "^3.7.0",
  "@react-three/drei": "^10.7.9",
  "@react-three/fiber": "^9.8.2",
  "@remotion/motion-blur": "^4.0.548",
  "@remotion/paths": "^4.0.548",
  "@remotion/player": "^4.0.548",
  "@remotion/three": "^4.0.548",
  "@remotion/transitions": "^4.0.548",
  "d3": "^7.9.2",
  "gsap": "^3.15.1",
  "idb": "^8.0.4",
  "lucide-react": "^0.546.0",
  "modern-screenshot": "^4.7.0",
  "motion": "^12.23.24",
  "paper": "^0.17.0",
  "react-markdown": "^10.1.0",
  "recharts": "^3.11.3",
  "recordrtc": "^5.6.2",
  "rehype-raw": "^7.0.0",
  "remark-breaks": "^4.0.0",
  "remark-gfm": "^4.0.1",
  "remotion": "^4.0.548",
  "three": "^0.187.0",
  "xlsx": "^0.18.5"
}
```
*(Types TypeScript dev/runtime : `@types/d3`, `@types/paper`, `@types/recordrtc`, `@types/three`, `@types/ws`)*

### 5.2 Assets statiques (`public/` & fichiers JSON externes)
- `/public/assets/hero/` & `/public/assets/aistudio/` : visuels Hero, captures d’écran, Guide PDF Menu Démarrer.
- `/public/audio/page-hero/*.wav` & `/public/audio/logiciels/*.wav` : pistes WAV E-learning Page Hero et Logiciels.
- `/public/audio/examen-cia/section-a/*.wav` : audios studio Section A CIA (générés par `scripts/generate-elearning-audio.ts`).
- `/public/scripts/menu.js` : gestionnaire hérité du menu contextuel avancé des tables (`window.contextualMenuManager`).
- `Ressources logiciel/Examen CIA/script_audio_cia_section_A_modele_trois_lignes.json` : importé par `src/data/examenCiaElearningData.ts`.

### 5.3 Routes API Backend (`server.ts`) & Variables `.env`
- **Variables `.env`** : `GEMINI_API_KEY`, `GEMINI_LIVE_API_KEYS`, `GEMINI_TTS_API_KEYS`, `N8N_BASE_URL`, `N8N_MULTI_WORKFLOW_ENDPOINT`, `N8N_RAG_WEBHOOK_URL`, `N8N_RAG_AUTH_TOKEN`, `PORT`.
- **Routes Express + WS** :
  - `GET /api/health`
  - `WS /api/gemini-live` & `GET /api/gemini-live/prompt-info`
  - `GET /api/mcp/tools`, `POST /api/mcp`
  - `POST /api/rag/query`
  - `GET|PUT /api/atelier/state`, `POST /api/atelier/screen|demarrer|commands`, CRUD `/api/atelier/tables/:tableId/*`
  - `POST /api/n8n/execute`

### 5.4 Clés `localStorage` / `sessionStorage` / `IndexedDB`
- `localStorage` : `eaudit_training_completed_chapters_v1`, `eaudit_ui_theme_v2`, `eaudit_ui_theme_v1`, `eaudit_switch_settings_v2`, `eaudit_slide_sommaire_collapsed_v1`, `eaudit_toolbox_cia_settings_v1`, `eaudit_toolbox_cia_telemetry_v1`, `eaudit_toolbox_cia_notes_v1`, `eaudit-dashboard-cia-visible-widgets-v1`, `eaudit_examen_blanc_draft_v1`, `eaudit_cia_n8n_endpoint_v1`, `eaudit_recent_account_v1`, `eaudit_token`, `eaudit_admin_token`, `eaudit_gemini_live_model_v1`, `clara-screen-mode`.
- `sessionStorage` : `eaudit_atelier_execution_chat_v1`.
- `IndexedDB` : `eaudit_youtube_screen_recorder_v1`.

---

## 6. Checklist finale de validation post-intégration
- [ ] Tous les Providers de `main.tsx` sont montés dans le bon ordre autour des vues E-audit.
- [ ] `AppNavigationContext.Provider` expose l’ensemble des méthodes et met à jour `currentPageId`.
- [ ] Le clic sur chaque entrée du menu déroulant `Navigation` (`PageNavigationTabs`) bascule correctement d’une section/overlay à une autre et ferme les overlays précédents (`heroOpen`, modales).
- [ ] Les variables CSS `--theme-*`, `.theme-dark` et `.eaudit-comet-orbit` sont bien présentes dans la feuille CSS globale.
- [ ] Les assets `/public/assets/`, `/public/audio/`, `/public/scripts/menu.js` et le JSON CIA Section A sont accessibles.
- [ ] `tsc --noEmit` et `vite build` passent sans erreur.
