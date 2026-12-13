import {
  DEMARRER_TREE,
  LogicielTreeEntry,
  PhaseOrCycleEntry,
  EtapeEntry,
  ModeEntry,
} from '../data/commandsData';
import {
  MISSION_STEP_DATA_MAP,
  MissionStepDataId,
  MissionStepStructuredData,
} from '../data/missionStepData';
import {
  AtelierChatMessage,
  AtelierScreenMode,
  AtelierState,
  AtelierTable,
  AtelierTableAction,
} from '../types/atelier';

function structuredStepToTables(stepId: MissionStepDataId, prefix: string): AtelierTable[] {
  const data: MissionStepStructuredData | undefined = MISSION_STEP_DATA_MAP[stepId];
  if (!data) return [];

  if (data.kind === 'type1') {
    const metaRows = data.metadata.map((m) => [m.label, m.value]);
    const allCols =
      data.ungroupedColumns.length > 0 || data.columnGroups.length > 0
        ? [...data.ungroupedColumns, ...data.columnGroups.flatMap((g) => g.columns)]
        : data.rows[0]
          ? Object.keys(data.rows[0])
          : [];

    const dataRows = data.rows.map((row) =>
      allCols.map((col) => (row[col] !== undefined && row[col] !== null ? String(row[col]) : ''))
    );

    return [
      {
        id: `${prefix}-meta`,
        title: `${data.rootTitle} — Identification`,
        kind: 'meta',
        headers: ['Paramètre', 'Valeur'],
        rows: metaRows,
      },
      {
        id: `${prefix}-main`,
        title: data.rootTitle,
        subtitle: `${dataRows.length} contrôles · Norme CRIPP`,
        kind: 'data',
        headers: allCols,
        rows: dataRows,
      },
    ];
  }

  if (data.kind === 'type2') {
    return data.tables.map((tbl, idx) => {
      const headers = tbl.rows[0] ? Object.keys(tbl.rows[0]) : ['Rubrique'];
      const rows = tbl.rows.map((r) =>
        headers.map((h) => (r[h] !== undefined && r[h] !== null ? String(r[h]) : ''))
      );
      const isObj =
        tbl.title.toLowerCase().includes('objectif') ||
        tbl.title.toLowerCase().includes('travaux');
      const isResults = tbl.title.toLowerCase().includes('résultat');
      return {
        id: `${prefix}-t${idx + 1}`,
        title: tbl.title,
        kind: tbl.isMainTable
          ? 'data'
          : isResults
            ? 'results'
            : isObj
              ? 'objectives'
              : 'meta',
        headers,
        rows,
      };
    });
  }

  // type3 (FRAP)
  const tables: AtelierTable[] = [
    {
      id: `${prefix}-frap-meta`,
      title: `${data.rootTitle} — Fiche d'identification`,
      kind: 'meta',
      headers: ['Rubrique', 'Détail'],
      rows: data.metadata.map((m) => [m.label, m.value]),
    },
  ];

  data.sections.forEach((sec, idx) => {
    tables.push({
      id: `${prefix}-frap-sec-${idx + 1}`,
      title: sec.title,
      kind: 'frap-section',
      headers: [sec.title],
      rows: [[sec.content]],
    });
  });

  return tables;
}

export function buildScreenPresetState(screen: AtelierScreenMode): Partial<AtelierState> {
  const nowLabel = new Date().toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (screen === 'programme') {
    const tables = structuredStepToTables('programme-travail-caisse', 'prg-caisse');
    return {
      screen: 'programme',
      selectedSoftwareId: 'e-audit-pro',
      selectedPhaseId: 'phase-preparation',
      selectedStepId: 'programme-travail',
      selectedModeId: 'normal',
      commandInput: MISSION_STEP_DATA_MAP['programme-travail-caisse'].command,
      activeTableId: 'prg-caisse-main',
      cursor: {
        tableId: 'prg-caisse-main',
        row: 0,
        col: 2,
        note: 'Point de contrôle initial ciblé',
        updatedAt: Date.now(),
      },
      messages: [
        {
          id: 'msg-prg-welcome',
          role: 'user',
          text: MISSION_STEP_DATA_MAP['programme-travail-caisse'].command,
          timestamp: nowLabel,
          commandMeta: {
            softwareLabel: 'E-audit pro',
            phaseLabel: 'Phase de préparation',
            stepLabel: 'Programme de travail',
            modeLabel: 'Normal',
          },
          tables: [],
        },
        {
          id: 'msg-prg-deliverable',
          role: 'assistant',
          text: 'Livrable généré : Programme de travail « Sécurité de la trésorerie caisse » (Norme 13.6). Faites un clic droit sur une cellule ou demandez à Gemini Live de manipuler les colonnes, les risques ou l’export.',
          timestamp: nowLabel,
          tables,
        },
      ],
    };
  }

  if (screen === 'couverture') {
    const tables = structuredStepToTables('feuille-couverture-caisse', 'couv-caisse');
    const mainTable = tables.find((t) => t.kind === 'data') ?? tables[tables.length - 1];
    return {
      screen: 'couverture',
      selectedSoftwareId: 'e-audit-pro',
      selectedPhaseId: 'phase-realisation',
      selectedStepId: 'feuille-couverture',
      selectedModeId: 'demo',
      commandInput: MISSION_STEP_DATA_MAP['feuille-couverture-caisse'].command,
      activeTableId: mainTable?.id ?? 'couv-caisse-t6',
      cursor: {
        tableId: mainTable?.id ?? 'couv-caisse-t6',
        row: 1,
        col: 8,
        note: 'Écart +600 000 FCFA sur BC-2026-014',
        updatedAt: Date.now(),
      },
      messages: [
        {
          id: 'msg-couv-cmd',
          role: 'user',
          text: MISSION_STEP_DATA_MAP['feuille-couverture-caisse'].command,
          timestamp: nowLabel,
          commandMeta: {
            softwareLabel: 'E-audit pro',
            phaseLabel: 'Phase de réalisation',
            stepLabel: 'Feuille couverture (Feuille de test)',
            modeLabel: 'Demo (Entraînement)',
          },
          tables: [],
        },
        {
          id: 'msg-couv-deliverable',
          role: 'assistant',
          text: 'Feuille de couverture AA050-Décaissements générée avec 15 bons de caisse, calculs d’écart, pointages CTR 1/2/3, assertions et conclusions automatiques.',
          timestamp: nowLabel,
          tables,
        },
      ],
    };
  }

  if (screen === 'frap') {
    const tables = structuredStepToTables('frap-caisse', 'frap-caisse');
    return {
      screen: 'frap',
      selectedSoftwareId: 'e-audit-pro',
      selectedPhaseId: 'phase-conclusion',
      selectedStepId: 'frap',
      selectedModeId: 'normal',
      commandInput: MISSION_STEP_DATA_MAP['frap-caisse'].command,
      activeTableId: 'frap-caisse-frap-sec-3',
      cursor: {
        tableId: 'frap-caisse-frap-sec-3',
        row: 0,
        col: 0,
        note: 'Section Constat factuel FRAP-001',
        updatedAt: Date.now(),
      },
      messages: [
        {
          id: 'msg-frap-cmd',
          role: 'user',
          text: MISSION_STEP_DATA_MAP['frap-caisse'].command,
          timestamp: nowLabel,
          commandMeta: {
            softwareLabel: 'E-audit pro',
            phaseLabel: 'Phase de conclusion',
            stepLabel: 'FRAP (Feuille de Révélation et d’Analyse de Problème)',
            modeLabel: 'Normal',
          },
          tables: [],
        },
        {
          id: 'msg-frap-deliverable',
          role: 'assistant',
          text: 'FRAP-001 générée (Norme 14.3 Évaluation des constats) : Intitulé, Observation, Constat, Risque et Recommandation structurée avec pilotes et échéances.',
          timestamp: nowLabel,
          tables,
        },
      ],
    };
  }

  // free (sans étape de mission)
  const freeTable: AtelierTable = {
    id: 'free-sandbox-table',
    title: 'Espace libre — Synthèse personnalisée',
    subtitle: 'Table prête pour saisie ou commande via le menu Démarrer',
    kind: 'data',
    headers: ['N°', 'Sous-processus', 'Risque', 'Contrôle clé', 'Assertion', 'Document'],
    rows: [
      [
        '1',
        'Ouverture & clôture de caisse',
        'Cumul de tâches entre encaissement et comptabilisation',
        'Séparation des tâches et contrôle journalier par le superviseur',
        'Validité',
        'Brouillard de caisse signé',
      ],
      [
        '2',
        'Décaissements urgents',
        'Paiement sans pièce justificative originale',
        'Bon de caisse numéroté approuvé avant remise des fonds',
        'Exhaustivité',
        'Bon de caisse + facture originale',
      ],
      [
        '3',
        'Inventaires physiques inopinés',
        'Écart entre caisse physique et solde comptable 571',
        'PV d’inventaire contradictoire hebdomadaire',
        'Exactitude',
        'PV d’inventaire physique',
      ],
    ],
  };

  return {
    screen: 'free',
    selectedSoftwareId: 'e-audit-pro',
    selectedPhaseId: 'phase-preparation',
    selectedStepId: 'programme-travail',
    selectedModeId: 'avance',
    commandInput: `[Commande] : Programme de travail\n[Processus] = Revue des factures d’achat\n[Risque critique] : vol, fraude\n[Périmètre] = consommables bureautiques S1\n[Nb de lignes] = 10`,
    activeTableId: freeTable.id,
    cursor: {
      tableId: freeTable.id,
      row: 0,
      col: 2,
      note: 'Zone de commande libre sans étape figée',
      updatedAt: Date.now(),
    },
    messages: [
      {
        id: 'msg-free-intro',
        role: 'assistant',
        text: 'Mode sans étape imposée activé : utilisez le bouton Démarrer ou saisissez une commande personnalisée ci-dessous (ou demandez à Gemini Live de la rédiger) pour générer un nouveau tableau d’audit.',
        timestamp: nowLabel,
        tables: [freeTable],
      },
    ],
  };
}

export function createInitialAtelierState(): AtelierState {
  const base = buildScreenPresetState('couverture');
  return {
    screen: base.screen ?? 'couverture',
    selectedSoftwareId: base.selectedSoftwareId ?? 'e-audit-pro',
    selectedPhaseId: base.selectedPhaseId ?? 'phase-realisation',
    selectedStepId: base.selectedStepId ?? 'feuille-couverture',
    selectedModeId: base.selectedModeId ?? 'demo',
    commandInput: base.commandInput ?? '',
    activeTableId: base.activeTableId ?? 'couv-caisse-t6',
    cursor: base.cursor ?? null,
    contextMenu: null,
    messages: base.messages ?? [],
    lastUpdatedAt: Date.now(),
  };
}

export function findDemarrerSelection(
  softwareId?: string,
  phaseId?: string,
  stepId?: string,
  modeId?: string
): {
  software: LogicielTreeEntry;
  phase: PhaseOrCycleEntry;
  step: EtapeEntry;
  mode: ModeEntry;
} {
  const software =
    DEMARRER_TREE.find(
      (s) =>
        s.id === softwareId ||
        s.label.toLowerCase() === (softwareId || '').toLowerCase()
    ) ?? DEMARRER_TREE[0];

  const phase =
    software.phasesOrCycles.find(
      (p) =>
        p.id === phaseId || p.label.toLowerCase().includes((phaseId || '').toLowerCase())
    ) ?? software.phasesOrCycles[0];

  const step =
    phase.items.find(
      (i) =>
        i.id === stepId ||
        i.label.toLowerCase().includes((stepId || '').toLowerCase())
    ) ?? phase.items[0];

  const mode =
    step.modes.find(
      (m) =>
        m.id === modeId ||
        m.label.toLowerCase().includes((modeId || '').toLowerCase())
    ) ?? step.modes[0];

  return { software, phase, step, mode };
}

function parseCommandField(cmd: string, fieldNames: string[]): string | null {
  const lines = cmd.split(/\r?\n/);
  for (const line of lines) {
    for (const field of fieldNames) {
      const escaped = field.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\[?${escaped}\\]?\\s*[:=]\\s*(.+)`, 'i');
      const match = line.match(regex);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
  }
  return null;
}

export function generateDeliverableFromCommand(
  commandText: string,
  meta?: AtelierChatMessage['commandMeta']
): { message: AtelierChatMessage; preferredScreen: AtelierScreenMode } {
  const ts = new Date().toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const lower = commandText.toLowerCase();
  const commandField =
    parseCommandField(commandText, ['Command', 'Commande']) ?? 'Étape personnalisée';
  const processus =
    parseCommandField(commandText, ['Processus']) ?? 'Sécurité de la trésorerie caisse';
  const modeleStr = parseCommandField(commandText, ['Modele', 'Modele de test']);
  const nbLignesRaw = parseCommandField(commandText, ['Nb de lignes', 'Nb de questions']);
  const nbLignes = Math.max(3, Math.min(20, Number.parseInt(nbLignesRaw || '6', 10) || 6));

  let preferredScreen: AtelierScreenMode = 'free';
  let baseTables: AtelierTable[] = [];

  if (lower.includes('couverture') || lower.includes('aa0') || lower.includes('aa200') || lower.includes('dd040')) {
    preferredScreen = 'couverture';
    baseTables = structuredStepToTables('feuille-couverture-caisse', `cmd-${Date.now()}`);
  } else if (lower.includes('/frap') || lower.includes('= frap') || lower.includes(': frap')) {
    preferredScreen = 'frap';
    baseTables = structuredStepToTables('frap-caisse', `cmd-${Date.now()}`);
  } else if (lower.includes('programme de travail')) {
    preferredScreen = 'programme';
    baseTables = structuredStepToTables('programme-travail-caisse', `cmd-${Date.now()}`);
  } else if (lower.includes('cartographie')) {
    baseTables = structuredStepToTables('cartographie-risques-caisse', `cmd-${Date.now()}`);
  }

  if (modeleStr) {
    const customCols = modeleStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (customCols.length >= 2) {
      const generatedRows: string[][] = Array.from({ length: nbLignes }).map((_, rIdx) =>
        customCols.map((col, cIdx) => {
          const cl = col.toLowerCase();
          if (cl === 'no' || cl === 'n°' || cl === 'n') return String(rIdx + 1);
          if (cl.includes('processus')) return processus;
          if (cl.includes('compte')) return `571${String(rIdx + 1).padStart(2, '0')}0`;
          if (cl.includes('site')) return rIdx % 2 === 0 ? 'Siège Plateau' : 'Agence Marcory';
          if (cl.includes('risque')) return `Risque d'anomalie sur ${processus} (#${rIdx + 1})`;
          if (cl.includes('probabilit')) return String(((rIdx % 4) + 2));
          if (cl.includes('impact')) return String(((rIdx % 3) + 3));
          if (cl.includes('criticit')) return rIdx % 2 === 0 ? 'Élevée (12)' : 'Modérée (6)';
          if (cl.includes('assertion')) return ['Validité', 'Exhaustivité', 'Évaluation', 'Exactitude'][rIdx % 4];
          if (cl.includes('solde bg')) return `${(rIdx + 1) * 150000}`;
          if (cl.includes('solde pv')) return rIdx === 1 ? '120000' : `${(rIdx + 1) * 150000}`;
          if (cl.includes('document')) return 'PV / Facture originale / Brouillard signé';
          if (cl.includes('contr')) return `Vérifier la conformité et le visa hiérarchique (#${rIdx + 1})`;
          return `${col} — ${processus} (${cIdx + 1}.${rIdx + 1})`;
        })
      );
      baseTables = [
        {
          id: `cmd-custom-${Date.now()}`,
          title: `${commandField} — ${processus}`,
          subtitle: `Modèle dynamique (${customCols.length} colonnes × ${generatedRows.length} lignes)`,
          kind: 'data',
          headers: customCols,
          rows: generatedRows,
        },
      ];
    }
  } else if (baseTables.length === 0) {
    const defaultCols = ['N°', 'Domaine / Processus', 'Risque clé', 'Contrôle d’audit', 'Assertion', 'Document'];
    baseTables = [
      {
        id: `cmd-gen-${Date.now()}`,
        title: `${commandField} — ${processus}`,
        subtitle: `Généré à la demande (${nbLignes} lignes)`,
        kind: 'data',
        headers: defaultCols,
        rows: Array.from({ length: nbLignes }).map((_, idx) => [
          String(idx + 1),
          processus,
          `Anomalie potentielle n°${idx + 1} sur ${processus}`,
          `Tester l'approbation, la traçabilité et le rapprochement (#${idx + 1})`,
          ['Validité', 'Exhaustivité', 'Évaluation'][idx % 3],
          'Pièce justificative & visa DAF',
        ]),
      },
    ];
  }

  const msg: AtelierChatMessage = {
    id: `msg-out-${Date.now()}`,
    role: 'assistant',
    text: `Commande exécutée : ${commandField} (${processus}). ${baseTables.length} tableau(x) généré(s) et prêt(s) pour le menu contextuel et les outils MCP.`,
    timestamp: ts,
    commandMeta: meta,
    tables: baseTables,
  };

  return { message: msg, preferredScreen };
}

export function parseNumericValue(raw: string): number | null {
  if (!raw) return null;
  const cleaned = raw
    .replace(/\u00a0/g, ' ')
    .replace(/fcfa|eur|usd|xof|\s+/gi, '')
    .replace(/,/g, '.');
  if (!/^[-+]?\d+(\.\d+)?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function formatMoneyFr(num: number): string {
  return Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function applyAtelierTableAction(
  table: AtelierTable,
  action: AtelierTableAction,
  targetRow = 0,
  targetCol = 0,
  options?: { columnName?: string; sampleSize?: number }
): { updatedTable: AtelierTable; summary: string } {
  const clone: AtelierTable = {
    ...table,
    headers: [...table.headers],
    rows: table.rows.map((r) => [...r]),
    totalRow: table.totalRow ? [...table.totalRow] : table.totalRow,
  };

  const safeRow = Math.max(0, Math.min(targetRow, Math.max(0, clone.rows.length - 1)));
  const safeCol = Math.max(0, Math.min(targetCol, Math.max(0, clone.headers.length - 1)));

  switch (action) {
    case 'insert_row': {
      const emptyRow = clone.headers.map((h, i) => {
        const hl = h.toLowerCase();
        if (i === 0 && (hl === 'no' || hl === 'n°' || hl === '#')) {
          return String(clone.rows.length + 1);
        }
        return '';
      });
      const insertAt = clone.rows.length > 0 ? safeRow + 1 : 0;
      clone.rows.splice(insertAt, 0, emptyRow);
      clone.lastAction = `Ligne insérée à l'index ${insertAt + 1}`;
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'duplicate_row': {
      if (clone.rows.length === 0) {
        return { updatedTable: clone, summary: 'Aucune ligne à dupliquer' };
      }
      const dup = [...clone.rows[safeRow]];
      clone.rows.splice(safeRow + 1, 0, dup);
      clone.lastAction = `Ligne ${safeRow + 1} dupliquée`;
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'delete_row': {
      if (clone.rows.length === 0) {
        return { updatedTable: clone, summary: 'Aucune ligne à supprimer' };
      }
      clone.rows.splice(safeRow, 1);
      clone.lastAction = `Ligne ${safeRow + 1} supprimée`;
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'clear_rows': {
      clone.rows = clone.rows.map((r, rIdx) =>
        r.map((_, cIdx) => (cIdx === 0 ? String(rIdx + 1) : ''))
      );
      clone.lastAction = 'Contenu des lignes réinitialisé';
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'insert_column': {
      const colName = options?.columnName?.trim() || `Colonne_${clone.headers.length + 1}`;
      const insertAt = clone.headers.length > 0 ? safeCol + 1 : 0;
      clone.headers.splice(insertAt, 0, colName);
      clone.rows = clone.rows.map((r) => {
        const next = [...r];
        next.splice(insertAt, 0, '');
        return next;
      });
      clone.lastAction = `Colonne « ${colName} » ajoutée`;
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'delete_column': {
      if (clone.headers.length <= 1) {
        return { updatedTable: clone, summary: 'Impossible de supprimer la dernière colonne' };
      }
      const removed = clone.headers.splice(safeCol, 1)[0];
      clone.rows = clone.rows.map((r) => {
        const next = [...r];
        next.splice(safeCol, 1);
        return next;
      });
      clone.lastAction = `Colonne « ${removed} » supprimée`;
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'add_ctr_columns': {
      const colsToAdd = ['CTR 1', 'CTR 2', 'CTR 3'].filter(
        (c) => !clone.headers.some((h) => h.toLowerCase() === c.toLowerCase())
      );
      if (colsToAdd.length === 0) {
        return { updatedTable: clone, summary: 'Colonnes CTR 1..3 déjà présentes' };
      }
      clone.headers.push(...colsToAdd);
      clone.rows = clone.rows.map((r) => [...r, ...colsToAdd.map(() => '+')]);
      clone.lastAction = `${colsToAdd.length} colonne(s) CTR ajoutée(s)`;
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'add_pointage_columns': {
      const colsToAdd = ['Pointage', 'Conclusion'].filter(
        (c) => !clone.headers.some((h) => h.toLowerCase() === c.toLowerCase())
      );
      if (colsToAdd.length === 0) {
        return { updatedTable: clone, summary: 'Colonnes de pointage déjà présentes' };
      }
      clone.headers.push(...colsToAdd);
      clone.rows = clone.rows.map((r) => [
        ...r,
        ...colsToAdd.map((c) => (c === 'Pointage' ? '+' : 'Satisfaisant')),
      ]);
      clone.lastAction = 'Colonnes de pointage ajoutées';
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'arithmetic_validation':
    case 'arithmetic_mouvement':
    case 'arithmetic_rapprochement':
    case 'arithmetic_separation':
    case 'arithmetic_estimation': {
      const numColIndices: number[] = [];
      clone.headers.forEach((h, idx) => {
        const hl = h.toLowerCase();
        if (
          hl.includes('montant') ||
          hl.includes('solde') ||
          hl.includes('ouverture') ||
          hl.includes('acquisition') ||
          hl.includes('cession') ||
          hl.includes('taux') ||
          hl.includes('base')
        ) {
          numColIndices.push(idx);
        }
      });

      let ecartIdx = clone.headers.findIndex(
        (h) => h.toLowerCase().includes('ecart') || h.toLowerCase().includes('écart')
      );
      if (ecartIdx === -1) {
        clone.headers.push('Écart calculé');
        ecartIdx = clone.headers.length - 1;
        clone.rows = clone.rows.map((r) => [...r, '0']);
      }

      clone.rows = clone.rows.map((row) => {
        const next = [...row];
        const values = numColIndices.map((idx) => parseNumericValue(next[idx] || '') ?? 0);
        let computed = 0;
        if (action === 'arithmetic_mouvement' && values.length >= 4) {
          computed = values[0] + values[1] - values[2] - values[3];
        } else if (action === 'arithmetic_estimation' && values.length >= 2) {
          computed = values[0] * values[1] - (values[2] ?? 0);
        } else if (action === 'arithmetic_validation' && values.length >= 3) {
          computed = values[0] + values[1] - values[2];
        } else if (values.length >= 2) {
          computed = values[0] - values[1];
        }
        next[ecartIdx] = computed === 0 ? '0' : `${computed > 0 ? '+' : ''}${formatMoneyFr(computed)}`;
        return next;
      });
      clone.schemaSummary =
        action === 'arithmetic_mouvement'
          ? 'Formule Mouvement appliquée : (A) Ouverture + (B) Entrées - (C) Sorties = (D) Théorique ; Écart = (D) - (E)'
          : action === 'arithmetic_estimation'
            ? 'Formule Estimation appliquée : Base (A) × Taux (B) = Calcul (C) ; Écart = (C) - (D)'
            : 'Formule Rapprochement/Validation appliquée : Montant (A) - Justifié (B) = Écart (C)';
      clone.lastAction = `Calcul arithmétique (${action.replace('arithmetic_', '')}) exécuté`;
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'evaluate_risks':
    case 'apply_risk_colors': {
      let critIdx = clone.headers.findIndex((h) => h.toLowerCase().includes('criticit'));
      if (critIdx === -1) {
        clone.headers.push('Criticité');
        critIdx = clone.headers.length - 1;
        clone.rows = clone.rows.map((r) => [...r, '']);
      }
      clone.rows = clone.rows.map((row, idx) => {
        const next = [...row];
        const joined = next.join(' ').toLowerCase();
        if (!next[critIdx]) {
          if (joined.includes('non-satisfaisant') || joined.includes('élev') || joined.includes('vol') || joined.includes('détourn')) {
            next[critIdx] = 'Élevée (12)';
          } else if (idx % 3 === 0) {
            next[critIdx] = 'Élevée (9)';
          } else {
            next[critIdx] = 'Modérée (6)';
          }
        }
        return next;
      });
      clone.lastAction = 'Matrice de criticité évaluée et colorée';
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'sample_random':
    case 'sample_systematic':
    case 'sample_monetary': {
      const sampleCount = Math.min(options?.sampleSize ?? 5, clone.rows.length);
      let selIdx = clone.headers.findIndex((h) => h.toLowerCase().includes('échantillon'));
      if (selIdx === -1) {
        clone.headers.push('Échantillon retenu');
        selIdx = clone.headers.length - 1;
        clone.rows = clone.rows.map((r) => [...r, 'Non']);
      }
      const step = Math.max(1, Math.floor(clone.rows.length / Math.max(1, sampleCount)));
      let picked = 0;
      clone.rows = clone.rows.map((row, idx) => {
        const next = [...row];
        const choose =
          action === 'sample_monetary'
            ? idx < sampleCount
            : idx % step === 0 && picked < sampleCount;
        if (choose) {
          picked++;
          next[selIdx] = `Sélectionné (${action.replace('sample_', '').toUpperCase()})`;
        } else {
          next[selIdx] = 'Hors échantillon';
        }
        return next;
      });
      clone.lastAction = `Échantillonnage ${action.replace('sample_', '')} exécuté (${picked} lignes retenues)`;
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'fraud_benford':
    case 'fraud_duplicates':
    case 'fraud_outliers': {
      let flagIdx = clone.headers.findIndex((h) => h.toLowerCase().includes('alerte fraude'));
      if (flagIdx === -1) {
        clone.headers.push('Alerte Fraude');
        flagIdx = clone.headers.length - 1;
        clone.rows = clone.rows.map((r) => [...r, 'RAS']);
      }
      clone.rows = clone.rows.map((row) => {
        const next = [...row];
        const joined = next.join(' ').toLowerCase();
        const suspicious =
          joined.includes('aucune pièce') ||
          joined.includes('non-satisfaisant') ||
          joined.includes('600 000') ||
          joined.includes('non');
        next[flagIdx] = suspicious ? 'Anomalie critique (À investiguer)' : 'Conforme';
        return next;
      });
      clone.lastAction = `Analyse anti-fraude (${action.replace('fraud_', '')}) terminée`;
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'workpaper_totalisation': {
      const totals = clone.headers.map((h, cIdx) => {
        if (cIdx === 0) return 'TOTAL';
        let sum = 0;
        let hasNum = false;
        clone.rows.forEach((r) => {
          const val = parseNumericValue(r[cIdx] || '');
          if (val !== null && !h.toLowerCase().includes('no') && !h.toLowerCase().includes('n°')) {
            sum += val;
            hasNum = true;
          }
        });
        return hasNum ? formatMoneyFr(sum) : '';
      });
      clone.totalRow = totals;
      clone.lastAction = 'Ligne de totalisation papier de travail activée';
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'workpaper_schema': {
      clone.schemaSummary =
        'Schéma de calcul : [Col A] Montant décaissé - [Col B] Montant justifié = [Col C] Écart · Vérification double signature CTR 1/2/3.';
      clone.lastAction = 'Schéma de calcul ajouté sous la table';
      return { updatedTable: clone, summary: clone.lastAction };
    }

    case 'workpaper_crossref': {
      clone.crossRefNote =
        'Cross-Réf. Documentaire : [AA050] Rapproché avec Brouillard de caisse 571, PV d’inventaire et Grand-livre SYSCOHADA.';
      clone.lastAction = 'Cross-référence horizontale ajoutée';
      return { updatedTable: clone, summary: clone.lastAction };
    }

    default:
      clone.lastAction = `Action ${action} appliquée`;
      return { updatedTable: clone, summary: clone.lastAction };
  }
}

export function exportTableToFormat(
  table: AtelierTable,
  format: 'markdown' | 'csv' | 'json' | 'word_doc'
): { filename: string; mimeType: string; content: string } {
  const safeBase = table.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40) || 'eaudit_table';

  if (format === 'json') {
    return {
      filename: `${safeBase}.json`,
      mimeType: 'application/json',
      content: JSON.stringify(
        {
          id: table.id,
          title: table.title,
          headers: table.headers,
          rows: table.rows,
          totalRow: table.totalRow ?? null,
        },
        null,
        2
      ),
    };
  }

  if (format === 'csv') {
    const esc = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [
      table.headers.map(esc).join(';'),
      ...table.rows.map((r) => r.map(esc).join(';')),
    ];
    if (table.totalRow) {
      lines.push(table.totalRow.map(esc).join(';'));
    }
    return {
      filename: `${safeBase}.csv`,
      mimeType: 'text/csv;charset=utf-8',
      content: '\uFEFF' + lines.join('\n'),
    };
  }

  if (format === 'word_doc') {
    const ths = table.headers
      .map(
        (h) =>
          `<th style="background:#8B0000;color:#ffffff;padding:8px;border:1px solid #cbd5e1;text-align:left;">${h}</th>`
      )
      .join('');
    const trs = table.rows
      .map(
        (r) =>
          `<tr>${r
            .map((c) => `<td style="padding:7px;border:1px solid #cbd5e1;">${c}</td>`)
            .join('')}</tr>`
      )
      .join('');
    return {
      filename: `${safeBase}.doc`,
      mimeType: 'application/msword',
      content: `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${table.title}</title></head><body style="font-family:Calibri,Arial,sans-serif;"><h2>${table.title}</h2><table style="border-collapse:collapse;width:100%;font-size:12px;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></body></html>`,
    };
  }

  // markdown
  const headerLine = `| ${table.headers.join(' | ')} |`;
  const sepLine = `| ${table.headers.map(() => '---').join(' | ')} |`;
  const rowLines = table.rows.map((r) => `| ${r.map((c) => c.replace(/\n/g, ' ')).join(' | ')} |`);
  return {
    filename: `${safeBase}.md`,
    mimeType: 'text/markdown;charset=utf-8;',
    content: `### ${table.title}\n\n${headerLine}\n${sepLine}\n${rowLines.join('\n')}\n`,
  };
}

/**
 * Fusionne de nouvelles rubriques ([Modele], [Modele de test], [Extension]) et/ou variables
 * personnalisées ([Processus], [Nb de lignes], [Directive], etc.) dans une commande E-audit.
 */
export function mergeCommandRubriques(
  baseCommand: string,
  options?: {
    addRubriques?: string[] | string;
    rubriqueTarget?: 'Modele' | 'Modele de test' | 'Extension';
    customVariables?: Record<string, string>;
  }
): string {
  if (!options) return baseCommand;

  const rawRubriques = Array.isArray(options.addRubriques)
    ? options.addRubriques
    : typeof options.addRubriques === 'string'
      ? options.addRubriques.split(',').map((s) => s.trim())
      : [];
  const rubriquesToAdd = rawRubriques.map((r) => r.trim()).filter(Boolean);
  const customVars =
    options.customVariables && typeof options.customVariables === 'object'
      ? options.customVariables
      : {};

  let lines = baseCommand.replace(/\r\n/g, '\n').split('\n');
  const usesBullets = lines.some((l) => l.trim().startsWith('- ['));
  const linePrefix = usesBullets ? '- ' : '';

  // 1. Appliquer les variables personnalisées ([Key] = Value ou [Key] : Value)
  for (const [rawKey, rawVal] of Object.entries(customVars)) {
    const cleanKey = rawKey.replace(/^\[|\]$/g, '').trim();
    const cleanVal = String(rawVal ?? '').trim();
    if (!cleanKey || !cleanVal) continue;

    const escaped = cleanKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const keyRegex = new RegExp(`^(\\s*(?:-\\s*)?)\\[${escaped}\\]\\s*([:=])`, 'i');
    let replaced = false;
    lines = lines.map((line) => {
      const m = line.match(keyRegex);
      if (m) {
        replaced = true;
        return `${m[1]}[${cleanKey}] ${m[2]} ${cleanVal}`;
      }
      return line;
    });
    if (!replaced) {
      const nbIdx = lines.findIndex((l) => /^\s*(?:-\s*)?\[Nb de lignes\]/i.test(l));
      const newLine = `${linePrefix}[${cleanKey}] = ${cleanVal}`;
      if (nbIdx >= 0 && cleanKey.toLowerCase() !== 'nb de lignes') {
        lines.splice(nbIdx, 0, newLine);
      } else {
        lines.push(newLine);
      }
    }
  }

  // 2. Ajouter de nouvelles rubriques dans [Modele] / [Modele de test] / [Extension]
  if (rubriquesToAdd.length > 0) {
    const preferredTarget = options.rubriqueTarget;
    const targetCandidates: ('Modele' | 'Modele de test' | 'Extension')[] = preferredTarget
      ? [preferredTarget]
      : ['Modele', 'Modele de test', 'Extension'];

    let matchedLineIdx = -1;
    let matchedField: 'Modele' | 'Modele de test' | 'Extension' =
      preferredTarget || 'Modele';

    for (const candidate of targetCandidates) {
      const escaped = candidate.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const idx = lines.findIndex((l) =>
        new RegExp(`^\\s*(?:-\\s*)?\\[${escaped}\\]\\s*[:=]`, 'i').test(l)
      );
      if (idx >= 0) {
        matchedLineIdx = idx;
        matchedField = candidate;
        break;
      }
    }

    if (matchedLineIdx >= 0) {
      const targetLine = lines[matchedLineIdx];
      const match = targetLine.match(/^(\s*(?:-\s*)?\[[^\]]+\]\s*[:=]\s*)(.*)$/);
      if (match) {
        const existingItems = match[2]
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const existingLower = new Set(existingItems.map((s) => s.toLowerCase()));
        for (const rub of rubriquesToAdd) {
          if (!existingLower.has(rub.toLowerCase())) {
            existingItems.push(rub);
            existingLower.add(rub.toLowerCase());
          }
        }
        lines[matchedLineIdx] = `${match[1]}${existingItems.join(', ')}`;
      }
    } else {
      // Déduire [Modele de test] automatiquement sur une feuille de couverture si non précisé
      if (!preferredTarget && /feuille couverture|couverture/i.test(baseCommand)) {
        matchedField = 'Modele de test';
      }
      const newRubriqueLine = `${linePrefix}[${matchedField}] : ${rubriquesToAdd.join(', ')}`;
      const nbIdx = lines.findIndex((l) => /^\s*(?:-\s*)?\[Nb de lignes\]/i.test(l));
      if (nbIdx >= 0) {
        lines.splice(nbIdx, 0, newRubriqueLine);
      } else {
        lines.push(newRubriqueLine);
      }
    }
  }

  return lines.join('\n').trim();
}

