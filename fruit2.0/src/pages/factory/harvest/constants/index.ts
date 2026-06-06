// ===================== 常量配置 =====================

export const initialFormValues = {
  terrain: 'plain',
  weather: 'sunny',
  priority: '中',
  workers: 5,
  drones: 2
};

export const defaultBackendResponse = {
  status: "success",
  data: {
    sciwParams: { efficiency: 18.5, costFactor: 0.65 },
    environmentalData: {
      current: { weatherIndex: 2, terrainComplexity: 1, fruitRipeness: 75 },
      forecast: [
        { day: 1, weatherIndex: 3, temperature: 25, humidity: 60 },
        { day: 2, weatherIndex: 2, temperature: 23, humidity: 65 },
        { day: 3, weatherIndex: 1, temperature: 20, humidity: 75 },
        { day: 4, weatherIndex: 2, temperature: 22, humidity: 68 },
        { day: 5, weatherIndex: 3, temperature: 24, humidity: 58 }
      ]
    },
    costData: { laborUnitPrice: 160, energyUnitPrice: 8.5, lossRate: 4.5, fixedCost: 500 },
    varietyData: {
      currentMonth: 10,
      defaultRatios: { "红富士": 0.4, "嘎啦": 0.2, "金冠": 0.2, "其他": 0.2 },
      historicalRatios: [
        { year: 2025, month: 10, ratios: { "红富士": 0.42, "嘎啦": 0.18, "金冠": 0.21, "其他": 0.19 } },
        { year: 2024, month: 10, ratios: { "红富士": 0.39, "嘎啦": 0.22, "金冠": 0.19, "其他": 0.2 } }
      ]
    },
    historicalEfficiency: [
      { date: "2026-04-10", efficiency: 19.2, weatherIndex: 3, terrainComplexity: 1 },
      { date: "2026-04-11", efficiency: 17.8, weatherIndex: 2, terrainComplexity: 1 },
      { date: "2026-04-12", efficiency: 15.5, weatherIndex: 1, terrainComplexity: 1 },
      { date: "2026-04-13", efficiency: 18.9, weatherIndex: 3, terrainComplexity: 1 },
      { date: "2026-04-14", efficiency: 19.5, weatherIndex: 3, terrainComplexity: 1 }
    ],
    historicalCost: [
      { date: "2026-04-10", costFactor: 0.62, laborUnitPrice: 155, energyUnitPrice: 8.3 },
      { date: "2026-04-11", costFactor: 0.64, laborUnitPrice: 158, energyUnitPrice: 8.4 },
      { date: "2026-04-12", costFactor: 0.67, laborUnitPrice: 160, energyUnitPrice: 8.6 },
      { date: "2026-04-13", costFactor: 0.63, laborUnitPrice: 159, energyUnitPrice: 8.5 },
      { date: "2026-04-14", costFactor: 0.65, laborUnitPrice: 160, energyUnitPrice: 8.5 }
    ],
    resourceAvailability: { workers: 50, drones: 5, trucks: 3, boxes: 1000 }
  },
  message: "数据获取成功",
  timestamp: new Date().toISOString()
};

export const defaultSalaryConfigs = [
  {
    id: 'default-picker',
    department: '采摘部',
    position: '采摘工',
    baseSalary: 6000,
    performanceBonus: 0,
    overtimeRate: 1.5,
    pieceRate: 0,
    status: 'active',
  },
  {
    id: 'default-packer',
    department: '包装部',
    position: '包装工',
    baseSalary: 5000,
    performanceBonus: 0,
    overtimeRate: 1.5,
    pieceRate: 0,
    status: 'active',
  },
];

export const defaultHarvestingManagers = [
  {
    userId: 'CZZF001',
    userName: '张明',
    role: '采摘总负责人'
  },
  {
    userId: 'CZZF002',
    userName: '李华',
    role: '采摘总负责人'
  }
];

export const statusMap: Record<string, string> = {
  '已下达': '待处理',
  '执行中': '执行中',
  '已完成': '已归档',
  '草稿': '待处理',
  '待执行': '待处理',
  '待处理': '待处理',
  '已归档': '已归档',
};