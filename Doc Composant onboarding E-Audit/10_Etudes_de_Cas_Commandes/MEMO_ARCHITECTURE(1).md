# Mémo Architecture — 10 · Études de Cas & Commandes par Logiciel

## 1. Rôle fonctionnel dans le projet E-audit
Cette section correspond à l’entrée **« Études de cas · Commandes »** (`AppMainPageId = 'etude-cas'`). Elle propose des cas pratiques complets classés par logiciel de la Suite E-audit, mettant en scène la problématique d’audit, la commande E-audit exacte à exécuter, les paramètres à adapter (`[Etape précédente]`, espace `CTR 3`, `workspace`), et le livrable attendu.

Elle fonctionne en double affichage :
- **Vue inline (`EtudeCasView.tsx`)** : liste filtrable par logiciel (`selectedSoftwareId`), consultation directe des études de cas et bouton « Note ».
- **Overlay plein écran (`EtudeCasHeroOverlay.tsx`)** : lecture en grand format orientée présentation avec recherche, navigation par logiciel, copie de commandes en 1 clic, passerelle vers l’Atelier Pratique et barre `PageNavigationTabs`.

---

## 2. Inventaire exact des fichiers du dossier

| Fichier | Origine dans `src/` | Rôle |
|---|---|---|
| `EtudeCasView.tsx` | `src/components/EtudeCasView.tsx` | Page principale des Études de cas (mode inline + pilotage de l’overlay) |
| `EtudeCasHeroOverlay.tsx` | `src/components/EtudeCasHeroOverlay.tsx` | Fenêtre plein écran plein confort pour parcourir les cas pratiques et copier les commandes |
| `etudeCasData.ts` | `src/data/etudeCasData.ts` | Adaptateur TypeScript typant `ETUDE_CAS_DATA` et `TOTAL_ETUDE_CAS` à partir du JSON |
| `etudeCasData.json` | `src/data/etudeCasData.json` | Données brutes structurées des études de cas par logiciel |

---

## 3. Contrats TypeScript clés

### `EtudeCasViewProps`
```ts
interface EtudeCasViewProps {
  selectedSoftwareId: string | null;
  onSelectSoftwareId: (softwareId: string | null) => void;
  slideOpen: boolean;
  onOpenSlide: () => void;
  onCloseSlide: () => void;
  onOpenAtelier?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}
```

### `EtudeCasHeroOverlayProps`
```ts
interface EtudeCasHeroOverlayProps {
  isOpen: boolean;
  selectedSoftwareId: string | null;
  onSelectSoftwareId: (softwareId: string | null) => void;
  onOpenAtelier?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onClose: () => void;
}
```

---

## 4. Navigation, Contextes & Intégration
- **Navigation globale** : `nav.goToEtudeCas(openSlides?)` (`AppMainPageId = 'etude-cas'`). Dans `PageNavigationTabs`, le clic ouvre par défaut l’overlay plein écran (`goToEtudeCas(true)`).
- **Navigation Product Demo** : supporte `DemoNavigationTarget = { type: 'etude-cas', openSlides? }`.
- **Plein écran & Enregistrement** : `EtudeCasHeroOverlay` s’enregistre auprès de `useScreenRecorder()` (`registerFullscreenHost`, `applyAutoFullscreenForView`) et `App.tsx` met à jour `updateRecordingContext('Études de cas', ...)`.
- **Intégration dans le projet principal** : copier les 4 fichiers (en veillant à conserver `etudeCasData.json` à côté de `etudeCasData.ts` ou à ajuster l’import relatif), relier `onOpenAtelier` vers la section Atelier Pratique, et monter `ToolsMenuButton` + `PageNavigationTabs` (déjà inclus dans `EtudeCasHeroOverlay`).
