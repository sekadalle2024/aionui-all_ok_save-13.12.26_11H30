export type ClientStatus = 'autorise' | 'bloque' | 'suspendu' | 'en_attente';
export type RegistrationMode = 'cas1' | 'cas2';

export interface SaasSoftwareInfo {
  id: string;
  name: string;
}

export interface EvaluatedSoftwareSecurity {
  softwareId: string;
  softwareName: string;
  hasSubscription: boolean;
  debutAbonnement: string;
  finAbonnement: string;
  clientApiKey: string;
  apiKeyFormatValid: boolean;
  apiKeyConform: boolean;
  periodValid: boolean;
  daysRemaining: number;
  nodeUnlocked: boolean;
  isActive: boolean;
}

export interface ClientSubscriptionView {
  no: number;
  id: string;
  softwareId: string;
  softwareName: string;
  debutAbonnement: string;
  finAbonnement: string;
  clientApiKey: string;
  apiKeyConform: boolean;
  periodValid: boolean;
  daysRemaining: number;
  isActive: boolean;
}

export interface ClientUser {
  id: string;
  username: string;
  nom: string;
  prenom: string;
  email: string;
  role: 'admin' | 'user';
  status: ClientStatus;
  clientApiKeys: Record<string, string>;
  subscriptionsView: ClientSubscriptionView[];
  softwareAccess: Record<string, EvaluatedSoftwareSecurity>;
  registrationMode: RegistrationMode;
}
