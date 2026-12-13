export type AtelierScreenMode = 'programme' | 'couverture' | 'frap' | 'free';

export interface AtelierCellCoordinate {
  tableId: string;
  row: number;
  col: number;
  selectionMode?: 'cell' | 'row' | 'column';
  note?: string;
  updatedAt?: number;
}

export interface AtelierTable {
  id: string;
  title: string;
  subtitle?: string;
  kind: 'meta' | 'data' | 'frap-section' | 'objectives' | 'results';
  headers: string[];
  rows: string[][];
  totalRow?: string[] | null;
  schemaSummary?: string | null;
  crossRefNote?: string | null;
  lastAction?: string | null;
}

export interface AtelierCommandMeta {
  softwareLabel?: string;
  phaseLabel?: string;
  stepLabel?: string;
  modeLabel?: string;
}

export interface AtelierChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: string;
  commandMeta?: AtelierCommandMeta;
  tables: AtelierTable[];
}

export interface AtelierContextMenuState {
  open: boolean;
  variant: 'base' | 'templates';
  tableId: string;
  row: number;
  col: number;
  x?: number;
  y?: number;
  activeSection?: string;
  lastAction?: string;
}

export interface AtelierState {
  screen: AtelierScreenMode;
  selectedSoftwareId: string;
  selectedPhaseId: string;
  selectedStepId: string;
  selectedModeId: string;
  commandInput: string;
  activeTableId: string;
  cursor: AtelierCellCoordinate | null;
  contextMenu: AtelierContextMenuState | null;
  messages: AtelierChatMessage[];
  lastUpdatedAt: number;
}

export type AtelierTableAction =
  | 'enable_edit'
  | 'disable_edit'
  | 'insert_row'
  | 'duplicate_row'
  | 'delete_row'
  | 'clear_rows'
  | 'insert_column'
  | 'delete_column'
  | 'add_ctr_columns'
  | 'add_pointage_columns'
  | 'arithmetic_validation'
  | 'arithmetic_mouvement'
  | 'arithmetic_rapprochement'
  | 'arithmetic_separation'
  | 'arithmetic_estimation'
  | 'evaluate_risks'
  | 'apply_risk_colors'
  | 'sample_random'
  | 'sample_systematic'
  | 'sample_monetary'
  | 'fraud_benford'
  | 'fraud_duplicates'
  | 'fraud_outliers'
  | 'workpaper_totalisation'
  | 'workpaper_schema'
  | 'workpaper_crossref'
  | 'export_markdown'
  | 'export_csv'
  | 'export_json'
  | 'export_word_doc';

export interface McpToolCallPayload {
  id: string;
  name: string;
  args: Record<string, unknown>;
}
