import rawEtudeCasData from './etudeCasData.json';

export type EtudeCasChoiceKey = 'A' | 'B' | 'C' | 'D';

export interface EtudeCasVariableExplanation {
  'Commande no': number;
  'Etape de mission': string;
  Commande: string;
  Quoi: string;
  Pourquoi: string;
  Comment: string;
  'Correlation avec les autres Commandes': string;
}

export interface EtudeCasItem {
  QCM_no: number;
  Logiciel: string;
  Phase: string;
  Etape_de_mission: string;
  Norme_CRIPP: string;
  Cible_concernee: string;
  Etude_de_cas: string;
  Question: string;
  Choix_de_reponses: Record<EtudeCasChoiceKey, string>;
  Bonne_reponse: EtudeCasChoiceKey;
  Analyse_des_autres_choix: Record<string, string | undefined>;
  Explication_variables_bonne_reponse: EtudeCasVariableExplanation[];
}

export interface EtudeCasSoftwareGroup {
  softwareNumber: number;
  id: string;
  logiciel: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  cases: EtudeCasItem[];
}

export interface EtudeCasDataSet {
  softwares: EtudeCasSoftwareGroup[];
}

export const ETUDE_CAS_DATA = rawEtudeCasData as unknown as EtudeCasDataSet;

export const TOTAL_ETUDE_CAS = ETUDE_CAS_DATA.softwares.reduce(
  (sum, sw) => sum + sw.cases.length,
  0
);

export function getEtudeCasKey(softwareId: string, qcmNo: number): string {
  return `${softwareId}::${qcmNo}`;
}
