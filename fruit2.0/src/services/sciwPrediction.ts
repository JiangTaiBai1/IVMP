/**
 * SCIW Python 后端预测服务
 * 代理路径: /sciw-api → http://101.43.72.232:8000
 * 通过Umi代理避免跨域问题
 */
import axios from 'axios';
import dayjs from 'dayjs';

const sciwClient = axios.create({
  baseURL: '/sciw-api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// ---- 类型定义 ----

export interface SCIWPredictRequest {
  prediction_name: string;
  prediction_mode: 'target' | 'budget' | 'demand';
  fruit_type: string;
  season?: 'spring' | 'summer' | 'autumn' | 'winter';
  terrain_type?: 'plain' | 'hilly' | 'mountain';
  worker_skill_level?: 'low' | 'medium' | 'high';
  urgency?: 'low' | 'normal' | 'high' | 'urgent';
  target_weight?: number;
  budget?: number;
  fruit_demands?: { fruit_type: string; weight: number }[];
  fruit_distribution?: { large: number; medium: number; small: number };
  weather_data?: Array<{ date: string; weatherIndex: number }>;
}

export interface SCIWPredictResult {
  predicted_harvest_weight: number;
  predicted_harvest_count: number;
  predicted_workers: number;
  predicted_work_days: number;
  predicted_daily_workers: number;
  total_cost: number;
  labor_cost: number;
  material_cost: number;
  transport_cost: number;
  confidence_lower: number;
  confidence_upper: number;
  worker_breakdown_json: string;
  cost_breakdown_json: string;
  algorithm_summary_json: string;
  prediction_id?: string;
  prediction_no?: string;
}

export interface SCIWResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

// ---- API 方法 ----

/** 预测并保存到数据库 */
export async function sciwPredict(req: SCIWPredictRequest): Promise<SCIWPredictResult> {
  const { data } = await sciwClient.post<SCIWResponse<SCIWPredictResult>>(
    '/api/prediction/predict',
    req,
  );
  if (!data || typeof data !== 'object' || !('code' in data)) {
    throw new Error('SCIW 后端响应格式异常，请检查 /sciw-api 代理是否转发到 Python 服务');
  }
  if (data.code !== 200) throw new Error(data.message);
  return data.data;
}

/** 预览预测结果（不保存） */
export async function sciwPreview(req: SCIWPredictRequest): Promise<Partial<SCIWPredictResult>> {
  const { data } = await sciwClient.post<SCIWResponse<Partial<SCIWPredictResult>>>(
    '/api/prediction/preview',
    req,
  );
  if (!data || typeof data !== 'object' || !('code' in data)) {
    throw new Error('SCIW 后端响应格式异常，请检查 /sciw-api 代理是否转发到 Python 服务');
  }
  if (data.code !== 200) throw new Error(data.message);
  return data.data;
}

/** 获取预测列表 */
export async function sciwGetList(params?: {
  page?: number;
  page_size?: number;
  status?: string;
  fruit_type?: string;
}) {
  const { data } = await sciwClient.get('/api/prediction/list', { params });
  return data;
}

/** 获取预测详情 */
export async function sciwGetDetail(predictionId: string) {
  const { data } = await sciwClient.get(`/api/prediction/detail/${predictionId}`);
  return data;
}

/** 提交反馈（实际采摘数据，用于 SCIW 在线学习） */
export async function sciwFeedback(
  predictionId: string,
  feedback: {
    actual_harvest_weight: number;
    actual_workers?: number;
    actual_work_days?: number;
    actual_cost?: number;
    feedback_remark?: string;
  },
) {
  const { data } = await sciwClient.post(`/api/prediction/feedback/${predictionId}`, feedback);
  return data;
}

/** 获取模型列表 */
export async function sciwGetModels() {
  const { data } = await sciwClient.get('/api/prediction/models');
  return data;
}

/** 训练模型 */
export async function sciwTrainModel(params?: {
  data_source?: string;
  model_type?: string;
  hyper_params?: Record<string, any>;
}) {
  const { data } = await sciwClient.post('/api/prediction/train', {
    data_source: 'database',
    model_type: 'sciw',
    hyper_params: {},
    ...params,
  });
  return data;
}

/** 健康检查 */
export async function sciwHealthCheck(): Promise<boolean> {
  try {
    const { data, headers } = await sciwClient.get('/api/health', { timeout: 3000 });
    const contentType = String(headers?.['content-type'] || '');
    return contentType.includes('application/json') && (data?.status === 'healthy' || data?.status === 'ok');
  } catch {
    return false;
  }
}

// ---- 字段映射工具 ----

/** 将 fruit2.0 前端的表单值映射为 SCIW 请求体 */
export function mapFormToSCIWRequest(
  values: any,
  scenario: string,
  predictionName?: string,
): SCIWPredictRequest {
  // 地形映射（前端用 hilly/mountainous，Python 用 hilly/mountain）
  const terrainMap: Record<string, string> = {
    plain: 'plain',
    hilly: 'hilly',
    mountainous: 'mountain',
  };

  // 季节推断（根据当前月份）
  const month = new Date().getMonth() + 1;
  const season =
    month >= 3 && month <= 5
      ? 'spring'
      : month >= 6 && month <= 8
      ? 'summer'
      : month >= 9 && month <= 11
      ? 'autumn'
      : 'winter';

  const fruitType = values.fruitVarieties || values.fruit_type || 'apple';
  const terrain = terrainMap[values.terrain] || 'plain';

  // 提取果实分级信息
  const fruitDistribution = {
    large: Number(values.largeFruit) || 0,
    medium: Number(values.mediumFruit) || 0,
    small: Number(values.smallFruit) || 0,
  };

  // 提取天气数据
  const weatherData = Array.isArray(values.weatherData)
    ? values.weatherData.map((d: any) => ({
        date: d.date || dayjs().format('YYYY-MM-DD'),
        weatherIndex: Number(d.weatherIndex) || 2,
      }))
    : [];

  const baseRequest: SCIWPredictRequest = {
    prediction_name: predictionName || `预测-${Date.now()}`,
    fruit_type: fruitType,
    season,
    terrain_type: terrain as any,
    worker_skill_level: values.worker_skill_level || 'medium',
    urgency: values.urgency || 'normal',
    fruit_distribution: fruitDistribution,
    weather_data: weatherData.length > 0 ? weatherData : undefined,
  };

  if (scenario === 'budget' || scenario === 'fixedBudget') {
    return {
      ...baseRequest,
      prediction_mode: 'budget',
      budget: Number(values.budget) || 0,
    };
  }

  if (scenario === 'demand' || scenario === 'varietyCorrelation') {
    return {
      ...baseRequest,
      prediction_mode: 'demand',
      fruit_demands: Array.isArray(values.fruitVarieties)
        ? values.fruitVarieties.map((item: any) => ({
            fruit_type: item.variety || fruitType,
            weight: Number(item.weight) || 0,
          }))
        : [{ fruit_type: fruitType, weight: Number(values.targetQuantity) || 0 }],
    };
  }

  // 默认 target 模式
  return {
    ...baseRequest,
    prediction_mode: 'target',
    target_weight: Number(values.targetQuantity) || Number(values.target_weight) || 0,
  };
}

/** 将 SCIW 结果转换为 fruit2.0 前端期望的格式（兼容 SmartPredictionResult 组件） */
export function mapSCIWResultToFrontend(result: SCIWPredictResult, originalReq?: SCIWPredictRequest) {
  let workerBreakdown: any = {};
  let algorithmSummary: any = {};
  let costBreakdown: any = {};
  
  try {
    workerBreakdown = JSON.parse(result.worker_breakdown_json || '{}');
    algorithmSummary = JSON.parse(result.algorithm_summary_json || '{}');
    costBreakdown = JSON.parse(result.cost_breakdown_json || '{}');
  } catch (e) {
    console.warn('[SCIW] JSON 解析失败:', e);
  }

  // 安全的数值提取函数
  const safeNumber = (value: any, defaultValue: number = 0): number => {
    const num = Number(value);
    return isNaN(num) ? defaultValue : num;
  };

  const harvestWeight = safeNumber(result.predicted_harvest_weight, 0);
  const laborCost = safeNumber(result.labor_cost, 0);
  const materialCost = safeNumber(result.material_cost, 0);
  const transportCost = safeNumber(result.transport_cost, 0);
  const totalCost = safeNumber(result.total_cost, 0);
  const workDays = safeNumber(result.predicted_work_days, 1);
  const workers = safeNumber(result.predicted_workers, 0);
  const dailyWorkers = safeNumber(result.predicted_daily_workers, 0);

  // 资源容量配置（应该从后端返回，这里使用默认值）
  const TRUCK_CAPACITY = 500;
  const BOX_CAPACITY = 10;

  return {
    // ---- resources（资源占用图用） ----
    resources: {
      workers,
      dailyWorkers,
      pickers: safeNumber(workerBreakdown.picker, Math.round(workers * 0.68)),
      sorters: safeNumber(workerBreakdown.sorter, Math.round(workers * 0.2)),
      packers: safeNumber(workerBreakdown.packer, Math.max(1, workers - Math.round(workers * 0.88))),
      drones: 0,
      trucks: Math.ceil(harvestWeight / TRUCK_CAPACITY),
      boxes: Math.ceil(harvestWeight / BOX_CAPACITY),
    },
    // ---- cost（成本拆解图 + 顶部卡片用） ----
    cost: {
      totalCost,
      laborCost,
      materialCost,
      transportCost,
      remainingBudget: originalReq?.budget ? safeNumber(originalReq.budget) - totalCost : 0,
      // 成本拆解（饼图用）
      costBreakdown: {
        laborCost: safeNumber(costBreakdown.labor_cost, laborCost),
        energyCost: safeNumber(costBreakdown.energy_cost, transportCost),
        lossCost: safeNumber(costBreakdown.loss_cost, materialCost),
        fixedCost: safeNumber(costBreakdown.fixed_cost, 0),
      },
    },
    // ---- weight（顶部卡片用） ----
    weight: harvestWeight.toString(),
    // ---- time（详细信息用） ----
    time: {
      days: workDays,
      hours: workDays * 8,
      dailyRequiredQuantity: dailyWorkers > 0 ? Math.ceil(harvestWeight / workDays) : 0,
    },
    // ---- production（详细信息用） ----
    production: {
      targetQuantity: originalReq?.target_weight || harvestWeight,
      requiredHarvestQuantity: harvestWeight,
      badFruitRate: safeNumber(algorithmSummary.loss_rate, 0.05) * 100,
    },
    // ---- sciwParams（详细信息用） ----
    sciwParams: {
      efficiency: safeNumber(algorithmSummary.adaptive_efficiency || algorithmSummary.base_efficiency, 0),
      costFactor: safeNumber(algorithmSummary.adaptive_cost_per_kg || algorithmSummary.base_cost_per_kg, 0),
      ensembleSize: safeNumber(algorithmSummary.ensemble_size, 0),
      driftDetected: Boolean(algorithmSummary.drift_detected),
      modelWeight: safeNumber(algorithmSummary.model_weight, 0),
    },
    // ---- confidence（置信区间） ----
    confidence: {
      lower: safeNumber(result.confidence_lower, harvestWeight * 0.9),
      upper: safeNumber(result.confidence_upper, harvestWeight * 1.1),
    },
    // ---- environment ----
    environment: {
      terrain: originalReq?.terrain_type || 'plain',
      weather: 'sunny',
    },
    // ---- fruitQuantity（兼容逆向预测流程） ----
    fruitQuantity: {
      large: 0,
      mid: 0,
      small: 0,
      largeWeight: harvestWeight * 0.5,
      midWeight: harvestWeight * 0.35,
      smallWeight: harvestWeight * 0.15,
    },
    // ---- 元数据 ----
    algorithm: algorithmSummary,
    predictionId: result.prediction_id,
    predictionNo: result.prediction_no,
  };
}
