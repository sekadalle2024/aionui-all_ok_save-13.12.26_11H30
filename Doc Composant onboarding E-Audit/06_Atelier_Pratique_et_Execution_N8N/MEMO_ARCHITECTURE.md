# Mémo Architecture — 06 · Atelier Pratique Interactif & Exécution n8n

## 1. Rôle fonctionnel dans le projet E-audit
Ce dossier contient l’**environnement de simulation et d’exécution pratique** du manuel E-audit (`chapterId = 'atelier'`), accessible soit depuis le chapitre 8 du Sommaire (`AtelierView.tsx`), soit directement en plein écran depuis l’onglet **« Atelier pratique »** de la Page Hero (`PageHeroOverlay.tsx` → `CommandExecutionView.tsx`).

Il offre :
- Une console de **chat & exécution de commandes E-audit** (`CommandExecutionView.tsx`) connectée aux webhooks **n8n** (`/api/n8n/execute`) ou à un moteur local de génération de livrables (`atelierFixtures.ts`) ;
- Le **Menu Démarrer interactif en cascade** (`DemarrerMenu.tsx` : Logiciel → Phase → Étape → Mode) insérant des commandes prêtes à l’emploi ;
- Le **rendu Markdown riche & tableaux d’audit** (`MarkdownMessage.tsx`) ainsi que les moteurs d’accordéons spécialisés (`CiaAccordionRenderer.tsx`, `CiaMethodoAccordionRenderer.tsx`, `CiaQcmAccordionRenderer.tsx`) pour les réponses structurées JSON/CIA ;
- Un **menu contextuel de manipulation de tables** (`ContextMenuSidebar.tsx` : ajout/suppression de lignes/colonnes, tri, filtrage, échantillonnage, calcul de totaux, export Word/Excel) piloté aussi bien à la souris que par **Gemini Live MCP** (`atelierDomMcpAdapter.ts` + `AtelierContext.tsx`).

---

## 2. Inventaire exact des fichiers du dossier

| Fichier | Origine dans `src/` | Rôle |
|---|---|---|
| `AtelierView.tsx` | `src/components/AtelierView.tsx` | Vue chapitre Atelier : `CourseOverviewCard` + slides incluant l’Atelier intégré (`keepMounted: true`) |
| `AtelierContext.tsx` | `src/contexts/AtelierContext.tsx` | Store central de l’Atelier Live (`state`, `activeTable`, `sendCommand`, `runTableAction`, `queryRag`, sync MCP/SSE/WS) |
| `CommandExecutionView.tsx` | `src/components/execution/CommandExecutionView.tsx` | Interface complète Chat + Exécution de commandes n8n + injection de commandes Menu Démarrer + historique `sessionStorage` |
| `DemarrerMenu.tsx` | `src/components/execution/DemarrerMenu.tsx` | Menu hiérarchique flottant (Portals) reproduisant le vrai Menu Démarrer E-audit |
| `ContextMenuSidebar.tsx` | `src/components/execution/ContextMenuSidebar.tsx` | Panneau latéral d’actions contextuelles sur la table active avec surbrillance des actions déclenchées par l’utilisateur ou MCP |
| `MarkdownMessage.tsx` | `src/components/execution/MarkdownMessage.tsx` | Renderer `react-markdown` + `remark-gfm` + `rehype-raw` + `remark-breaks` pour tableaux et rapports d’audit |
| `CiaAccordionRenderer.tsx` | `src/components/execution/CiaAccordionRenderer.tsx` | Rendu en accordéon des fiches de cours CIA retournées par n8n |
| `CiaMethodoAccordionRenderer.tsx` | `src/components/execution/CiaMethodoAccordionRenderer.tsx` | Rendu en accordéon des fiches méthodologiques E-audit |
| `CiaQcmAccordionRenderer.tsx` | `src/components/execution/CiaQcmAccordionRenderer.tsx` | Rendu interactif en accordéon des QCM générés dynamiquement |
| `ScreenSelector.tsx` | `src/components/execution/ScreenSelector.tsx` | Sélecteur de résolution / mode d’écran (`screenManager.ts`) |
| `BrandMark.tsx` | `src/components/execution/BrandMark.tsx` | Logo vectoriel/badge de marque E-audit |
| `atelier.ts` | `src/types/atelier.ts` | Types de l’Atelier (`AtelierScreenMode`, `AtelierState`, `AtelierTable`, `AtelierTableAction`, etc.) |
| `execution.ts` | `src/types/execution.ts` | Types d’exécution de commandes (`GeneratedCommand`, structures n8n) |
| `atelierFixtures.ts` | `src/utils/atelierFixtures.ts` | Moteur de génération déterministe de tables et livrables d’audit locaux (`generateDeliverableFromCommand`, `applyAtelierTableAction`, `findDemarrerSelection`) |
| `atelierDomMcpAdapter.ts` | `src/utils/atelierDomMcpAdapter.ts` | Adaptateur DOM permettant aux outils MCP de lire/scroller/cliquer les cellules de l’Atelier |

---

## 3. Contrats TypeScript clés

### `AtelierView`
```ts
interface AtelierViewProps {
  onMarkCompleted: (id: ChapterId) => void;
  onToggleComplete: (id: ChapterId) => void;
  isCompleted: boolean;
  isDark?: boolean;
  slideOpen: boolean;
  activeSlideIndex: number;
  onOpenSlide: (index: number) => void;
  onCloseSlide: () => void;
  onChangeSlide: (index: number) => void;
  onOpenHeroSoftware: (slideIndex: number, openExplorer: boolean, stepIndex?: number) => void;
}
```

### `CommandExecutionView`
```ts
interface CommandExecutionViewProps {
  commands: GeneratedCommand[];
  n8nBaseUrl?: string;
  isDark?: boolean;
  defaultCommandsOpen?: boolean;
  onBackToCommands: () => void;
}
```

### `AtelierContextValue` (`AtelierContext.tsx`)
Expose `state`, `activeTable`, `allTables`, `templateMenu`, `statusToast`, `ragResult`, `ragLoading`, `setScreen`, `selectDemarrer`, `setCommandInput`, `sendCommand`, `selectActiveTable`, `highlightCell`, `updateCell`, `runTableAction`, `openVisualContextMenu`, `switchVisualContextMenu`, `closeVisualContextMenu`, `queryRag`.

---

## 4. Persistance, API Backend & Sélecteurs `data-demo-id`

### Persistance
- **`sessionStorage`** : `eaudit_atelier_execution_chat_v1` (`CommandExecutionView.tsx`) conserve jusqu’aux 24 derniers messages de la session d’exécution.
- **Serveur REST (`server.ts`)** : `AtelierContext` charge et sauvegarde l’état courant via `/api/atelier/state` (`GET` / `PUT`) afin que le serveur MCP et l’UI partagent le même état de table.

### Endpoints Backend (`server.ts`)
- `GET / PUT /api/atelier/state`
- `POST /api/atelier/screen`, `POST /api/atelier/demarrer`, `POST /api/atelier/commands`
- `GET / POST / PUT / DELETE /api/atelier/tables/:tableId[/rows]` & `POST /api/atelier/tables/:tableId/action`
- `POST /api/rag/query` (interroge `N8N_RAG_WEBHOOK_URL` ou retourne un fallback local)
- `POST /api/n8n/execute` (proxy sécurisé vers les workflows n8n configurés via `N8N_BASE_URL` / `N8N_MULTI_WORKFLOW_ENDPOINT`)

### Sélecteurs `data-demo-id`
- `spec-zone-saisie` (`CommandExecutionView.tsx`, `HeroAtelierWorkspace.tsx`) : zone de saisie de commande.
- `spec-menu-demarrer` (`CommandExecutionView.tsx`, `HeroAtelierWorkspace.tsx`) : bouton d’ouverture du Menu Démarrer.
- `spec-context-sous-menu` (`ContextMenuSidebar.tsx`) : panneau latéral contextuel.

---

## 5. Dépendances npm & Événements DOM
- **Dépendances npm** : `react-markdown`, `rehype-raw`, `remark-gfm`, `remark-breaks`, `lucide-react`, `xlsx`.
- **Événements WebSocket / CustomEvents** : `eaudit:atelier-sync`, `eaudit:mcp-ui-dispatch`, `eaudit:switch-to-template-menu`.

---

## 6. Guide d’intégration dans le projet principal E-audit
1. **Conserver `AtelierProvider`** au-dessus de toute la partie onboarding/atelier (il doit envelopper à la fois `PageHeroOverlay` et `AtelierView`).
2. **Déployer les routes `/api/atelier/*`, `/api/n8n/execute` et `/api/rag/query`** sur le backend Express du projet principal (ou pointer vers l’URL backend existante) et renseigner `.env` (`N8N_BASE_URL`, `N8N_MULTI_WORKFLOW_ENDPOINT`, `N8N_RAG_WEBHOOK_URL`, `N8N_RAG_AUTH_TOKEN`).
3. **Remarque CSS/Mount** : dans `AtelierView`, la slide contenant l’atelier utilise `keepMounted: true` et `wideContent: true` sur `CourseSlideWindow` pour éviter de perdre l’historique de chat lors du passage rapide à une autre slide d’aide.
4. **Navigation sortante** : depuis l’Atelier dans `AtelierView`, le bouton d’ouverture de la démo logicielle appelle `onOpenHeroSoftware(...)` ; dans `PageHeroOverlay`, l’utilisateur utilise `PageNavigationTabs` pour basculer entre `Atelier Live`, `Atelier pratique` et toute autre section du projet.
