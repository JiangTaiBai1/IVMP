package com.service;

import java.math.BigDecimal;
import java.util.Map;

/**
 * 资源预测服务接口 — 基于规则引擎计算推荐工人数/设备数/工期/成本
 */
public interface IPredictionService {

    /**
     * 对指定规划执行完整资源预测，将计算结果回写到 XmTaskPlan 的 recommend* 字段。
     *
     * @param planId 规划ID
     * @return 预测结果 Map（recommendWorkers, recommendDrones, recommendTrucks, recommendBoxes, recommendDays, estimatedWeight, totalCost）
     */
    Map<String, Object> predictAndUpdatePlan(String planId);

    /**
     * 纯计算（不写入数据库），返回预测结果。
     *
     * @param fruitType     水果品类（如 apple/pear/grape/orange/strawberry）
     * @param targetWeight  目标采摘重量（kg）
     * @param terrainType   地形（plain/hill/mountain）
     * @param season        季节（spring/summer/autumn/winter）
     * @param skillLevel    工人技能等级（low/medium/high）
     * @return 预测结果 Map
     */
    Map<String, Object> calculatePrediction(String fruitType, BigDecimal targetWeight,
                                             String terrainType, String season, String skillLevel);
}
