-- ============================================================
-- 农业采摘预测系统 — 数据库初始化脚本
-- 执行方式：mysql -u root -p < init.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS prediction DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE prediction;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- 1. 预测记录表
-- ------------------------------------------------------------
DROP TABLE IF EXISTS xm_prediction_record;
CREATE TABLE xm_prediction_record (
    prediction_id       VARCHAR(50)     NOT NULL                        COMMENT '预测ID',
    prediction_no       VARCHAR(50)     NOT NULL                        COMMENT '预测单号',
    prediction_name     VARCHAR(100)    NOT NULL                        COMMENT '预测名称',
    prediction_mode     VARCHAR(20)     NOT NULL                        COMMENT '预测模式: target/budget/demand',
    target_weight       DECIMAL(12,2)   DEFAULT NULL                    COMMENT '目标产量(kg)',
    budget              DECIMAL(12,2)   DEFAULT NULL                    COMMENT '预算金额(元)',
    fruit_demands_json  LONGTEXT        DEFAULT NULL                    COMMENT '品类需求JSON',
    fruit_type          VARCHAR(32)     NOT NULL                        COMMENT '水果品类',
    season              VARCHAR(20)     DEFAULT NULL                    COMMENT '季节',
    terrain_type        VARCHAR(20)     DEFAULT 'plain'                 COMMENT '地形类型',
    worker_skill_level  VARCHAR(20)     DEFAULT 'medium'                COMMENT '工人技能水平',
    urgency             VARCHAR(20)     DEFAULT 'normal'                COMMENT '紧急程度',
    predicted_harvest_weight  DECIMAL(12,2) NOT NULL                   COMMENT '预测采摘重量(kg)',
    predicted_harvest_count   INT           NOT NULL                   COMMENT '预测采摘数量',
    predicted_workers         INT           NOT NULL                   COMMENT '预测总人数',
    predicted_work_days       DECIMAL(6,1)  NOT NULL                   COMMENT '预测工作天数',
    predicted_daily_workers   INT           NOT NULL                   COMMENT '日均所需人数',
    total_cost          DECIMAL(12,2)   NOT NULL                        COMMENT '总成本(元)',
    labor_cost          DECIMAL(12,2)   NOT NULL                        COMMENT '人工成本',
    material_cost       DECIMAL(12,2)   NOT NULL                        COMMENT '物料成本',
    transport_cost      DECIMAL(12,2)   NOT NULL                        COMMENT '运输成本',
    worker_breakdown_json   LONGTEXT    DEFAULT NULL                    COMMENT '工种拆分JSON',
    cost_breakdown_json     LONGTEXT    DEFAULT NULL                    COMMENT '成本拆分JSON',
    fruit_breakdown_json    LONGTEXT    DEFAULT NULL                    COMMENT '品类拆分JSON',
    confidence_lower    DECIMAL(12,2)   DEFAULT NULL                    COMMENT '置信区间下限',
    confidence_upper    DECIMAL(12,2)   DEFAULT NULL                    COMMENT '置信区间上限',
    algorithm_summary_json  LONGTEXT    DEFAULT NULL                    COMMENT '算法摘要JSON',
    prediction_status   VARCHAR(20)     DEFAULT 'draft'                 COMMENT '状态: draft/issued/completed',
    issued_to           VARCHAR(100)    DEFAULT NULL                    COMMENT '下发对象',
    issued_time         DATETIME        DEFAULT NULL                    COMMENT '下发时间',
    issued_remark       VARCHAR(200)    DEFAULT NULL                    COMMENT '下发备注',
    -- 反馈字段
    actual_harvest_weight   DECIMAL(12,2)   DEFAULT NULL               COMMENT '实际采摘重量(kg)',
    actual_workers          INT             DEFAULT NULL               COMMENT '实际使用工人数',
    actual_work_days        INT             DEFAULT NULL               COMMENT '实际工作天数',
    actual_cost             DECIMAL(12,2)   DEFAULT NULL               COMMENT '实际总成本',
    feedback_remark         TEXT            DEFAULT NULL               COMMENT '反馈备注',
    -- 审计字段
    create_user_id      VARCHAR(50)     NOT NULL DEFAULT 'admin'        COMMENT '创建人ID',
    create_time         DATETIME        DEFAULT CURRENT_TIMESTAMP       COMMENT '创建时间',
    update_user_id      VARCHAR(50)     DEFAULT NULL                    COMMENT '更新人ID',
    update_time         DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    approve_user_id     VARCHAR(50)     DEFAULT NULL                    COMMENT '审批人ID',
    approve_time        DATETIME        DEFAULT NULL                    COMMENT '审批时间',
    PRIMARY KEY (prediction_id),
    UNIQUE KEY uk_prediction_no (prediction_no),
    KEY idx_status (prediction_status),
    KEY idx_create_time (create_time),
    KEY idx_fruit_type (fruit_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预测记录表';

-- ------------------------------------------------------------
-- 2. 模型版本表
-- ------------------------------------------------------------
DROP TABLE IF EXISTS xm_prediction_model_version;
CREATE TABLE xm_prediction_model_version (
    version_id          VARCHAR(50)     NOT NULL                        COMMENT '版本ID',
    version_code        VARCHAR(50)     NOT NULL                        COMMENT '版本号',
    version_name        VARCHAR(100)    NOT NULL                        COMMENT '版本名称',
    model_type          VARCHAR(30)     NOT NULL                        COMMENT '模型类型: sciw/gnn',
    model_path          VARCHAR(200)    NOT NULL                        COMMENT '模型文件路径',
    train_rmse          DECIMAL(10,4)   DEFAULT NULL                    COMMENT '训练RMSE',
    train_mae           DECIMAL(10,4)   DEFAULT NULL                    COMMENT '训练MAE',
    test_rmse           DECIMAL(10,4)   DEFAULT NULL                    COMMENT '测试RMSE',
    test_mae            DECIMAL(10,4)   DEFAULT NULL                    COMMENT '测试MAE',
    r2_score            DECIMAL(10,4)   DEFAULT NULL                    COMMENT 'R²分数',
    train_data_count    INT             DEFAULT 0                       COMMENT '训练样本数',
    test_data_count     INT             DEFAULT 0                       COMMENT '测试样本数',
    is_active           TINYINT(1)      DEFAULT 0                       COMMENT '是否激活',
    hyper_params_json   LONGTEXT        DEFAULT NULL                    COMMENT '超参数JSON',
    feature_importance_json LONGTEXT    DEFAULT NULL                    COMMENT '特征重要性JSON',
    train_user_id       VARCHAR(50)     DEFAULT 'admin'                 COMMENT '训练人ID',
    train_start_time    DATETIME        DEFAULT NULL                    COMMENT '训练开始时间',
    train_end_time      DATETIME        DEFAULT NULL                    COMMENT '训练结束时间',
    remark              VARCHAR(500)    DEFAULT NULL                    COMMENT '备注',
    create_time         DATETIME        DEFAULT CURRENT_TIMESTAMP       COMMENT '创建时间',
    PRIMARY KEY (version_id),
    UNIQUE KEY uk_version_code (version_code),
    KEY idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='模型版本表';

-- ------------------------------------------------------------
-- 3. 采摘历史表（用于模型训练）
-- ------------------------------------------------------------
DROP TABLE IF EXISTS xm_harvest_history;
CREATE TABLE xm_harvest_history (
    id                  INT             NOT NULL AUTO_INCREMENT         COMMENT '自增ID',
    record_date         DATE            NOT NULL                        COMMENT '记录日期',
    target_weight       DECIMAL(12,2)   DEFAULT NULL                    COMMENT '目标产量(kg)',
    actual_weight       DECIMAL(12,2)   NOT NULL                        COMMENT '实际重量(kg)',
    loss_rate           DECIMAL(6,4)    DEFAULT NULL                    COMMENT '损耗率',
    actual_workers      INT             NOT NULL                        COMMENT '实际用工人数',
    actual_work_days    DECIMAL(6,1)    NOT NULL                        COMMENT '实际工作天数',
    total_cost          DECIMAL(12,2)   NOT NULL                        COMMENT '总成本',
    labor_cost          DECIMAL(12,2)   DEFAULT NULL                    COMMENT '人工成本',
    material_cost       DECIMAL(12,2)   DEFAULT NULL                    COMMENT '物料成本',
    transport_cost      DECIMAL(12,2)   DEFAULT NULL                    COMMENT '运输成本',
    fruit_type          VARCHAR(32)     NOT NULL                        COMMENT '水果品类',
    season              VARCHAR(20)     DEFAULT NULL                    COMMENT '季节',
    terrain_type        VARCHAR(20)     DEFAULT NULL                    COMMENT '地形类型',
    worker_skill_level  VARCHAR(20)     DEFAULT 'medium'                COMMENT '工人技能水平',
    urgency             VARCHAR(20)     DEFAULT 'normal'                COMMENT '紧急程度',
    efficiency_kg_per_man_day DECIMAL(10,2) DEFAULT NULL               COMMENT '人均日产出(kg)',
    cost_per_kg         DECIMAL(10,2)   DEFAULT NULL                    COMMENT '单位成本(元/kg)',
    create_time         DATETIME        DEFAULT CURRENT_TIMESTAMP       COMMENT '创建时间',
    PRIMARY KEY (id),
    KEY idx_record_date (record_date),
    KEY idx_fruit_type (fruit_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='采摘历史数据表（模型训练用）';

-- ------------------------------------------------------------
-- 4. 预测反馈历史表
-- ------------------------------------------------------------
DROP TABLE IF EXISTS xm_prediction_feedback_history;
CREATE TABLE xm_prediction_feedback_history (
    feedback_id         VARCHAR(50)     NOT NULL                        COMMENT '反馈ID',
    prediction_id       VARCHAR(50)     NOT NULL                        COMMENT '预测ID',
    predicted_value     FLOAT           NOT NULL                        COMMENT '预测值',
    actual_value        FLOAT           NOT NULL                        COMMENT '实际值',
    error_rate          FLOAT           NOT NULL                        COMMENT '误差率',
    is_correct          TINYINT(1)      DEFAULT 0                       COMMENT '是否正确(误差<10%)',
    ensemble_size       INT             DEFAULT 0                       COMMENT '集成分类器数量',
    drift_detected      TINYINT(1)      DEFAULT 0                       COMMENT '是否检测到概念漂移',
    create_time         DATETIME        DEFAULT CURRENT_TIMESTAMP       COMMENT '创建时间',
    PRIMARY KEY (feedback_id),
    KEY idx_prediction_id (prediction_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预测反馈历史表';

-- ------------------------------------------------------------
-- 5. 分类器权重历史表
-- ------------------------------------------------------------
DROP TABLE IF EXISTS xm_classifier_weight_history;
CREATE TABLE xm_classifier_weight_history (
    history_id          VARCHAR(50)     NOT NULL                        COMMENT '历史ID',
    classifier_id       VARCHAR(50)     NOT NULL                        COMMENT '分类器ID',
    weight              FLOAT           NOT NULL                        COMMENT '权重',
    accuracy            FLOAT           NOT NULL                        COMMENT '准确率',
    total_predictions   INT             DEFAULT 0                       COMMENT '总预测数',
    correct_count       INT             DEFAULT 0                       COMMENT '正确预测数',
    create_time         DATETIME        DEFAULT CURRENT_TIMESTAMP       COMMENT '创建时间',
    PRIMARY KEY (history_id),
    KEY idx_classifier_id (classifier_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分类器权重历史表';

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 初始化完成，共创建 5 张表：
--   xm_prediction_record          预测记录（含反馈字段）
--   xm_prediction_model_version   模型版本
--   xm_harvest_history            采摘历史（训练数据）
--   xm_prediction_feedback_history 反馈历史
--   xm_classifier_weight_history  分类器权重历史
-- ============================================================
