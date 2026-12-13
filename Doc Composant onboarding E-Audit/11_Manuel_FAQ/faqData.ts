import rawFaqData from './faqData.json';

export interface FaqQuestion {
  numero: number;
  code: string;
  question: string;
  reponse: string;
  exemple_commande: string | null;
}

export interface FaqDomain {
  domaine_numero: number;
  titre: string;
  plage_questions: string;
  questions: FaqQuestion[];
}

export interface FaqManualData {
  titre: string;
  version: string;
  public_cible: string[];
  objectifs: string[];
  total_domaines: number;
  total_questions: number;
  domaines: FaqDomain[];
}

export const FAQ_MANUAL_DATA: FaqManualData = rawFaqData as FaqManualData;

export const FAQ_DOMAIN_SHORT_TITLES: Record<number, string> = {
  1: 'Suite & Bénéfices',
  2: 'Connexion & Compte',
  3: 'Interface & Boutons',
  4: 'Démarrer & Modes',
  5: 'Commandes & Variables',
  6: 'Phase préparation',
  7: 'Tests & Couverture',
  8: 'FRAP & Rapports',
  9: 'E-révision comptable',
  10: 'Autres outils & Conseils',
};

export function getFaqDomainShortTitle(domainNumber: number, fallbackTitle: string): string {
  return FAQ_DOMAIN_SHORT_TITLES[domainNumber] ?? fallbackTitle;
}
