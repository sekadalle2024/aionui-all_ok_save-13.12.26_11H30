import { BarChart3, Eye, EyeOff, RotateCcw, Settings, Sparkles, X } from 'lucide-react';
import { ToolboxCiaSwitchKey, useCiaToolbox } from '../contexts/CiaToolboxContext';
import {
  DEFAULT_SWITCH_SETTINGS,
  SwitchKey,
  SwitchSettingsMap,
  useScreenRecorder,
} from '../contexts/ScreenRecorderContext';
import { ToolsMenuButton } from './ToolsMenuButton';

interface SwitchMetaItem {
  key: SwitchKey;
  label: string;
  description: string;
}

const SWITCH_ITEMS: SwitchMetaItem[] = [
  {
    key: 'elearning',
    label: 'E-learning (Audio guidé)',
    description: 'Lance automatiquement la voix de présentation Gemini dès l’ouverture des slides.',
  },
  {
    key: 'autoSlide',
    label: 'Auto (Défilement des slides)',
    description: 'Passe automatiquement à la slide suivante à la fin de chaque audio.',
  },
  {
    key: 'fullscreenAuto',
    label: 'Plein écran auto',
    description: 'Ouvre automatiquement les menus coulissants et cours en mode plein écran.',
  },
  {
    key: 'fullscreenManual',
    label: 'Plein écran / Mode normal',
    description: 'État initial du plein écran et affichage du bouton manuel à l’écran.',
  },
  {
    key: 'screenRecorder',
    label: 'Screen Recorder YouTube',
    description: 'Active d’office l’enregistreur vidéo écran + audio et la barre d’export YouTube.',
  },
  {
    key: 'geminiLive',
    label: 'Discussion Live Gemini',
    description:
      'Active le mode de discussion vocale en temps réel avec Gemini (désactivé par défaut).',
  },
];

export function SwitchSettingsModal() {
  const {
    isFullscreen,
    switchSettings,
    settingsModalOpen,
    setSettingsModalOpen,
    updateSwitchSetting,
    setAllSwitchSettings,
    resetSwitchSettings,
  } = useScreenRecorder();
  const { settings: ciaSettings, toggleSetting: toggleCiaSetting } = useCiaToolbox();

  if (!settingsModalOpen) return null;

  const handleCleanYouTubePreset = () => {
    const cleanPreset: SwitchSettingsMap = {
      elearning: { defaultEnabled: true, visible: false },
      autoSlide: { defaultEnabled: true, visible: false },
      fullscreenAuto: { defaultEnabled: true, visible: false },
      fullscreenManual: { defaultEnabled: true, visible: false },
      screenRecorder: { defaultEnabled: true, visible: false },
      geminiLive: { defaultEnabled: false, visible: false },
    };
    setAllSwitchSettings(cleanPreset);
  };

  const allHidden = (Object.keys(DEFAULT_SWITCH_SETTINGS) as SwitchKey[]).every(
    (k) => !switchSettings[k].visible
  );

  return (
    <div
      data-recorder-ignore="true"
      className={`fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/65 backdrop-blur-xs ${
        isFullscreen ? 'p-0' : 'p-3 sm:p-6'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Paramètres des switchs des menus coulissants"
      onClick={() => setSettingsModalOpen(false)}
    >
      <div
        className={`flex flex-col overflow-hidden bg-white text-slate-900 shadow-2xl ${
          isFullscreen
            ? 'h-dvh w-screen max-w-none max-h-none rounded-none border-0'
            : 'max-h-[90vh] w-full max-w-3xl rounded-2xl border border-slate-200'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-[#8B0000]">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                Paramètres des switchs — Menus coulissants
              </h2>
              <p className="text-xs text-slate-500">
                Choisissez les options activées d’office au lancement et les switchs visibles à l’écran
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ToolsMenuButton variant="default" compact />
            <button
              type="button"
              onClick={() => setSettingsModalOpen(false)}
              aria-label="Fermer les paramètres"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Presets Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3 sm:px-6">
          <span className="text-xs font-semibold text-slate-600">Préréglages rapides :</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCleanYouTubePreset}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                allHidden
                  ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-[#8B0000] hover:text-[#8B0000]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#8B0000]" />
              <span>Tout activer d’office &amp; masquer à l’écran (YouTube épuré)</span>
            </button>

            <button
              type="button"
              onClick={resetSwitchSettings}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#8B0000] hover:text-[#8B0000] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Réglages par défaut</span>
            </button>
          </div>
        </div>

        {/* Switch Rows */}
        <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-5 sm:p-6">
          {SWITCH_ITEMS.map((item) => {
            const cfg = switchSettings[item.key];
            return (
              <div
                key={item.key}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-900">{item.label}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {/* Switch 1 : Activer / Désactiver d'office au lancement */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={cfg.defaultEnabled}
                    onClick={() =>
                      updateSwitchSetting(item.key, { defaultEnabled: !cfg.defaultEnabled })
                    }
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      cfg.defaultEnabled
                        ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                        : 'border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span
                      className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                        cfg.defaultEnabled ? 'bg-[#8B0000]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                          cfg.defaultEnabled ? 'translate-x-3.5' : 'translate-x-0.5'
                        }`}
                      />
                    </span>
                    <span>{cfg.defaultEnabled ? 'Activé d’office' : 'Désactivé d’office'}</span>
                  </button>

                  {/* Switch 2 : Afficher / Masquer le switch à l'écran */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={cfg.visible}
                    onClick={() => updateSwitchSetting(item.key, { visible: !cfg.visible })}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      cfg.visible
                        ? 'border-slate-200 bg-white text-slate-800 hover:border-[#8B0000]'
                        : 'border-amber-200 bg-amber-50 text-amber-700'
                    }`}
                  >
                    {cfg.visible ? (
                      <>
                        <Eye className="h-3.5 w-3.5 text-[#8B0000]" />
                        <span>Affiché à l’écran</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>Masqué à l’écran</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}

          {/* Toolbox CIA Revision Tracking Switches */}
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <BarChart3 className="h-4 w-4 text-[#8B0000]" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Toolbox CIA — Enregistrement de la révision
                </h3>
                <p className="text-xs text-slate-500">
                  Activez ou désactivez la collecte des métriques vers le Dashboard CIA
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {(
                [
                  {
                    key: 'recordCours' as ToolboxCiaSwitchKey,
                    label: 'Enregistrement session Cours',
                    desc: 'Partie, section, chapitre, titre.',
                  },
                  {
                    key: 'recordQcm' as ToolboxCiaSwitchKey,
                    label: 'Enregistrement session QCM',
                    desc: 'Partie, section, chapitre, titre, QCM, nombre et taux bonne & mauvaise réponse.',
                  },
                  {
                    key: 'recordExamenBlanc' as ToolboxCiaSwitchKey,
                    label: 'Enregistrement session Examen Blanc',
                    desc: 'Partie, section, chapitre, titre, QCM, taux bonne & mauvaise réponse, temps de session.',
                  },
                  {
                    key: 'recordChronometre' as ToolboxCiaSwitchKey,
                    label: 'Chronomètre & collecte de temps',
                    desc: 'Active le chronomètre de révision et collecte la durée sur les fiches Cours, QCM et Examens Blancs.',
                  },
                  {
                    key: 'elearningAudioCia' as ToolboxCiaSwitchKey,
                    label: 'E-learning Audio CIA (Section statique & Plein écran)',
                    desc: 'Active la lecture audio synchronisée des fiches de cours CIA (scripts Gemini TTS).',
                  },
                  {
                    key: 'elearningAutoAdvanceCia' as ToolboxCiaSwitchKey,
                    label: 'Défilement auto des fiches CIA',
                    desc: 'Passe automatiquement à la fiche de cours suivante dès la fin de la narration audio.',
                  },
                  {
                    key: 'elearningTranscriptCia' as ToolboxCiaSwitchKey,
                    label: 'Afficher le script audio CIA',
                    desc: 'Affiche la transcription formateur synchronisée sous le lecteur audio CIA.',
                  },
                ]
              ).map((item) => {
                const enabled = ciaSettings[item.key];
                return (
                  <div
                    key={item.key}
                    className="flex flex-col justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900">{item.label}</p>
                      <p className="text-[11px] text-slate-500">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      onClick={() => toggleCiaSetting(item.key)}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        enabled
                          ? 'border-[#8B0000] bg-rose-50 text-[#8B0000]'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      <span
                        className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors ${
                          enabled ? 'bg-[#8B0000]' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                            enabled ? 'translate-x-3.5' : 'translate-x-0.5'
                          }`}
                        />
                      </span>
                      <span>{enabled ? 'Actif' : 'Désactivé'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-white px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => setSettingsModalOpen(false)}
            className="rounded-lg bg-[#8B0000] px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#700000]"
          >
            Appliquer et fermer
          </button>
        </div>
      </div>
    </div>
  );
}
