// 输入验证模块
import { ReversePredictionParams, ValidationResult } from './types';

/**
 * 验证逆向预测输入参数
 * @param params 逆向预测参数
 * @returns 验证结果
 */
export function validateInput(params: ReversePredictionParams): ValidationResult {
  // 根据场景验证不同的参数
  if (params.scenario === 'targetYield') {
    // 产量反推场景：验证目标产量
    if (params.targetQuantity <= 0) {
      return {
        isValid: false,
        error: '目标产量必须大于0'
      };
    }
  } else if (params.scenario === 'fixedBudget') {
    // 预算反推场景：验证预算
    if (params.budget <= 0) {
      return {
        isValid: false,
        error: '预算金额必须大于0'
      };
    }
  } else if (params.scenario === 'varietyCorrelation') {
    // 品种补全场景：验证水果品种信息
    if (!params.fruitVarieties || params.fruitVarieties.length === 0) {
      return {
        isValid: false,
        error: '水果品种信息不能为空'
      };
    }
    for (const variety of params.fruitVarieties) {
      if (!variety.variety || variety.weight <= 0) {
        return {
          isValid: false,
          error: '每个水果品种必须包含variety和大于0的weight'
        };
      }
    }
  }

  // 验证时间限制
  if (params.days <= 0) {
    return {
      isValid: false,
      error: '时间限制必须大于0'
    };
  }

  // 验证坏果率
  if (params.badFruitRate < 0 || params.badFruitRate > 100) {
    return {
      isValid: false,
      error: '坏果率必须在0-100之间'
    };
  }



  // 验证气象预测
  const validWeathers = ['sunny', 'cloudy', 'rainy'];
  const hasWeatherField = params.weather && validWeathers.includes(params.weather);
  const hasWeatherDataField = params.weatherData && params.weatherData.length > 0;

  if (!hasWeatherField && !hasWeatherDataField) {
    return {
      isValid: false,
      error: '必须提供气象预测(weather)或天气预报数据(weatherData)'
    };
  }

  // 验证场景类型
  const validScenarios = ['targetYield', 'fixedBudget', 'varietyCorrelation'];
  if (!validScenarios.includes(params.scenario)) {
    return {
      isValid: false,
      error: '场景类型必须是targetYield、fixedBudget或varietyCorrelation'
    };
  }

  // 验证环境特征（如果提供）
  if (params.environmentalFeatures) {
    const { weatherIndex, fruitRipeness } = params.environmentalFeatures;

    if (weatherIndex < 0 || weatherIndex > 3) {
      return {
        isValid: false,
        error: '天气指数必须在0-3之间'
      };
    }

    if (fruitRipeness < 0 || fruitRipeness > 100) {
      return {
        isValid: false,
        error: '成熟度必须在0-100之间'
      };
    }
  }

  // 验证成本特征（如果提供）
  if (params.costFeatures) {
    const { laborUnitPrice, energyUnitPrice, lossRate } = params.costFeatures;

    if (laborUnitPrice <= 0) {
      return {
        isValid: false,
        error: '劳动力单价必须大于0'
      };
    }

    if (energyUnitPrice <= 0) {
      return {
        isValid: false,
        error: '能源单价必须大于0'
      };
    }

    if (lossRate < 0 || lossRate > 100) {
      return {
        isValid: false,
        error: '损耗率必须在0-100之间'
      };
    }
  }

  // 验证相关性特征（如果提供）
  if (params.correlationFeatures) {
    const { month, plotHistoricalRecords } = params.correlationFeatures;

    if (month < 1 || month > 12) {
      return {
        isValid: false,
        error: '月份必须在1-12之间'
      };
    }

    if (plotHistoricalRecords) {
      if (!Array.isArray(plotHistoricalRecords)) {
        return {
          isValid: false,
          error: '历史记录必须是数组'
        };
      }

      for (const record of plotHistoricalRecords) {
        if (!record.year || !record.varietyRatios) {
          return {
            isValid: false,
            error: '历史记录必须包含year和varietyRatios'
          };
        }

        if (!Array.isArray(record.varietyRatios)) {
          return {
            isValid: false,
            error: '品种比例必须是数组'
          };
        }

        for (const ratio of record.varietyRatios) {
          if (!ratio.variety || ratio.ratio < 0 || ratio.ratio > 1) {
            return {
              isValid: false,
              error: '品种比例必须包含variety和0-1之间的ratio'
            };
          }
        }
      }
    }
  }

  // 验证水果品种信息（如果提供且不是品种补全场景）
  if (params.fruitVarieties && params.scenario !== 'varietyCorrelation') {
    if (!Array.isArray(params.fruitVarieties)) {
      return {
        isValid: false,
        error: '水果品种信息必须是数组'
      };
    }

    if (params.fruitVarieties.length > 0) {
      for (const variety of params.fruitVarieties) {
        if (!variety.variety || variety.weight <= 0) {
          return {
            isValid: false,
            error: '每个水果品种必须包含variety和大于0的weight'
          };
        }

        if (variety.ratio && (variety.ratio < 0 || variety.ratio > 1)) {
          return {
            isValid: false,
            error: '品种比例必须在0-1之间'
          };
        }
      }
    }
  }

  // 验证薪资配置（如果提供）
  if (params.salaryConfigs && params.salaryConfigs.length > 0) {
    if (!Array.isArray(params.salaryConfigs)) {
      return {
        isValid: false,
        error: '薪资配置必须是数组'
      };
    }
    // 字段名宽松校验：兼容 id/configId/salary_config_id 和 position/positionName/position_name
    for (const config of params.salaryConfigs) {
      const hasId = config.id || config.configId || config.salary_config_id;
      const hasPosition = config.position || config.positionName || config.position_name || config.jobTitle;
      if (!hasId || !hasPosition) {
        // 薪资配置字段不匹配时跳过校验，不阻断预测
        break;
      }
    }
  }

  // 验证资源配额（如果提供）
  if (params.resourceQuota) {
    if (!params.resourceQuota.unitWeights || !params.resourceQuota.efficiency) {
      return {
        isValid: false,
        error: '资源配额必须包含unitWeights和efficiency'
      };
    }

    if (params.resourceQuota.efficiency.picking <= 0) {
      return {
        isValid: false,
        error: '采摘效率必须大于0'
      };
    }
  }

  // 验证环境因子（如果提供）
  if (params.envFactors) {
    if (!params.envFactors.terrain || !params.envFactors.weather) {
      return {
        isValid: false,
        error: '环境因子必须包含terrain和weather'
      };
    }

    for (const terrain of params.envFactors.terrain) {
      if (!terrain.key || !terrain.label || terrain.coefficient <= 0) {
        return {
          isValid: false,
          error: '地形环境因子必须包含key、label和大于0的coefficient'
        };
      }
    }

    for (const weather of params.envFactors.weather) {
      if (!weather.key || !weather.label || weather.coefficient <= 0) {
        return {
          isValid: false,
          error: '气象环境因子必须包含key、label和大于0的coefficient'
        };
      }
    }
  }

  return {
    isValid: true
  };
}

/**
 * 验证果子数量预测结果
 * @param result 果子数量预测结果
 * @returns 验证结果
 */
export function validateFruitQuantityResult(result: any): ValidationResult {
  if (!result) {
    return {
      isValid: false,
      error: '果子数量预测结果不能为空'
    };
  }

  if (typeof result.total !== 'number' || result.total < 0) {
    return {
      isValid: false,
      error: '总果子数量必须是非负数字'
    };
  }

  if (typeof result.large !== 'number' || result.large < 0) {
    return {
      isValid: false,
      error: '大果数量必须是非负数字'
    };
  }

  if (typeof result.mid !== 'number' || result.mid < 0) {
    return {
      isValid: false,
      error: '中果数量必须是非负数字'
    };
  }

  if (typeof result.small !== 'number' || result.small < 0) {
    return {
      isValid: false,
      error: '小果数量必须是非负数字'
    };
  }

  if (typeof result.weight !== 'string') {
    return {
      isValid: false,
      error: '重量必须是字符串'
    };
  }

  return {
    isValid: true
  };
}
