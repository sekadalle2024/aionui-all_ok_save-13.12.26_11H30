# Mémo Architecture — 03 · Guide de l’Interface Logicielle

## 1. Rôle fonctionnel dans le projet E-audit
Cette section correspond à l’entrée **« Guide Interface »** du menu latéral et du menu déroulant `Navigation` (`AppMainPageId = 'interface'`). Elle forme l’utilisateur à l’ergonomie générale de l’application E-audit (écran de connexion, barre latérale gauche, zone centrale de chat/tables, menu Démarrer, fenêtre de résultats, boutons d’export) sous deux formats complémentaires :
- Une **vue synthétique** listant tous les sujets d’interface (`INTERFACE_TOPICS`) avec accès rapide vers chaque fiche ou prise de note ;
- Une **fenêtre de lecture guidée en slides** (`CourseSlideWindow`) supportant le lightbox sur les captures d’écran officielles.

---

## 2. Inventaire exact des fichiers du dossier

| Fichier | Origine dans `src/` | Rôle |
|---|---|---|
| `InterfaceView.tsx` | `src/components/InterfaceView.tsx` | Page complète du Guide Interface (cartes des modules d’interface, fiches visuelles, déclenchement `CourseSlideWindow`, accès Lightbox et bouton `Note`) |
| `interfaceManualData.ts` | `src/data/interfaceManualData.ts` | Base de données typée `INTERFACE_TOPICS` décrivant chaque zone de l’interface E-audit (titre, rôle, raccourcis, captures, conseils) |

---

## 3. Contrat TypeScript de `InterfaceView`

```ts
interface InterfaceViewProps {
  onGoToSommaire: () => void;
  onOpenLightbox: (asset: LightboxAsset) => void;
  slideOpen: boolean;
  activeSlideIndex: number;
  onOpenSlide: (index: number) => void;
  onCloseSlide: () => void;
  onChangeSlide: (index: number) => void;
}
```

### Comportement des props
- `slideOpen` / `activeSlideIndex` sont contrôlés par `App.tsx` (qui les synchronise aussi lorsqu’on passe d’une autre section via `nav.goToInterface(initialSlideIndex)`).
- `onOpenLightbox` ouvre la modale globale `ScreenshotViewerModal` avec une capture haute résolution.
- `onGoToSommaire` permet de revenir au Sommaire général (`activeChapter = 'sommaire'`).

---

## 4. Contextes, Navigation & Sélecteurs `data-demo-id`

### Navigation
- En mode liste, le header sticky global affiche `PageNavigationTabs` avec l’onglet actif `Guide Interface`.
- Lorsqu’une fiche est ouverte dans `CourseSlideWindow`, l’en-tête interne de `CourseSlideWindow` ré-affiche `PageNavigationTabs` + le bouton `Note` (pré-rempli avec `sourceType: 'cours'`, `section: 'Interface logicielle'`) + `ToolsMenuButton`.
- Le tiroir **Product Demo** peut ouvrir directement ce module via `DemoNavigationTarget = { type: 'interface', slideIndex }`.

### Sélecteurs `data-demo-id`
- `spec-login` : placé sur la carte du topic dont `topic.id === 'connexion'` (ciblé par le Product Demo Tour pour présenter l’écran de connexion).

### Contextes utilisés
- `useCiaToolbox()` : via `openNoteComposer(...)` pour annoter une fiche d’interface.
- `useScreenRecorder()` : via `CourseSlideWindow` et `App.tsx` (`updateRecordingContext('Interface logicielle', 'Guide interface')`).

---

## 5. Dépendances & Assets requis
- **Composants partagés (dossier `01`)** : `CourseSlideWindow`, `PageNavigationTabs`, `ToolsMenuButton`, `LightboxAsset` (`ScreenshotViewerModal`).
- **Assets `public/`** : captures référencées dans `interfaceManualData.ts` (dossier `/assets/` et `/assets/aistudio/`).

---

## 6. Guide d’intégration dans le projet principal E-audit
1. Importer `InterfaceView` et `INTERFACE_TOPICS` dans l’orchestrateur principal.
2. Associer l’état de route/vue `'interface'` à `<InterfaceView ... />`.
3. Relier `nav.goToInterface(initialSlideIndex?)` dans `AppNavigationContext` afin que le menu déroulant **Navigation** de toutes les autres pages puisse ouvrir directement la section Guide Interface (en liste si `initialSlideIndex` est omis, ou directement sur la slide cible s’il est fourni).
4. Laisser `<ScreenshotViewerModal />` et `<CiaNoteModal />` montés au niveau parent pour que le zoom sur captures et la prise de notes fonctionnent sans configuration additionnelle.
