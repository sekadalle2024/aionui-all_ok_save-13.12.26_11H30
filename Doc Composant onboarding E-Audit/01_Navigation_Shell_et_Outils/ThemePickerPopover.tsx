import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Palette } from 'lucide-react';
import { ThemeDefinition, useTheme } from '../contexts/ThemeContext';

interface ThemePickerPopoverProps {
  variant?: 'header' | 'overlay' | 'sidebar';
}

export function ThemePickerPopover({ variant = 'header' }: ThemePickerPopoverProps) {
  const { themeId, themeDef, themes, setThemeId } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const lightThemes = themes.filter((t) => t.polarity === 'light');
  const darkThemes = themes.filter((t) => t.polarity === 'dark');

  const renderThemeItem = (item: ThemeDefinition) => {
    const isActive = item.id === themeId;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          setThemeId(item.id);
          setOpen(false);
        }}
        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
          isActive
            ? 'bg-rose-50 font-semibold text-[#8B0000]'
            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span
            className="h-3.5 w-3.5 shrink-0 rounded-full border shadow-xs"
            style={{
              backgroundColor: item.dotColor,
              borderColor: item.dotBorder,
            }}
          />
          <span className="truncate">{item.label}</span>
        </span>
        {isActive && <Check className="h-3.5 w-3.5 shrink-0 text-[#8B0000]" />}
      </button>
    );
  };

  if (variant === 'sidebar') {
    return (
      <div className="mt-2 border-t border-slate-100 pt-2">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
        >
          <span className="flex min-w-0 items-center gap-2">
            <Palette className="h-3.5 w-3.5 shrink-0 text-[#8B0000]" />
            <span className="truncate">Thèmes</span>
          </span>
          <span className="flex shrink-0 items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full border"
              style={{
                backgroundColor: themeDef.dotColor,
                borderColor: themeDef.dotBorder,
              }}
              title={themeDef.label}
            />
            {open ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
          </span>
        </button>

        {open && (
          <div className="mt-1.5 space-y-2 pl-1">
            <div>
              <p className="px-2 pb-1 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                Clairs
              </p>
              <div className="space-y-0.5">{lightThemes.map(renderThemeItem)}</div>
            </div>
            <div>
              <p className="px-2 pb-1 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                Sombres
              </p>
              <div className="space-y-0.5">{darkThemes.map(renderThemeItem)}</div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        title={`Thème actif : ${themeDef.label}`}
        className={
          variant === 'overlay'
            ? 'inline-flex items-center gap-1.5 rounded-lg border border-[#2c2c2c] bg-[#1e1e1e] px-3 py-2 text-xs font-semibold text-[#f5f5f5] transition-colors hover:border-[#ec4899] whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-[#8B0000]/40 hover:bg-rose-50/50 hover:text-[#8B0000] sm:gap-2 sm:px-3.5 whitespace-nowrap shrink-0'
        }
      >
        <span
          className="h-3 w-3 shrink-0 rounded-full border"
          style={{
            backgroundColor: themeDef.dotColor,
            borderColor: themeDef.dotBorder,
          }}
        />
        <span className="hidden sm:inline">{themeDef.label}</span>
        <ChevronDown className="h-3.5 w-3.5 opacity-70" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Choisir un thème"
          className={`absolute right-0 z-[90] mt-2 w-60 rounded-xl border p-2.5 shadow-2xl ${
            variant === 'overlay'
              ? 'border-[#2c2c2c] bg-[#1e1e1e] text-[#f5f5f5]'
              : 'border-slate-200 bg-white text-slate-900'
          }`}
        >
          <div className="mb-2 flex items-center justify-between border-b border-slate-100 px-1.5 pb-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide uppercase">
              <Palette className="h-3.5 w-3.5 text-[#8B0000]" />
              <span>Thèmes ({themes.length})</span>
            </span>
            <span className="text-[10px] text-slate-400">{themeDef.label}</span>
          </div>

          <div className="max-h-80 space-y-2.5 overflow-y-auto pr-0.5">
            <div>
              <p className="px-2 pb-1 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                Clairs
              </p>
              <div className="grid grid-cols-1 gap-0.5">
                {lightThemes.map((item) => {
                  const isActive = item.id === themeId;
                  if (variant === 'overlay') {
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setThemeId(item.id);
                          setOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                          isActive
                            ? 'bg-[#ec4899]/15 font-semibold text-[#ec4899]'
                            : 'text-[#d4d4d4] hover:bg-[#2c2c2c] hover:text-white'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-full border"
                            style={{
                              backgroundColor: item.dotColor,
                              borderColor: item.dotBorder,
                            }}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {isActive && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  }
                  return renderThemeItem(item);
                })}
              </div>
            </div>

            <div>
              <p className="px-2 pb-1 text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                Sombres
              </p>
              <div className="grid grid-cols-1 gap-0.5">
                {darkThemes.map((item) => {
                  const isActive = item.id === themeId;
                  if (variant === 'overlay') {
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setThemeId(item.id);
                          setOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                          isActive
                            ? 'bg-[#ec4899]/15 font-semibold text-[#ec4899]'
                            : 'text-[#d4d4d4] hover:bg-[#2c2c2c] hover:text-white'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-full border"
                            style={{
                              backgroundColor: item.dotColor,
                              borderColor: item.dotBorder,
                            }}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {isActive && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  }
                  return renderThemeItem(item);
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
