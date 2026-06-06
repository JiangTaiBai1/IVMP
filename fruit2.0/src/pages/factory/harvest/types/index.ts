import { PersistPlan } from '../utils/storage';

// ===================== 类型定义 =====================
export interface EnvFactorItem {
  key: string;
  label: string;
  coefficient: number;
}

export interface EnvFactors {
  terrain: EnvFactorItem[];
  weather: EnvFactorItem[];
}

export interface ResourceQuota {
  unitWeights: { large: number; mid: number; small: number };
  efficiency: { picking: number };
}

export interface Plan extends PersistPlan { }