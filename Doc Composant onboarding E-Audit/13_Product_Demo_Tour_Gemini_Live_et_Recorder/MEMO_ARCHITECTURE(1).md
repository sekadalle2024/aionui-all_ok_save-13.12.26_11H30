# Mémo Architecture — 13 · Product Demo Tour, Gemini Live Agent & Screen Recorder YouTube

## 1. Rôle fonctionnel dans le projet E-audit
Ce dossier rassemble les **3 moteurs transversaux d’assistance, de démonstration et d’enregistrement vidéo** qui se superposent à l’ensemble des sections d’onboarding :

1. **Product Demo Tour (`ProductDemoContext.tsx` + `ProductDemoOverlay.tsx`)** :
   - Visite guidée interactive multi-étapes ciblant des éléments réels du DOM grâce aux attributs **`data-demo-id`** (spotlight animé + bulle explicative + navigation automatique entre sections).
   - `ProductDemoContext` enregistre un callback `registerNavigateHandler` fourni par `App.tsx` pour ouvrir automatiquement la bonne page (Hero, Guide Interface, Examen CIA, Études de cas, FAQ, QCM, Chapitres, Logiciels) avant de cibler un élément à l’écran.
2. **Discussion Live Gemini (`GeminiLiveContext.tsx` + `GeminiLiveDock.tsx`)** :
   - Assistant vocal et visuel temps réel (**WebSocket `/api/gemini-live`** vers Gemini Live API avec PCM 16kHz input / 24kHz output, vision écran DOM à <= 1 FPS via `modern-screenshot`, barge-in par mot-clé « Ana / Stop », et **outil MCP bidirectionnel** capable de piloter Hero, l’Atelier, les tables, l’E-learning et le Screen Recorder).
   - Modèles sélectionnables : `'gemini-4-live'`, `'gemini-3.8-live'`, `'gemini-3.8-live-thinking'`.
3. **Screen Recorder YouTube & Bibliothèque (`ScreenRecorderContext.tsx` + `YouTubeLibraryModal.tsx`)** :
   - Capture vidéo HD 16:9 (**Mode Capture Studio** via `domToCanvas` + `canvas.captureStream(15)` + mixage Web Audio de tous les `<audio>` E-learning enregistrés dans `audioTap.ts`, ou **Mode Écran OS** via `getDisplayMedia`), encodage via `RecordRTC`, découpage automatique par changement de section (`updateRecordingContext`), et stockage local persistant dans **IndexedDB** (`videoStorage.ts`) consultable/téléchargeable depuis `YouTubeLibraryModal`.
   - Héberge également l’état centralisé des **switchs globaux** (`switchSettings` : `elearning`, `autoSlide`, `fullscreenAuto`, `fullscreenManual`, `screenRecorder`, `geminiLive`) et du mode **Plein écran** (`isFullscreen`, `registerFullscreenHost`).

---

## 2. Inventaire exact des fichiers du dossier

| Fichier | Origine dans `src/` | Rôle |
|---|---|---|
| `ProductDemoContext.tsx` | `src/contexts/ProductDemoContext.tsx` | État du tour guidé (étape active, play/pause, navigation cross-pages via `registerNavigateHandler`) |
| `ProductDemoOverlay.tsx` | `src/components/ProductDemoOverlay.tsx` | Spotlight DOM dynamique recherchant `[data-demo-id="..."]` et panneau de narration |
| `productDemoData.ts` | `src/data/productDemoData.ts` | Scénario complet des étapes du Product Demo et union `DemoNavigationTarget` |
| `productDemoExamplesData.ts` | `src/data/productDemoExamplesData.ts` | Exemples visuels et données illustratives affichés dans le Product Demo |
| `GeminiLiveContext.tsx` | `src/contexts/GeminiLiveContext.tsx` | Client WebSocket `/api/gemini-live`, capture micro PCM 16k, playback 24k, vision JPEG, exécution RPC `mcpToolCall` |
| `GeminiLiveDock.tsx` | `src/components/GeminiLiveDock.tsx` | Dock flottant draggable/réductible de l’agent vocal Gemini Live (micro, vision, transcript, saisie texte) |
| `pcmAudio.ts` | `src/utils/pcmAudio.ts` | Conversions `float32ToPcm16Base64` & `pcm16Base64ToFloat32` |
| `audioTap.ts` | `src/utils/audioTap.ts` | Bus d’enregistrement des `<audio>` HTML pour les router vers le mixeur audio du Screen Recorder |
| `ScreenRecorderContext.tsx` | `src/contexts/ScreenRecorderContext.tsx` | Moteur RecordRTC (Studio + Display), gestionnaire de plein écran et configuration des switchs globaux |
| `YouTubeLibraryModal.tsx` | `src/components/YouTubeLibraryModal.tsx` | Modale « Vidéos » classées par section/date avec lecture, copie métadonnées YouTube, téléchargement `.webm` et suppression |
| `videoStorage.ts` | `src/utils/videoStorage.ts` | Couche IndexedDB (`idb` / DB `eaudit_youtube_screen_recorder_v1`) |
| `screenManager.ts` | `src/utils/screenManager.ts` | Gestion des modes d’affichage écran (`clara-screen-mode` dans `localStorage`) |

---

## 3. Clés de persistance, Backend & Sélecteurs DOM

### Stockage navigateur
- `localStorage` :
  - `eaudit_switch_settings_v2` (`ScreenRecorderContext.tsx`) : valeurs par défaut et visibilité des 6 switchs.
  - `eaudit_gemini_live_model_v1` (`GeminiLiveContext.tsx`) : modèle Gemini Live sélectionné.
  - `clara-screen-mode` (`screenManager.ts`) : mode d’écran de l’Atelier d’exécution.
- `IndexedDB` :
  - `eaudit_youtube_screen_recorder_v1` (`videoStorage.ts`) : stockage des blobs vidéo enregistrés.

### Endpoints & WebSocket Backend (`server.ts`)
- **WebSocket** : `ws(s)://<host>/api/gemini-live` (proxy bidirectionnel vers `@google/genai` Live API avec rotation de clés `GEMINI_LIVE_API_KEYS` / `GEMINI_API_KEY`, outil RAG et outils MCP).
- **REST** : `GET /api/gemini-live/prompt-info`, `GET /api/mcp/tools`, `POST /api/mcp`.

### Attributs DOM ignorés à la capture
- Tout panneau flottant purement utilitaire (`SwitchSettingsModal`, `ProductDemoOverlay`, `GeminiLiveDock`) porte `data-recorder-ignore="true"` afin d’être filtré par `domToCanvas` lors des captures vidéo Studio et des snapshots vision Gemini Live.

---

## 4. Dépendances npm requises
- `recordrtc`, `@types/recordrtc`, `modern-screenshot`, `idb`, `lucide-react`.
- Côté serveur (`server.ts`) : `@google/genai`, `ws`, `@types/ws`, `express`.

---

## 5. Guide d’intégration dans le projet principal E-audit
1. **Respecter l’ordre des Providers** : `ScreenRecorderProvider` doit être parent de `GeminiLiveProvider` (qui appelle `useScreenRecorder()`), et `ProductDemoProvider` doit être enfant de l’arbre pour enregistrer `dispatchDemoNavigation`.
2. **Câbler `registerNavigateHandler`** : dans le composant racine du projet principal, fournir un handler traduisant chaque `DemoNavigationTarget` (`hero`, `chapter`, `software`, `interface`, `examen-cia`, `etude-cas`, `faq`, `qcm`) vers votre système de routage pour que le Product Demo puisse naviguer sur toutes les sections.
3. **Conserver les `data-demo-id`** : si vous adaptez les composants visuels dans le projet principal, préservez les attributs `data-demo-id` listés dans les mémos `01` à `07` pour éviter que le spotlight du Product Demo ne pointe dans le vide.
4. **Désactiver l’auto-start du Screen Recorder si non souhaité** : dans `ScreenRecorderContext.tsx`, `DEFAULT_SWITCH_SETTINGS.screenRecorder.defaultEnabled` vaut `true` (et démarre après 650 ms) ; modifiez ce booléen dans `DEFAULT_SWITCH_SETTINGS` ou via `SwitchSettingsModal` selon le comportement désiré en production.
