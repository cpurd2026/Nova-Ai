
export enum AppView {
  ASSISTANT = 'ASSISTANT',
  CHAT = 'CHAT',
  CREATION = 'CREATION',
  SETTINGS = 'SETTINGS',
  PREMIUM = 'PREMIUM'
}

export interface UsageStats {
  imageHistory: number[];
  videoHistory: number[];
  audioHistory: number[];
  lastReset: string;
  isPremium: boolean;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

// Fix: Define AppPermission interface used in PermissionsPanel
export interface AppPermission {
  id: string;
  name: string;
  icon: string;
  granted: boolean;
  description: string;
}
