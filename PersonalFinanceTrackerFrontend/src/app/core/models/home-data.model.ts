export interface FeatureItem {
  title: string;
  description: string;
  icon: string;
}

export interface HomeStats {
  users: number;
  transactions: number;
  reports: number;
  alerts: number;
}

export interface HomeResponse {
  stats: HomeStats;
  features: FeatureItem[];
}