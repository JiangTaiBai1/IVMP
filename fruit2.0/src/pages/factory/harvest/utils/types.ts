export interface EnvFactors {
  terrain: {
    label: string;
    key: string;
    coefficient: number;
  }[];
  weather: {
    label: string;
    key: string;
    coefficient: number;
  }[];
}

export interface ResourceQuota {
  unitWeights: {
    large: number;
    mid: number;
    small: number;
  };
  workerEfficiency: number;
  droneEfficiency: number;
  truckCapacity: number;
  boxCapacity: number;
}
