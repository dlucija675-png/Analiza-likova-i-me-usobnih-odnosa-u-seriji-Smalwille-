export type SpeciesType = 'Kryptonac' | 'Čovjek' | 'Meteor-Infect' | 'Klon' | 'Kandorac';
export type AlignmentType = 'Heroj' | 'Neutralan' | 'Zlikovac';
export type OriginType = 'Krypton' | 'Smallville' | 'Metropolis' | 'Nepoznato';

export interface CharacterNode {
  id: string;
  name: string;
  species: SpeciesType;
  alignment: AlignmentType;
  origin: OriginType;
  description: string;
  actor: string;
  status: 'Živ' | 'Pokojni' | 'Zatvoren' | 'Nepoznato';
  avatarUrl?: string;
  // Visual positions or values loaded dynamically in D3
  x?: number;
  y?: number;
  fx?: number | null;
  fy?: number | null;
}

export type RelationType = 'Prijateljstvo' | 'Romansa' | 'Rivalstvo' | 'Obitelj' | 'Savez' | 'Neprijateljstvo';

export interface CharacterLink {
  source: string; // Character ID
  target: string; // Character ID
  type: RelationType;
  strength: number; // 1 to 5
  seasons: number[]; // Seasons this relation was active (e.g., [1, 2, 3])
  description: string; // Brief detail about their relationship
}

export interface NetworkMetrics {
  degree: number;
  betweenness: number;
  closeness: number;
  eigenvector: number;
  community: number;
}

export interface CommunityGroup {
  id: number;
  name: string;
  color: string;
  description: string;
  members: string[];
}
