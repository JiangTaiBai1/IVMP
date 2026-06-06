import React, { createContext, ReactNode, useContext } from 'react';

interface EnvFactorItem {
  key: string;
  label: string;
  coefficient: number;
}

interface DataContextProps {
  envFactors: {
    terrain: EnvFactorItem[];
    weather: EnvFactorItem[];
  };
  resourceQuota: {
    unitWeights: {
      large: number;
      mid: number;
      small: number;
    };
    efficiency: {
      picking: number;
    };
  };
}

const DataContext = createContext<DataContextProps>({
  envFactors: {
    terrain: [
      { key: 'plain', label: '平原', coefficient: 1.0 },
      { key: 'hill', label: '丘陵', coefficient: 1.2 },
      { key: 'mountain', label: '山地', coefficient: 1.5 },
    ],
    weather: [
      { key: 'sunny', label: '晴天', coefficient: 1.0 },
      { key: 'cloudy', label: '多云', coefficient: 1.1 },
      { key: 'rainy', label: '雨天', coefficient: 1.3 },
    ],
  },
  resourceQuota: {
    unitWeights: {
      large: 0.5,
      mid: 0.3,
      small: 0.1,
    },
    efficiency: {
      picking: 20,
    },
  },
});

export const DataProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  return (
    <DataContext.Provider
      value={{
        envFactors: {
          terrain: [
            { key: 'plain', label: '平原', coefficient: 1.0 },
            { key: 'hill', label: '丘陵', coefficient: 1.2 },
            { key: 'mountain', label: '山地', coefficient: 1.5 },
          ],
          weather: [
            { key: 'sunny', label: '晴天', coefficient: 1.0 },
            { key: 'cloudy', label: '多云', coefficient: 1.1 },
            { key: 'rainy', label: '雨天', coefficient: 1.3 },
          ],
        },
        resourceQuota: {
          unitWeights: {
            large: 0.5,
            mid: 0.3,
            small: 0.1,
          },
          efficiency: {
            picking: 20,
          },
        },
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);
