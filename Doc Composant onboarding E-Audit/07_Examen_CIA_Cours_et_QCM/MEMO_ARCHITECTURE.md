# Mémo Architecture — 07 · Examen CIA (Cours, QCM, Modélisations 3D/2D & Vidéos Login)

## 1. Rôle fonctionnel dans le projet E-audit
Ce module regroupe l’écosystème complet de préparation à la **certification CIA (Certified Internal Auditor)** sous deux modes complémentaires et un lecteur plein écran dédié :
1. **Mode Statique (`ciaSubMode = 'statique'`)** divisé en **3 sous-sections** (`CiaStaticSection`) :
   - **`cours-qcm`** : fiches de cours intégrales + QCM CIA structurés par groupes/chapitres, avec **E-learning Audio CIA** (narration Gemini TTS pour la Section A + défilement automatique + script synchronisé), prise de notes (`CiaNoteModal`), télémétrie vers `CiaToolboxContext`, et bascule **Résultat immédiat / Plus tard** ;
   - **`examen-blanc`** : lanceur embarqué de `ExamenBlancCiaView` (`embeddedInStaticMode = true`) ;
   - **`video-login`** : section dédiée intégrant le portail **Vidéos CIA (`CiaLoginView.tsx` + `LogoShootingStar.tsx`)** à deux panneaux sans formulaire de connexion : un lecteur vidéo pleine largeur (`video-formation` sur fond animé `fond-ecran`, hauteur +50 %, en-tête/pied compacts sur une ligne) couplé à un second panneau latéral affichant le sommaire interactif complet de la section CIA (`EXAMEN_CIA_DATA`), plus barre `PageNavigationTabs` permanente.
2. **Mode Dynamique API n8n (`ciaSubMode = 'dynamique'`)** : interrogation d’un endpoint webhook n8n configuré par l’utilisateur (`normalizeDynamicCiaPayload`) pour charger et afficher en temps réel des cours ou QCM générés dynamiquement.
3. **Overlay Plein Écran CIA (`ExamenCiaHeroOverlay.tsx`)** : présentation interactive slide par slide avec double panneau **Cours + Modélisations animées** (`CiaMotionPanel.tsx`) basculant entre **SVG vectoriel (`ciaSvgLibrary.ts`)**, **Animation 2D Paper.js (`CiaPaperStage.tsx`)** et **Scène 3D WebGL Three.js (`CiaThreeStage.tsx`)**, plus lecteur E-learning audio CIA synchronisé.

---

## 2. Inventaire exact des fichiers du dossier

| Fichier | Origine dans `src/` ou `public/` | Rôle |
|---|---|---|
| `ExamenCiaView.tsx` | `src/components/ExamenCiaView.tsx` | Vue principale CIA : onglets Statique/Dynamique, 3 sous-sections statiques, lecteur E-learning audio, QCM + Cours, intégration `CiaLoginView` |
| `ExamenCiaHeroOverlay.tsx` | `src/components/ExamenCiaHeroOverlay.tsx` | Overlay plein écran CIA (cours, schémas animés, QCM interactif, explorateur de fiches, barre E-learning) |
| `CiaLoginView.tsx` | `src/components/CiaLoginView.tsx` | Portail vidéo CIA à 2 panneaux (vidéo de formation pleine largeur + sommaire interactif CIA sur fond vidéo animé ; export configuré avec 1 vidéo de fond et 1 vidéo de formation) |
| `LogoShootingStar.tsx` | `src/components/LogoShootingStar.tsx` | Logo animé avec orbite `.eaudit-comet-orbit` |
| `ciaLoginAuthApi.ts` | `src/utils/ciaLoginAuthApi.ts` | Client HTTP auth conservé pour compatibilité |
| `ciaLoginTypes.ts` | `src/types/ciaLoginTypes.ts` | Types `ClientUser` conservés pour compatibilité des props optionnelles |
| `examenCiaData.ts` | `src/data/examenCiaData.ts` | Base de données statique `EXAMEN_CIA_DATA`, `normalizeDynamicCiaPayload`, helpers rubriques |
| `examenCiaElearningData.ts` | `src/data/examenCiaElearningData.ts` | Pistes audio Section A (A1.1..A1.5 Studio WAV + scripts JSON) & `getCiaEntryElearningTrack` |
| `examenCiaModelisations.ts` | `src/data/examenCiaModelisations.ts` | Mapping entre entrées CIA et schémas visuels (`getCourseModelisationsForGroup`, `getQcmModelisationForEntry`) |
| `ciaSvgLibrary.ts` | `src/data/ciaSvgLibrary.ts` | Catalogue de schémas SVG vectoriels thématiques |
| `ciaMotionCatalog.ts` | `src/data/ciaMotionCatalog.ts` | Catalogue des spécifications d’animation 2D/3D (`CiaSlideMotionSpec`) |
| `CiaMotionPanel.tsx` | `src/components/cia-motion/CiaMotionPanel.tsx` | Panneau switcher SVG / Paper.js 2D / Three.js 3D |
| `CiaPaperStage.tsx` | `src/components/cia-motion/CiaPaperStage.tsx` | Moteur de rendu vectoriel animé Paper.js |
| `CiaThreeStage.tsx` | `src/components/cia-motion/CiaThreeStage.tsx` | Moteur 3D WebGL (`three` + `@react-three/fiber` / `drei`) |
| `paperScenes.ts` | `src/components/cia-motion/paperScenes.ts` | Scènes Paper.js par domaine CIA |
| `threeBuilders.ts` | `src/components/cia-motion/threeBuilders.ts` | Constructeurs de scènes 3D Three.js |
| `assets/login-videos/fond-ecran/*.mp4` | `public/assets/login-videos/fond-ecran/` | Vidéo unique de fond d’écran animé (copie d’export H.264 720p `+faststart`) |
| `assets/login-videos/video-formation/*.mp4` | `public/assets/login-videos/video-formation/` | Vidéo unique de formation CIA lue dans le lecteur principal |

---

## 3. Contrats TypeScript clés

### `ExamenCiaView`
```ts
export type CiaSubMode = 'statique' | 'dynamique';
export type CiaStaticSection = 'cours-qcm' | 'examen-blanc' | 'video-login';

interface ExamenCiaViewProps {
  ciaSubMode: CiaSubMode;
  onSelectCiaSubMode: (mode: CiaSubMode) => void;
  staticSection?: CiaStaticSection;
  onSelectStaticSection?: (section: CiaStaticSection) => void;
  selectedGroupId: string | null;
  onSelectGroupId: (groupId: string | null) => void;
  slideOpen: boolean;
  onOpenSlide: () => void;
  onCloseSlide: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}
```

### `ExamenCiaHeroOverlay`
```ts
interface ExamenCiaHeroOverlayProps {
  isOpen: boolean;
  selectedGroupId: string | null;
  onSelectGroupId: (groupId: string | null) => void;
  groupsOverride?: ExamenCiaGroup[];
  modeLabel?: string;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  initialExplorerOpen?: boolean;
  initialEntryId?: string;
  initialVizMode?: CiaVizMode; // 'svg' | 'paper' | 'three'
  onClose: () => void;
}
```

### `CiaLoginView`
```ts
export interface CiaLoginViewProps {
  onAuthenticated?: (user: ClientUser, goToAdmin?: boolean) => void;
  isModal?: boolean;
  currentUser?: ClientUser | null;
  onCloseModal?: () => void;
}
```

---

## 4. Clés de persistance, Dépendances & Assets requis

### Clés `localStorage`
- `eaudit_cia_n8n_endpoint_v1` (`ExamenCiaView.tsx`) : URL webhook n8n mémorisée pour le mode dynamique.
- `eaudit_token` / `eaudit_admin_token` (`ciaLoginAuthApi.ts`) : jetons hérités du module d'authentification (non requis par le lecteur vidéo CIA actuel).

### Sélecteurs `data-demo-id`
- `comp-login` (`CiaLoginView.tsx`)
- `btn-fermer-fenetre`, `step-cia-zone-cours`, `step-cia-zones-qcm` (`ExamenCiaHeroOverlay.tsx`)

### Dépendances npm & Assets
- **Dépendances npm** : `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `paper`, `@types/paper`, `gsap`, `motion`, `@remotion/*`, `lucide-react`.
- **Vidéos `CiaLoginView` embarquées dans l’export** :
  - `assets/login-videos/fond-ecran/businessman-with-laptop-smiling-at-camera-in-offic-2022-08-04-13-11-20-utc.mp4` (à copier vers `public/assets/login-videos/fond-ecran/`) ;
  - `assets/login-videos/video-formation/logiciel_preparation_examen_cia_normes_iia.mp4` (à copier vers `public/assets/login-videos/video-formation/`).
  - La copie exportée de `CiaLoginView.tsx` est configurée avec cette **seule vidéo de fond** et cette **seule vidéo de formation** (lecture en boucle `loop`, bouton `Suivante` masqué automatiquement tant qu’une seule vidéo est présente).
- **Fichiers data & audio externes requis** :
  - `Ressources logiciel/Examen CIA/script_audio_cia_section_A_modele_trois_lignes.json` (importé directement par `examenCiaElearningData.ts`) ;
  - Audios WAV studio générés sous `/public/audio/examen-cia/section-a/*.wav` (générables/régénérables via `npm run tts:generate`).
- **CSS global** : conserver `@keyframes eaudit-comet-orbit` et `.eaudit-comet-orbit` dans `index.css` pour `LogoShootingStar`, et utiliser les fonds sombres explicites (`#111113`, `#141417`, `#18181C`) dans `CiaLoginView` afin d’éviter toute inversion `.theme-dark .bg-white`.

---

## 5. Navigation & Intégration dans le projet principal E-audit
- **3 identifiants `AppMainPageId`** dédiés dans `AppNavigationContext` :
  - `'examen-cia-statique'` → `nav.goToExamenCia('statique', true, 'cours-qcm')`
  - `'examen-cia-dynamique'` → `nav.goToExamenCia('dynamique', false)`
  - `'examen-cia-video-login'` → `nav.goToExamenCia('statique', false, 'video-login')`
- Dans `ExamenCiaView`, une barre `<PageNavigationTabs>` intégrée (en plus du header principal et du header flottant de `CiaLoginView`) reste visible en mode `video-login` pour basculer vers toutes les autres sections d’onboarding.
- À l’intégration dans le projet principal, conserver `CiaToolboxProvider` au-dessus de `ExamenCiaView` et `ExamenCiaHeroOverlay` pour que les logs cours/QCM, le mode résultat (`immediatement` vs `plus_tard`), le lecteur audio CIA et la prise de notes fonctionnent automatiquement.
