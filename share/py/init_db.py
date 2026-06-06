import pymysql
import config

# 连接到MySQL数据库
conn = pymysql.connect(
    host=config.DB_HOST,
    port=config.DB_PORT,
    user=config.DB_USER,
    password=config.DB_PASSWORD,
    database=config.DB_NAME,
    charset='utf8mb4',
    cursorclass=pymysql.cursors.DictCursor
)
cursor = conn.cursor()

# 创建预测记录表
cursor.execute('''
CREATE TABLE IF NOT EXISTS xm_prediction_record (
    prediction_id VARCHAR(50) PRIMARY KEY,
    prediction_no VARCHAR(50),
    prediction_name VARCHAR(255),
    prediction_mode VARCHAR(50),
    target_weight DECIMAL(10,2),
    budget DECIMAL(10,2),
    fruit_demands_json TEXT,
    fruit_type VARCHAR(100),
    season VARCHAR(50),
    terrain_type VARCHAR(50),
    worker_skill_level VARCHAR(50),
    urgency VARCHAR(50),
    predicted_harvest_weight DECIMAL(10,2),
    predicted_harvest_count INT,
    predicted_workers INT,
    predicted_work_days INT,
    predicted_daily_workers INT,
    total_cost DECIMAL(10,2),
    labor_cost DECIMAL(10,2),
    material_cost DECIMAL(10,2),
    transport_cost DECIMAL(10,2),
    worker_breakdown_json TEXT,
    cost_breakdown_json TEXT,
    fruit_breakdown_json TEXT,
    confidence_lower DECIMAL(10,2),
    confidence_upper DECIMAL(10,2),
    algorithm_summary_json TEXT,
    prediction_status VARCHAR(50),
    issued_to VARCHAR(100),
    issued_time DATETIME,
    issued_remark TEXT,
    create_user_id VARCHAR(50),
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_user_id VARCHAR(50),
    update_time DATETIME
)
''')

# 创建模型版本表
cursor.execute('''
CREATE TABLE IF NOT EXISTS xm_prediction_model_version (
    version_id VARCHAR(50) PRIMARY KEY,
    version_code VARCHAR(50),
    version_name VARCHAR(255),
    model_type VARCHAR(50),
    model_path VARCHAR(255),
    train_rmse DECIMAL(10,4),
    train_mae DECIMAL(10,4),
    test_rmse DECIMAL(10,4),
    test_mae DECIMAL(10,4),
    r2_score DECIMAL(10,4),
    train_data_count INT,
    test_data_count INT,
    is_active TINYINT(1),
    hyper_params_json TEXT,
    feature_importance_json TEXT,
    train_user_id VARCHAR(50),
    train_start_time DATETIME,
    train_end_time DATETIME,
    remark TEXT,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
)
''')

# 创建采摘历史表
cursor.execute('''
CREATE TABLE IF NOT EXISTS xm_harvest_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    record_date DATE,
    target_weight DECIMAL(10,2),
    actual_weight DECIMAL(10,2),
    loss_rate DECIMAL(10,4),
    actual_workers INT,
    actual_work_days INT,
    total_cost DECIMAL(10,2),
    labor_cost DECIMAL(10,2),
    material_cost DECIMAL(10,2),
    transport_cost DECIMAL(10,2),
    fruit_type VARCHAR(100),
    season VARCHAR(50),
    terrain_type VARCHAR(50),
    efficiency_kg_per_man_day DECIMAL(10,4),
    cost_per_kg DECIMAL(10,4),
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
)
''')

# 提交更改并关闭连接
conn.commit()
conn.close()

print(f"数据库 {config.DB_NAME} 初始化完成")
