import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  FolderUp,
  Layers,
  Lock,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

export type TemplateMenuImportFormat = 'word-tables' | 'word-report' | 'excel' | 'excel-multi';
export type TemplateMenuDesignMode = 'standard' | 'with-design';

interface AtelierTemplateContextMenuProps {
  isOpen: boolean;
  position: { x: number; y: number };
  isLocked?: boolean;
  onClose: () => void;
  onSwitchToBaseMenu: () => void;
  onImport: (format: TemplateMenuImportFormat, designMode: TemplateMenuDesignMode) => void;
  onImportIntegrale?: () => void;
  onExport: (format: TemplateMenuImportFormat, designMode: TemplateMenuDesignMode) => void;
  onExportIntegrale?: () => void;
  onDeleteStep?: () => void;
  onDeleteAllIntegrale?: () => void;
}

export const AtelierTemplateContextMenu: React.FC<AtelierTemplateContextMenuProps> = ({
  isOpen,
  position,
  isLocked = false,
  onClose,
  onSwitchToBaseMenu,
  onImport,
  onImportIntegrale,
  onExport,
  onExportIntegrale,
  onDeleteStep,
  onDeleteAllIntegrale,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [activeSubMenu, setActiveSubMenu] = useState<'import' | 'export' | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setActiveSubMenu(null);
      return;
    }

    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const winW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const winH = typeof window !== 'undefined' ? window.innerHeight : 800;
  const clampedX = Math.max(8, Math.min(position.x, winW - 310));
  const clampedY = Math.max(8, Math.min(position.y, winH - 360));

  const formatOptions: {
    format: TemplateMenuImportFormat;
    label: string;
    hint: string;
    icon: React.ReactNode;
  }[] = [
    {
      format: 'word-tables',
      label: 'Tables Word (.doc)',
      hint: 'Sans texte narratif',
      icon: <FileText className="h-3.5 w-3.5 text-sky-400 shrink-0" />,
    },
    {
      format: 'word-report',
      label: 'Rapport Word complet (.doc)',
      hint: 'Mise en page audit',
      icon: <FileText className="h-3.5 w-3.5 text-indigo-400 shrink-0" />,
    },
    {
      format: 'excel',
      label: 'Feuille Excel / CSV',
      hint: 'Onglet unique structuré',
      icon: <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400 shrink-0" />,
    },
    {
      format: 'excel-multi',
      label: 'Classeur Multi-onglets',
      hint: 'Plusieurs tables liées',
      icon: <Layers className="h-3.5 w-3.5 text-amber-400 shrink-0" />,
    },
  ];

  return (
    <div
      ref={menuRef}
      id="atelier-template-context-menu"
      data-demo-id="spec-context-unifie"
      style={{ left: `${clampedX}px`, top: `${clampedY}px` }}
      className="fixed z-[15000] w-[295px] rounded-xl border border-slate-700 bg-[#0f172a] p-1.5 text-xs text-slate-100 shadow-2xl"
    >
      {/* Header */}
      <div className="mb-1 flex items-center justify-between gap-2 border-b border-slate-800 px-2 py-1.5">
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold text-white">Templates Doc & Onglets</div>
          <div className="truncate text-[10px] text-slate-400">Menu contextuel n°2 · Mission</div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSwitchToBaseMenu();
            }}
            className="inline-flex items-center gap-1 rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-[10px] font-semibold text-amber-300 transition-colors hover:bg-slate-700"
            title="Basculer vers le Menu 1 (Actions Base : Lignes, Arithmétique, Risques...)"
          >
            <ArrowLeftRight className="h-3 w-3" />
            <span>Menu 1</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Fermer le menu"
            className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Importer */}
      <button
        type="button"
        disabled={isLocked}
        onClick={() => setActiveSubMenu((p) => (p === 'import' ? null : 'import'))}
        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition-colors ${
          isLocked
            ? 'cursor-not-allowed opacity-50'
            : activeSubMenu === 'import'
              ? 'bg-slate-800 text-white'
              : 'hover:bg-slate-800/80'
        }`}
      >
        <span className="flex items-center gap-2 font-medium">
          {isLocked ? (
            <Lock className="h-3.5 w-3.5 text-amber-400" />
          ) : (
            <Upload className="h-3.5 w-3.5 text-sky-400" />
          )}
          <span>Importer template</span>
        </span>
        <ChevronRight
          className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
            activeSubMenu === 'import' ? 'rotate-90' : ''
          }`}
        />
      </button>

      {activeSubMenu === 'import' && !isLocked && (
        <div className="my-1 space-y-1 rounded-lg border border-slate-800 bg-slate-950 p-1.5">
          {formatOptions.map((opt) => (
            <button
              key={`imp-${opt.format}`}
              type="button"
              onClick={() => {
                onImport(opt.format, 'standard');
                onClose();
              }}
              className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[11px] hover:bg-slate-800"
            >
              <span className="flex items-center gap-2 min-w-0">
                {opt.icon}
                <span className="truncate font-medium">{opt.label}</span>
              </span>
              <span className="text-[10px] text-slate-400 shrink-0">{opt.hint}</span>
            </button>
          ))}
        </div>
      )}

      {onImportIntegrale && (
        <button
          type="button"
          disabled={isLocked}
          onClick={() => {
            onImportIntegrale();
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 transition-colors hover:bg-slate-800/80 disabled:opacity-50"
        >
          <FolderUp className="h-3.5 w-3.5 text-emerald-400" />
          <span>Import intégral multi-fichiers</span>
        </button>
      )}

      {/* Exporter */}
      <button
        type="button"
        onClick={() => setActiveSubMenu((p) => (p === 'export' ? null : 'export'))}
        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition-colors ${
          activeSubMenu === 'export' ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/80'
        }`}
      >
        <span className="flex items-center gap-2 font-medium">
          <Download className="h-3.5 w-3.5 text-rose-400" />
          <span>Exporter template</span>
        </span>
        <ChevronRight
          className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
            activeSubMenu === 'export' ? 'rotate-90' : ''
          }`}
        />
      </button>

      {activeSubMenu === 'export' && (
        <div className="my-1 space-y-1 rounded-lg border border-slate-800 bg-slate-950 p-1.5">
          {formatOptions.map((opt) => (
            <button
              key={`exp-${opt.format}`}
              type="button"
              onClick={() => {
                onExport(opt.format, 'with-design');
                onClose();
              }}
              className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[11px] hover:bg-slate-800"
            >
              <span className="flex items-center gap-2 min-w-0">
                {opt.icon}
                <span className="truncate font-medium">{opt.label}</span>
              </span>
              <span className="text-[10px] text-slate-400 shrink-0">Avec design</span>
            </button>
          ))}
        </div>
      )}

      {onExportIntegrale && (
        <button
          type="button"
          onClick={() => {
            onExportIntegrale();
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 transition-colors hover:bg-slate-800/80"
        >
          <Layers className="h-3.5 w-3.5 text-amber-400" />
          <span>Export intégral du dossier (.doc)</span>
        </button>
      )}

      <div className="my-1 border-t border-slate-800" />

      {onDeleteStep && (
        <button
          type="button"
          disabled={isLocked}
          onClick={() => {
            onDeleteStep();
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-rose-300 transition-colors hover:bg-rose-950/60 disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Supprimer cette table / étape</span>
        </button>
      )}

      {onDeleteAllIntegrale && (
        <button
          type="button"
          disabled={isLocked}
          onClick={() => {
            onDeleteAllIntegrale();
            onClose();
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-rose-400 transition-colors hover:bg-rose-950/60 disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Réinitialiser hors couverture</span>
        </button>
      )}
    </div>
  );
};
