# Mémo Architecture — 11 · Manuel FAQ (Top 100 Questions & Réponses)

## 1. Rôle fonctionnel dans le projet E-audit
Cette section correspond à l’entrée **« Manuel FAQ (Top 100) »** (`AppMainPageId = 'faq'`). Elle centralise les 100 questions fréquentes des utilisateurs sur la suite E-audit, organisées en **10 domaines thématiques** (Démarrage, Commandes, Mode Document/Database, Rapports & Couverture, Intégrations, Résolution d’erreurs, etc.).

Elle offre :
- Une **vue inline (`FaqView.tsx`)** avec recherche plein texte, accordéon de questions/réponses et filtre par domaine (`selectedDomain: number | null`) ;
- Un **overlay plein écran (`FaqHeroOverlay.tsx`)** avec navigation rapide entre les 10 domaines, mise en valeur des commandes citables, lien direct vers l’Atelier Pratique (`onOpenAtelier`) et barre `PageNavigationTabs`.

---

## 2. Inventaire exact des fichiers du dossier

| Fichier | Origine dans `src/` | Rôle |
|---|---|---|
| `FaqView.tsx` | `src/components/FaqView.tsx` | Vue principale du Manuel FAQ (filtre par domaine, recherche, affichage inline et contrôle de l’overlay) |
| `FaqHeroOverlay.tsx` | `src/components/FaqHeroOverlay.tsx` | Cockpit plein écran du Top 100 FAQ avec barre latérale des 10 domaines et `PageNavigationTabs` |
| `faqData.ts` | `src/data/faqData.ts` | Helpers et export typé `FAQ_MANUAL_DATA`, `getFaqDomainShortTitle` |
| `faqData.json` | `src/data/faqData.json` | Données structurées des 10 domaines et 100 questions/réponses |

---

## 3. Contrats TypeScript clés

### `FaqViewProps`
```ts
interface FaqViewProps {
  selectedDomain: number | null;
  onSelectDomain: (domainNumber: number | null) => void;
  slideOpen: boolean;
  onOpenSlide: () => void;
  onCloseSlide: () => void;
  onOpenAtelier?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
}
```

### `FaqHeroOverlayProps`
```ts
interface FaqHeroOverlayProps {
  isOpen: boolean;
  selectedDomain: number | null;
  onSelectDomain: (domainNumber: number | null) => void;
  onOpenAtelier?: () => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onClose: () => void;
}
```

---

## 4. Navigation, Contextes & Intégration
- **Navigation globale** : `nav.goToFaq(openSlides?)` (`AppMainPageId = 'faq'`). Depuis `PageNavigationTabs`, `goToFaq(true)` ouvre directement l’overlay plein écran.
- **Navigation Product Demo** : supporte `DemoNavigationTarget = { type: 'faq', openSlides? }`.
- **Intégration dans le projet principal** : importer les 4 fichiers, relier `selectedDomain` / `slideOpen` au routeur ou au state du shell parent, et passer `onOpenAtelier` pour permettre aux utilisateurs de tester immédiatement une commande trouvée dans la FAQ.
