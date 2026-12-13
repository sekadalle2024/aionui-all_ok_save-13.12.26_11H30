# Doc Composant onboarding E-Audit

Dossier de référence et d’extraction modulaire destiné à l’intégration de toutes les sections d’onboarding et de formation **E-audit learning** dans le projet principal E-audit.

> **Point de départ recommandé pour l’agent de code :** lire d’abord [`ARCHITECTURE_GLOBALE.md`](./ARCHITECTURE_GLOBALE.md) pour comprendre la pile de Providers, le shell global et le mécanisme de navigation inter-sections (`PageNavigationTabs` + `AppNavigationContext`).

---

## Cartographie des 13 sous-dossiers

| # | Sous-dossier | Section / Périmètre | Mémo dédié |
|---|---|---|---|
| 01 | `01_Navigation_Shell_et_Outils` | Shell global (`App`, `main`), `PageNavigationTabs`, `ToolsMenuButton`, Thèmes, `CourseSlideWindow`, `KeyInfoSidebar` | [`MEMO_ARCHITECTURE.md`](./01_Navigation_Shell_et_Outils/MEMO_ARCHITECTURE.md) |
| 02 | `02_Page_Hero_Onboarding_et_Ateliers` | Page Hero onboarding (`Présentation`, `Atelier Live`, `Atelier pratique`), E-learning audio, Explorateur 14 étapes | [`MEMO_ARCHITECTURE.md`](./02_Page_Hero_Onboarding_et_Ateliers/MEMO_ARCHITECTURE.md) |
| 03 | `03_Interface_Logicielle` | Guide Interface (`InterfaceView`, fiches des zones de l’application, Lightbox) | [`MEMO_ARCHITECTURE.md`](./03_Interface_Logicielle/MEMO_ARCHITECTURE.md) |
| 04 | `04_Sommaire_et_Logiciels_Videos` | Accueil Sommaire, fiches détaillées des 6 logiciels E-audit, référentiel `suiteData.ts` | [`MEMO_ARCHITECTURE.md`](./04_Sommaire_et_Logiciels_Videos/MEMO_ARCHITECTURE.md) |
| 05 | `05_Chapitres_Formation_Partie_1_a_9` | Chapitres Suite, Menu Démarrer, Commandes, Parcours 14 étapes, Révision OHADA, Aller plus loin | [`MEMO_ARCHITECTURE.md`](./05_Chapitres_Formation_Partie_1_a_9/MEMO_ARCHITECTURE.md) |
| 06 | `06_Atelier_Pratique_et_Execution_N8N` | Console d’exécution n8n, Menu Démarrer flottant, accordéons CIA/Méthodo/QCM, `AtelierContext` | [`MEMO_ARCHITECTURE.md`](./06_Atelier_Pratique_et_Execution_N8N/MEMO_ARCHITECTURE.md) |
| 07 | `07_Examen_CIA_Cours_et_QCM` | Examen CIA (Mode Statique, Dynamique n8n, Modélisations SVG/Paper/Three, E-learning Audio, Vidéos Login) | [`MEMO_ARCHITECTURE.md`](./07_Examen_CIA_Cours_et_QCM/MEMO_ARCHITECTURE.md) |
| 08 | `08_Examen_Blanc_CIA` | Simulateur Examen Blanc CIA Partie 1 (125 Q · 2 h 30 · Session enregistrée · Corrigé) | [`MEMO_ARCHITECTURE.md`](./08_Examen_Blanc_CIA/MEMO_ARCHITECTURE.md) |
| 09 | `09_Dashboard_CIA_Toolbox_et_Notes` | Dashboard Pilotage CIA (Recharts + D3.js), Statistique descriptive, Paramètres widgets, Mes Notes | [`MEMO_ARCHITECTURE.md`](./09_Dashboard_CIA_Toolbox_et_Notes/MEMO_ARCHITECTURE.md) |
| 10 | `10_Etudes_de_Cas_Commandes` | Études de cas et commandes pratiques par logiciel (vue inline + overlay) | [`MEMO_ARCHITECTURE.md`](./10_Etudes_de_Cas_Commandes/MEMO_ARCHITECTURE.md) |
| 11 | `11_Manuel_FAQ` | Manuel FAQ Top 100 Questions & Réponses (10 domaines, vue inline + overlay) | [`MEMO_ARCHITECTURE.md`](./11_Manuel_FAQ/MEMO_ARCHITECTURE.md) |
| 12 | `12_QCM_Evaluation` | QCM & Évaluation en liste unique avec switch Mode résultat (Immédiat / Plus tard) | [`MEMO_ARCHITECTURE.md`](./12_QCM_Evaluation/MEMO_ARCHITECTURE.md) |
| 13 | `13_Product_Demo_Tour_Gemini_Live_et_Recorder` | Product Demo Tour (`data-demo-id`), Gemini Live Agent WS/MCP, Screen Recorder YouTube & IndexedDB | [`MEMO_ARCHITECTURE.md`](./13_Product_Demo_Tour_Gemini_Live_et_Recorder/MEMO_ARCHITECTURE.md) |
