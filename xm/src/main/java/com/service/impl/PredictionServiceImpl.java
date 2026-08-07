package com.service.impl;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.Map;

import com.domain.XmTaskPlan;
import com.mapper.XmTaskPlanMapper;
import com.service.IPredictionService;
import com.utils.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * 资源预测服务 — MVP规则引擎版本
 * <p>
 * 公式来源：share/py/app/services/prediction_algorithm.py 第 155-213 行常量表。
 * 后续可平滑升级为调用 Python 微服务的 SGD/Ensemble/GNN 模型。
 * </p>
 */
@Service
public class PredictionServiceImpl implements IPredictionService {

    private static final Logger logger = LoggerFactory.getLogger(PredictionServiceImpl.class);

    // ==================== 基础效率常量（kg/人/天） ====================
    private static final Map<String, Double> FRUIT_BASE = Map.of(
        "apple",      52.0,
        "pear",       48.0,
        "grape",      36.0,
        "orange",     42.0,
        "strawberry", 24.0
    );
    private static final double DEFAULT_BASE = 40.0;

    // ==================== 季节系数 ====================
    private static final Map<String, Double> SEASON_FACTOR = Map.of(
        "spring", 0.96,
        "summer", 0.88,
        "autumn", 1.10,
        "winter", 0.82
    );
    private static final double DEFAULT_SEASON = 1.0;

    // ==================== 地形系数 ====================
    private static final Map<String, Double> TERRAIN_FACTOR = Map.of(
        "plain",  1.00,
        "hill",   0.82,
        "mountain", 0.66
    );
    private static final double DEFAULT_TERRAIN = 1.0;

    // ==================== 技能系数 ====================
    private static final Map<String, Double> SKILL_FACTOR = Map.of(
        "low",    0.78,
        "medium", 1.00,
        "high",   1.18
    );
    private static final double DEFAULT_SKILL = 1.0;

    // ==================== 损耗率常量 ====================
    private static final double BASE_LOSS_RATE    = 0.08;  // 基础损耗 8%
    private static final double SEASON_LOSS_DELTA = 0.02;  // 季节波动 ±2%
    private static final double TERRAIN_LOSS_DELTA = 0.03; // 地形波动 ±3%

    // ==================== 设备承载力常量 ====================
    private static final double DRONE_CAPACITY_KG_PER_DAY = 40.0;   // 每架无人机每天运输 40kg
    private static final double TRUCK_CAPACITY_KG_PER_DAY  = 800.0;  // 每辆车每天运输 800kg
    private static final double BOX_CAPACITY_KG            = 15.0;   // 每箱约15kg
    private static final int    WEIGHT_PER_DAY_BASELINE    = 3200;   // 日产量基准(kg)

    @Autowired
    private XmTaskPlanMapper xmTaskPlanMapper;

    @Override
    public Map<String, Object> predictAndUpdatePlan(String planId) {
        XmTaskPlan plan = xmTaskPlanMapper.selectXmTaskPlanByPlanId(planId);
        if (plan == null) {
            throw new RuntimeException("规划不存在：" + planId);
        }

        String fruitType  = plan.getDemandContent() != null ? plan.getDemandContent() : "orange";
        String terrain    = plan.getTerrainFactor()  != null ? plan.getTerrainFactor()  : "plain";
        String season     = inferSeason(plan.getHarvestStartTime());
        String skillLevel = "medium";

        BigDecimal targetWeight = plan.getEstimatedWeight();
        if (targetWeight == null || targetWeight.compareTo(BigDecimal.ZERO) <= 0) {
            logger.warn("规划 {} 未设置预估重量，跳过预测", planId);
            return Map.of("message", "预估重量未设置，无法预测");
        }

        Map<String, Object> prediction = calculatePrediction(fruitType, targetWeight, terrain, season, skillLevel);

        // 回写到 XmTaskPlan 的 recommend* 字段
        XmTaskPlan update = new XmTaskPlan();
        update.setPlanId(planId);
        if (prediction.get("recommendWorkers") != null)
            update.setRecommendWorkers(((Number) prediction.get("recommendWorkers")).intValue());
        if (prediction.get("recommendDrones") != null)
            update.setRecommendDrones(((Number) prediction.get("recommendDrones")).intValue());
        if (prediction.get("recommendTrucks") != null)
            update.setRecommendTrucks(((Number) prediction.get("recommendTrucks")).intValue());
        if (prediction.get("recommendBoxes") != null)
            update.setRecommendBoxes(((Number) prediction.get("recommendBoxes")).intValue());
        if (prediction.get("recommendDays") != null)
            update.setRecommendDays(((Number) prediction.get("recommendDays")).intValue());
        if (prediction.get("estimatedWeight") != null)
            update.setEstimatedWeight(new BigDecimal(prediction.get("estimatedWeight").toString()));
        if (prediction.get("estimatedYield") != null)
            update.setEstimatedYield(((Number) prediction.get("estimatedYield")).longValue());
        update.setUpdateTime(new java.util.Date());

        xmTaskPlanMapper.updateXmTaskPlan(update);

        logger.info("预测完成 planId={}, workers={}, days={}, drones={}, trucks={}, boxes={}, cost={}",
            planId, prediction.get("recommendWorkers"), prediction.get("recommendDays"),
            prediction.get("recommendDrones"), prediction.get("recommendTrucks"),
            prediction.get("recommendBoxes"), prediction.get("totalCost"));

        return prediction;
    }

    @Override
    public Map<String, Object> calculatePrediction(String fruitType, BigDecimal targetWeight,
                                                    String terrainType, String season, String skillLevel) {
        // 1. 基础效率 = 水果基准 × 季节 × 地形 × 技能
        double baseEfficiency = safeGet(FRUIT_BASE, fruitType, DEFAULT_BASE)
                              * safeGet(SEASON_FACTOR, season, DEFAULT_SEASON)
                              * safeGet(TERRAIN_FACTOR, terrainType, DEFAULT_TERRAIN)
                              * safeGet(SKILL_FACTOR, skillLevel, DEFAULT_SKILL);

        // 2. 损耗率 = 基础8% + 季节波动 + 地形波动
        double seasonAdj  = isHarshSeason(season) ? +SEASON_LOSS_DELTA : -SEASON_LOSS_DELTA;
        double terrainAdj = isDifficultTerrain(terrainType) ? +TERRAIN_LOSS_DELTA : -TERRAIN_LOSS_DELTA * 0.5;
        double lossRate   = Math.max(0.02, Math.min(0.25, BASE_LOSS_RATE + seasonAdj + terrainAdj));

        // 3. 实际需要采摘量 = 目标重量 / (1 - 损耗率)
        double targetKg    = targetWeight.doubleValue();
        double actualKg    = targetKg / (1.0 - lossRate);

        // 4. 工期 = max(1, ceil(实际重量 / 日产量基准))
        int workDays = Math.max(1, (int) Math.ceil(actualKg / WEIGHT_PER_DAY_BASELINE));

        // 5. 每日工人数 = ceil(实际重量 / (效率 × 工期))
        int dailyWorkers = Math.max(1, (int) Math.ceil(actualKg / (baseEfficiency * workDays)));

        // 6. 设备数
        int drones = Math.max(1, (int) Math.ceil(actualKg / (DRONE_CAPACITY_KG_PER_DAY * workDays)));
        int trucks = Math.max(1, (int) Math.ceil(actualKg / (TRUCK_CAPACITY_KG_PER_DAY * workDays)));
        int boxes  = Math.max(1, (int) Math.ceil(actualKg / BOX_CAPACITY_KG));

        // 7. 成本估算（简化：劳动力约 2.5元/kg + 运输 0.8元/kg + 耗材 0.3元/kg）
        double laborCost     = actualKg * 2.5;
        double transportCost = actualKg * 0.8;
        double materialCost  = actualKg * 0.3;
        double totalCost     = laborCost + transportCost + materialCost;

        Map<String, Object> result = new HashMap<>();
        result.put("recommendWorkers", dailyWorkers);
        result.put("recommendDrones",  drones);
        result.put("recommendTrucks",  trucks);
        result.put("recommendBoxes",   boxes);
        result.put("recommendDays",    workDays);
        result.put("totalWorkers",     dailyWorkers * workDays);
        result.put("estimatedWeight",  BigDecimal.valueOf(actualKg).setScale(2, RoundingMode.HALF_UP));
        result.put("estimatedYield",   Math.round(actualKg));
        result.put("lossRate",         BigDecimal.valueOf(lossRate * 100).setScale(1, RoundingMode.HALF_UP));
        result.put("baseEfficiency",   BigDecimal.valueOf(baseEfficiency).setScale(2, RoundingMode.HALF_UP));
        result.put("laborCost",        BigDecimal.valueOf(laborCost).setScale(2, RoundingMode.HALF_UP));
        result.put("transportCost",    BigDecimal.valueOf(transportCost).setScale(2, RoundingMode.HALF_UP));
        result.put("materialCost",     BigDecimal.valueOf(materialCost).setScale(2, RoundingMode.HALF_UP));
        result.put("totalCost",        BigDecimal.valueOf(totalCost).setScale(2, RoundingMode.HALF_UP));

        return result;
    }

    // ==================== 辅助方法 ====================

    private double safeGet(Map<String, Double> map, String key, double defaultValue) {
        if (key == null) return defaultValue;
        Double v = map.get(key.toLowerCase());
        return v != null ? v : defaultValue;
    }

    private String inferSeason(java.util.Date date) {
        if (date == null) return "autumn";
        java.util.Calendar cal = java.util.Calendar.getInstance();
        cal.setTime(date);
        int month = cal.get(java.util.Calendar.MONTH) + 1; // 1-12
        if (month >= 3 && month <= 5)  return "spring";
        if (month >= 6 && month <= 8)  return "summer";
        if (month >= 9 && month <= 11) return "autumn";
        return "winter";
    }

    private boolean isHarshSeason(String season) {
        return "summer".equalsIgnoreCase(season) || "winter".equalsIgnoreCase(season);
    }

    private boolean isDifficultTerrain(String terrain) {
        return "mountain".equalsIgnoreCase(terrain) || "hill".equalsIgnoreCase(terrain);
    }
}
