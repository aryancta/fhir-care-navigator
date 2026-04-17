export type RiskProfile = 'low' | 'moderate' | 'high';
export type DataCompleteness = 'complete' | 'partial' | 'sparse';

export interface ScenarioPreset {
  id: string;
  name: string;
  description: string;
  riskProfile: RiskProfile;
  dataCompleteness: DataCompleteness;
  affectedPatients: string[];
  highlights: string[];
}
