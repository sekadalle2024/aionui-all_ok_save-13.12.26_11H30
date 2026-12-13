import React, { useEffect, useState } from 'react';
import { Check, Monitor } from 'lucide-react';
import { getCurrentScreenMode, setScreenMode } from '../../utils/screenManager';

type ScreenMode = 'wide' | 'middle' | 'normal';

interface ScreenSelectorProps {
  className?: string;
  showLabel?: boolean;
}

const screenModes: { mode: ScreenMode; name: string; description: string }[] = [
  {
    mode: 'wide',
    name: 'Wide screen',
    description: 'Élargit les tables modélisées',
  },
  {
    mode: 'middle',
    name: 'Middle screen',
    description: 'Largeur intermédiaire (–10%)',
  },
  {
    mode: 'normal',
    name: 'Normal screen',
    description: 'Largeur standard des tables',
  },
];

const ScreenSelector: React.FC<ScreenSelectorProps> = ({
  className = '',
  showLabel = false,
}) => {
  const [currentMode, setCurrentMode] = useState<ScreenMode>(getCurrentScreenMode());
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleScreenModeChange = (event: CustomEvent) => {
      setCurrentMode(event.detail.mode);
    };

    window.addEventListener('clara-screen-mode-changed', handleScreenModeChange as EventListener);
    return () => {
      window.removeEventListener('clara-screen-mode-changed', handleScreenModeChange as EventListener);
    };
  }, []);

  const handleModeChange = (mode: ScreenMode) => {
    setScreenMode(mode);
    setCurrentMode(mode);
    setIsOpen(false);
  };

  const currentInfo = screenModes.find((s) => s.mode === currentMode) || screenModes[2];

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 cursor-pointer whitespace-nowrap shrink-0"
        title="Mode d'affichage écran"
      >
        <Monitor
          className={`h-4 w-4 ${
            currentMode === 'wide'
              ? 'text-blue-500'
              : currentMode === 'middle'
                ? 'text-amber-500'
                : 'text-zinc-600 dark:text-zinc-300'
          }`}
        />
        {showLabel ? (
          <span>{currentInfo.name}</span>
        ) : (
          <span className="hidden sm:inline">{currentInfo.name}</span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full right-0 z-50 mt-2 w-64 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-xl dark:border-zinc-700 dark:bg-zinc-800">
            <div className="border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-700">
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-white">
                Mode d’affichage des tables
              </h3>
            </div>
            <div className="py-1">
              {screenModes.map((item) => {
                const isActive = item.mode === currentMode;
                return (
                  <button
                    key={item.mode}
                    type="button"
                    onClick={() => handleModeChange(item.mode)}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-700 cursor-pointer ${
                      isActive ? 'bg-zinc-100 dark:bg-zinc-700/80' : ''
                    }`}
                  >
                    <Monitor className="h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-300" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-zinc-900 dark:text-white">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {item.description}
                      </div>
                    </div>
                    {isActive && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ScreenSelector;
