import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type ThemeId =
  | 'normal'
  | 'bordeaux'
  | 'clair'
  | 'claire'
  | 'gris-clair'
  | 'gris-moyen'
  | 'marron'
  | 'sombre'
  | 'gris-fonce'
  | 'noir'
  | 'noir-fonce';

export type ThemePolarity = 'light' | 'dark';

export interface ThemeDefinition {
  id: ThemeId;
  label: string;
  polarity: ThemePolarity;
  dotColor: string;
  dotBorder: string;
  vars: {
    bg: string;
    surface: string;
    surfaceGlass: string;
    sidebar: string;
    subsurface: string;
    subsurfaceMuted: string;
    hover: string;
    activeBg: string;
    border: string;
    borderSoft: string;
    borderStrong: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    textSubtle: string;
    accent: string;
    accentHover: string;
    accentSoft: string;
    accentSoftBorder: string;
    accentBtnBg: string;
    accentBtnHover: string;
    accentBtnText: string;
    scrollTrack: string;
    scrollThumb: string;
    scrollThumbHover: string;
  };
}

export const THEME_DEFINITIONS: ThemeDefinition[] = [
  {
    id: 'normal',
    label: 'Normal',
    polarity: 'light',
    dotColor: '#8B0000',
    dotBorder: '#8B0000',
    vars: {
      bg: '#F1F5F9',
      surface: '#ffffff',
      surfaceGlass: 'rgba(255, 255, 255, 0.95)',
      sidebar: '#ffffff',
      subsurface: '#f8fafc',
      subsurfaceMuted: '#f1f5f9',
      hover: '#f1f5f9',
      activeBg: '#fff1f2',
      border: '#e2e8f0',
      borderSoft: '#f1f5f9',
      borderStrong: '#cbd5e1',
      text: '#0f172a',
      textSecondary: '#334155',
      textMuted: '#64748b',
      textSubtle: '#94a3b8',
      accent: '#8B0000',
      accentHover: '#700000',
      accentSoft: 'rgba(139, 0, 0, 0.08)',
      accentSoftBorder: 'rgba(139, 0, 0, 0.25)',
      accentBtnBg: '#8B0000',
      accentBtnHover: '#700000',
      accentBtnText: '#ffffff',
      scrollTrack: '#f1f5f9',
      scrollThumb: '#cbd5e1',
      scrollThumbHover: '#94a3b8',
    },
  },
  {
    id: 'bordeaux',
    label: 'Bordeaux',
    polarity: 'light',
    dotColor: '#6b1818',
    dotBorder: '#541111',
    vars: {
      bg: '#faf4f1',
      surface: '#ffffff',
      surfaceGlass: 'rgba(250, 244, 241, 0.96)',
      sidebar: '#f6ede9',
      subsurface: '#f4e9e4',
      subsurfaceMuted: '#efe0da',
      hover: '#f0e2dc',
      activeBg: '#e8d4cd',
      border: '#e5d4cd',
      borderSoft: '#efe3dd',
      borderStrong: '#d4bcb4',
      text: '#1f1412',
      textSecondary: '#47332e',
      textMuted: '#735a53',
      textSubtle: '#9b827a',
      accent: '#6b1818',
      accentHover: '#521111',
      accentSoft: 'rgba(107, 24, 24, 0.1)',
      accentSoftBorder: 'rgba(107, 24, 24, 0.32)',
      accentBtnBg: '#6b1818',
      accentBtnHover: '#521111',
      accentBtnText: '#ffffff',
      scrollTrack: '#f5ece8',
      scrollThumb: '#d6bdb4',
      scrollThumbHover: '#b8978b',
    },
  },
  {
    id: 'clair',
    label: 'Clair',
    polarity: 'light',
    dotColor: '#f1f5f9',
    dotBorder: '#94a3b8',
    vars: {
      bg: '#ffffff',
      surface: '#ffffff',
      surfaceGlass: 'rgba(255, 255, 255, 0.96)',
      sidebar: '#f8fafc',
      subsurface: '#f8fafc',
      subsurfaceMuted: '#f1f5f9',
      hover: '#eef2f6',
      activeBg: '#e6ebf2',
      border: '#e2e8f0',
      borderSoft: '#f1f5f9',
      borderStrong: '#cbd5e1',
      text: '#0f172a',
      textSecondary: '#334155',
      textMuted: '#64748b',
      textSubtle: '#94a3b8',
      accent: '#7a1c1c',
      accentHover: '#5e1313',
      accentSoft: 'rgba(122, 28, 28, 0.08)',
      accentSoftBorder: 'rgba(122, 28, 28, 0.28)',
      accentBtnBg: '#7a1c1c',
      accentBtnHover: '#5e1313',
      accentBtnText: '#ffffff',
      scrollTrack: '#f8fafc',
      scrollThumb: '#cbd5e1',
      scrollThumbHover: '#94a3b8',
    },
  },
  {
    id: 'claire',
    label: 'Claire',
    polarity: 'light',
    dotColor: '#ffffff',
    dotBorder: '#a1a1aa',
    vars: {
      bg: '#ffffff',
      surface: '#ffffff',
      surfaceGlass: 'rgba(255, 255, 255, 0.96)',
      sidebar: '#fcfcfd',
      subsurface: '#f7f7f8',
      subsurfaceMuted: '#f1f1f4',
      hover: '#f1f1f4',
      activeBg: '#e6e7eb',
      border: '#e4e4e7',
      borderSoft: '#f4f4f5',
      borderStrong: '#d4d4d8',
      text: '#18181b',
      textSecondary: '#3f3f46',
      textMuted: '#71717a',
      textSubtle: '#a1a1aa',
      accent: '#18181b',
      accentHover: '#27272a',
      accentSoft: 'rgba(24, 24, 27, 0.08)',
      accentSoftBorder: 'rgba(24, 24, 27, 0.25)',
      accentBtnBg: '#18181b',
      accentBtnHover: '#27272a',
      accentBtnText: '#ffffff',
      scrollTrack: '#f4f4f5',
      scrollThumb: '#d4d4d8',
      scrollThumbHover: '#a1a1aa',
    },
  },
  {
    id: 'gris-clair',
    label: 'Gris clair',
    polarity: 'light',
    dotColor: '#e5e4df',
    dotBorder: '#a8a7a0',
    vars: {
      bg: '#fafaf7',
      surface: '#ffffff',
      surfaceGlass: 'rgba(250, 250, 247, 0.96)',
      sidebar: '#f3f3ee',
      subsurface: '#f3f3ee',
      subsurfaceMuted: '#eaeae4',
      hover: '#eaeae4',
      activeBg: '#e2e2db',
      border: '#e2e1da',
      borderSoft: '#ecebe5',
      borderStrong: '#cecdc4',
      text: '#18181b',
      textSecondary: '#3f3f43',
      textMuted: '#686862',
      textSubtle: '#97978f',
      accent: '#1f1f22',
      accentHover: '#35353a',
      accentSoft: 'rgba(31, 31, 34, 0.08)',
      accentSoftBorder: 'rgba(31, 31, 34, 0.25)',
      accentBtnBg: '#27272a',
      accentBtnHover: '#18181b',
      accentBtnText: '#ffffff',
      scrollTrack: '#f3f3ee',
      scrollThumb: '#cecdc4',
      scrollThumbHover: '#a8a79d',
    },
  },
  {
    id: 'gris-moyen',
    label: 'Gris moyen',
    polarity: 'light',
    dotColor: '#c4c3bc',
    dotBorder: '#8c8b84',
    vars: {
      bg: '#f0efeb',
      surface: '#f7f6f3',
      surfaceGlass: 'rgba(240, 239, 235, 0.96)',
      sidebar: '#e7e6e1',
      subsurface: '#e9e8e3',
      subsurfaceMuted: '#dfded8',
      hover: '#dfded8',
      activeBg: '#d5d4cd',
      border: '#d6d5ce',
      borderSoft: '#e2e1da',
      borderStrong: '#bebdb5',
      text: '#18181b',
      textSecondary: '#36363a',
      textMuted: '#5b5b56',
      textSubtle: '#85857e',
      accent: '#18181b',
      accentHover: '#2c2c30',
      accentSoft: 'rgba(24, 24, 27, 0.09)',
      accentSoftBorder: 'rgba(24, 24, 27, 0.28)',
      accentBtnBg: '#27272a',
      accentBtnHover: '#18181b',
      accentBtnText: '#ffffff',
      scrollTrack: '#e7e6e1',
      scrollThumb: '#bdbcb4',
      scrollThumbHover: '#9a9991',
    },
  },
  {
    id: 'marron',
    label: 'Marron',
    polarity: 'light',
    dotColor: '#5e361c',
    dotBorder: '#472713',
    vars: {
      bg: '#f6f0e8',
      surface: '#fbf7f2',
      surfaceGlass: 'rgba(246, 240, 232, 0.96)',
      sidebar: '#efe6da',
      subsurface: '#efe6da',
      subsurfaceMuted: '#e6dacb',
      hover: '#e8dccd',
      activeBg: '#e1d0bc',
      border: '#dfd1bf',
      borderSoft: '#eae0d2',
      borderStrong: '#cbb8a1',
      text: '#24170e',
      textSecondary: '#4a3222',
      textMuted: '#725744',
      textSubtle: '#9c826f',
      accent: '#5e361c',
      accentHover: '#472713',
      accentSoft: 'rgba(94, 54, 28, 0.1)',
      accentSoftBorder: 'rgba(94, 54, 28, 0.32)',
      accentBtnBg: '#5e361c',
      accentBtnHover: '#472713',
      accentBtnText: '#ffffff',
      scrollTrack: '#efe6da',
      scrollThumb: '#cbb8a1',
      scrollThumbHover: '#ab947a',
    },
  },
  {
    id: 'sombre',
    label: 'Sombre',
    polarity: 'dark',
    dotColor: '#ec4899',
    dotBorder: '#db2777',
    vars: {
      bg: '#111111',
      surface: '#1b1b1b',
      surfaceGlass: 'rgba(22, 22, 22, 0.95)',
      sidebar: '#151515',
      subsurface: '#18181b',
      subsurfaceMuted: '#141414',
      hover: '#262626',
      activeBg: 'rgba(236, 72, 153, 0.16)',
      border: '#2c2c2c',
      borderSoft: '#242424',
      borderStrong: '#3f3f46',
      text: '#f5f5f5',
      textSecondary: '#d4d4d4',
      textMuted: '#a8a8a8',
      textSubtle: '#737373',
      accent: '#f472b6',
      accentHover: '#ec4899',
      accentSoft: 'rgba(236, 72, 153, 0.15)',
      accentSoftBorder: 'rgba(236, 72, 153, 0.45)',
      accentBtnBg: '#ec4899',
      accentBtnHover: '#db2777',
      accentBtnText: '#ffffff',
      scrollTrack: '#1f1f23',
      scrollThumb: '#52525b',
      scrollThumbHover: '#71717a',
    },
  },
  {
    id: 'gris-fonce',
    label: 'Gris foncé',
    polarity: 'dark',
    dotColor: '#52525b',
    dotBorder: '#71717a',
    vars: {
      bg: '#282828',
      surface: '#2f2f2f',
      surfaceGlass: 'rgba(38, 38, 38, 0.95)',
      sidebar: '#222222',
      subsurface: '#2b2b2b',
      subsurfaceMuted: '#242424',
      hover: '#383838',
      activeBg: '#3c3c3c',
      border: '#3e3e3e',
      borderSoft: '#333333',
      borderStrong: '#52525b',
      text: '#f4f4f5',
      textSecondary: '#d4d4d8',
      textMuted: '#a1a1aa',
      textSubtle: '#71717a',
      accent: '#e4e4e7',
      accentHover: '#ffffff',
      accentSoft: 'rgba(228, 228, 231, 0.12)',
      accentSoftBorder: 'rgba(228, 228, 231, 0.3)',
      accentBtnBg: '#52525b',
      accentBtnHover: '#63636e',
      accentBtnText: '#ffffff',
      scrollTrack: '#222222',
      scrollThumb: '#52525b',
      scrollThumbHover: '#71717a',
    },
  },
  {
    id: 'noir',
    label: 'Noir',
    polarity: 'dark',
    dotColor: '#27272a',
    dotBorder: '#52525b',
    vars: {
      bg: '#1b1b1b',
      surface: '#222222',
      surfaceGlass: 'rgba(27, 27, 27, 0.95)',
      sidebar: '#171717',
      subsurface: '#1f1f1f',
      subsurfaceMuted: '#161616',
      hover: '#2b2b2b',
      activeBg: '#2e2e2e',
      border: '#303030',
      borderSoft: '#262626',
      borderStrong: '#444444',
      text: '#f5f5f5',
      textSecondary: '#d4d4d4',
      textMuted: '#a3a3a3',
      textSubtle: '#737373',
      accent: '#e4e4e7',
      accentHover: '#ffffff',
      accentSoft: 'rgba(255, 255, 255, 0.1)',
      accentSoftBorder: 'rgba(255, 255, 255, 0.24)',
      accentBtnBg: '#3f3f46',
      accentBtnHover: '#52525b',
      accentBtnText: '#ffffff',
      scrollTrack: '#18181b',
      scrollThumb: '#4a4a52',
      scrollThumbHover: '#6b6b76',
    },
  },
  {
    id: 'noir-fonce',
    label: 'Noir foncé',
    polarity: 'dark',
    dotColor: '#0d0d0d',
    dotBorder: '#3f3f46',
    vars: {
      bg: '#101010',
      surface: '#171717',
      surfaceGlass: 'rgba(18, 18, 18, 0.96)',
      sidebar: '#121212',
      subsurface: '#161616',
      subsurfaceMuted: '#0e0e0e',
      hover: '#222222',
      activeBg: '#252525',
      border: '#262626',
      borderSoft: '#1e1e1e',
      borderStrong: '#383838',
      text: '#f5f5f5',
      textSecondary: '#d4d4d4',
      textMuted: '#9ca3af',
      textSubtle: '#6b7280',
      accent: '#e4e4e7',
      accentHover: '#ffffff',
      accentSoft: 'rgba(255, 255, 255, 0.09)',
      accentSoftBorder: 'rgba(255, 255, 255, 0.22)',
      accentBtnBg: '#333338',
      accentBtnHover: '#45454c',
      accentBtnText: '#ffffff',
      scrollTrack: '#141414',
      scrollThumb: '#3f3f46',
      scrollThumbHover: '#52525b',
    },
  },
];

const THEME_STORAGE_KEY = 'eaudit_onb_ui_theme_v2';
const LEGACY_THEME_STORAGE_KEY = 'eaudit_onb_ui_theme_v1';

const VALID_THEME_IDS = new Set<ThemeId>(THEME_DEFINITIONS.map((t) => t.id));

interface ThemeContextValue {
  themeId: ThemeId;
  themeDef: ThemeDefinition;
  polarity: ThemePolarity;
  setThemeId: (id: ThemeId) => void;
  togglePolarity: () => void;
  registerThemeHost: (el: HTMLElement | null) => void;
  themes: ThemeDefinition[];
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyThemeToElement(root: HTMLElement | null, def: ThemeDefinition) {
  if (!root) return;
  root.dataset.eauditTheme = def.id;
  root.classList.toggle('theme-dark', def.polarity === 'dark');

  const v = def.vars;
  root.style.setProperty('--theme-bg', v.bg);
  root.style.setProperty('--theme-surface', v.surface);
  root.style.setProperty('--theme-surface-glass', v.surfaceGlass);
  root.style.setProperty('--theme-sidebar', v.sidebar);
  root.style.setProperty('--theme-subsurface', v.subsurface);
  root.style.setProperty('--theme-subsurface-muted', v.subsurfaceMuted);
  root.style.setProperty('--theme-hover', v.hover);
  root.style.setProperty('--theme-active-bg', v.activeBg);
  root.style.setProperty('--theme-border', v.border);
  root.style.setProperty('--theme-border-soft', v.borderSoft);
  root.style.setProperty('--theme-border-strong', v.borderStrong);
  root.style.setProperty('--theme-text', v.text);
  root.style.setProperty('--theme-text-secondary', v.textSecondary);
  root.style.setProperty('--theme-text-muted', v.textMuted);
  root.style.setProperty('--theme-text-subtle', v.textSubtle);
  root.style.setProperty('--theme-accent', v.accent);
  root.style.setProperty('--theme-accent-hover', v.accentHover);
  root.style.setProperty('--theme-accent-soft', v.accentSoft);
  root.style.setProperty('--theme-accent-soft-border', v.accentSoftBorder);
  root.style.setProperty('--theme-accent-btn-bg', v.accentBtnBg);
  root.style.setProperty('--theme-accent-btn-hover', v.accentBtnHover);
  root.style.setProperty('--theme-accent-btn-text', v.accentBtnText);
  root.style.setProperty('--theme-scroll-track', v.scrollTrack);
  root.style.setProperty('--theme-scroll-thumb', v.scrollThumb);
  root.style.setProperty('--theme-scroll-thumb-hover', v.scrollThumbHover);
}

export function ThemeProvider({
  children,
  initialPolarity = 'light',
}: {
  children: ReactNode;
  initialPolarity?: ThemePolarity;
}) {
  const hostRef = useRef<HTMLElement | null>(null);
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved && VALID_THEME_IDS.has(saved as ThemeId)) {
        return saved as ThemeId;
      }
      const legacy = window.localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
      if (legacy === 'dark') return 'sombre';
    } catch {
      // Ignore storage errors
    }
    return initialPolarity === 'dark' ? 'sombre' : 'normal';
  });

  const themeDef = useMemo(
    () => THEME_DEFINITIONS.find((t) => t.id === themeId) ?? THEME_DEFINITIONS[0],
    [themeId]
  );

  const registerThemeHost = useCallback(
    (el: HTMLElement | null) => {
      hostRef.current = el;
      applyThemeToElement(el, themeDef);
    },
    [themeDef]
  );

  useEffect(() => {
    applyThemeToElement(hostRef.current, themeDef);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeDef.id);
      window.localStorage.setItem(LEGACY_THEME_STORAGE_KEY, themeDef.polarity);
    } catch {
      // Ignore storage errors
    }
  }, [themeDef]);

  const togglePolarity = () => {
    setThemeId((prev) => {
      const current = THEME_DEFINITIONS.find((t) => t.id === prev);
      return current?.polarity === 'dark' ? 'normal' : 'sombre';
    });
  };

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeId,
      themeDef,
      polarity: themeDef.polarity,
      setThemeId,
      togglePolarity,
      registerThemeHost,
      themes: THEME_DEFINITIONS,
    }),
    [themeId, themeDef, registerThemeHost]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
