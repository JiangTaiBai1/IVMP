#!/usr/bin/env python3
"""
运行数据库迁移脚本
重复执行是安全的：已存在的列/表会被自动跳过
"""
import os
import mysql.connector
from mysql.connector import Error
import config

# 需要添加到 xm_prediction_record 的列定义
# (列名, DDL片段)
FEEDBACK_COLUMNS = [
    ("actual_harvest_weight", "FLOAT DEFAULT NULL COMMENT '实际收获重量(kg)'"),
    ("actual_workers",        "INT DEFAULT NULL COMMENT '实际使用工人数'"),
    ("actual_work_days",      "INT DEFAULT NULL COMMENT '实际工作天数'"),
    ("actual_cost",           "FLOAT DEFAULT NULL COMMENT '实际成本'"),
    ("feedback_remark",       "VARCHAR(500) DEFAULT NULL COMMENT '反馈备注'"),
]

# 可安全忽略的 MySQL 错误码
IGNORABLE_ERRORS = {
    1060,  # Duplicate column name
    1061,  # Duplicate key name
    1050,  # Table already exists
    1091,  # Can't DROP; column/key doesn't exist
}


def column_exists(cursor, db: str, table: str, column: str) -> bool:
    cursor.execute(
        "SELECT COUNT(*) FROM information_schema.columns "
        "WHERE table_schema=%s AND table_name=%s AND column_name=%s",
        (db, table, column),
    )
    row = cursor.fetchone()
    return bool(row and row[0] > 0)


def exec_sql(cursor, sql: str, label: str):
    try:
        cursor.execute(sql)
        # 消费所有结果集，防止 Commands out of sync
        while cursor.nextset():
            pass
        print(f"  ✓ {label}")
        return True
    except Error as e:
        if e.errno in IGNORABLE_ERRORS:
            print(f"  ⚠ 跳过（已存在）: {label}")
            return True
        print(f"  ✗ 失败: {label}")
        print(f"     错误: {e}")
        return False


def run_migrations():
    conn = None
    try:
        conn = mysql.connector.connect(
            host=config.DB_HOST,
            port=config.DB_PORT,
            user=config.DB_USER,
            password=config.DB_PASSWORD,
            database=config.DB_NAME,
            autocommit=True,
        )
        cursor = conn.cursor()
        db_name = config.DB_NAME
        ok = skip = fail = 0

        print("=" * 55)
        print("步骤 1/2：检查并添加反馈字段到 xm_prediction_record")
        print("=" * 55)
        for col_name, col_def in FEEDBACK_COLUMNS:
            if column_exists(cursor, db_name, "xm_prediction_record", col_name):
                print(f"  ⚠ 跳过（已存在）: {col_name}")
                skip += 1
            else:
                sql = f"ALTER TABLE xm_prediction_record ADD COLUMN {col_name} {col_def}"
                if exec_sql(cursor, sql, f"ADD COLUMN {col_name}"):
                    ok += 1
                else:
                    fail += 1

        print()
        print("=" * 55)
        print("步骤 2/2：执行 SQL 迁移文件")
        print("=" * 55)

        migrations_dir = os.path.join(os.path.dirname(__file__), "migrations")
        sql_files = sorted(f for f in os.listdir(migrations_dir) if f.endswith(".sql"))

        for sql_file in sql_files:
            print(f"\n  文件: {sql_file}")
            with open(os.path.join(migrations_dir, sql_file), encoding="utf-8") as f:
                content = f.read()

            # 按分号分割，跳过注释和空语句
            for raw in content.split(";"):
                stmt = "\n".join(
                    line for line in raw.splitlines()
                    if line.strip() and not line.strip().startswith("--")
                ).strip()
                if not stmt:
                    continue
                label = stmt.replace("\n", " ")[:72]
                if exec_sql(cursor, stmt, label):
                    ok += 1
                else:
                    fail += 1

        print()
        print("=" * 55)
        print(f"迁移完成  ✓成功:{ok}  ⚠跳过:{skip}  ✗失败:{fail}")
        if fail == 0:
            print("[OK] 所有迁移执行成功，重复执行是安全的")
        else:
            print("[WARNING] 有语句执行失败，请检查上方错误信息")

    except Error as e:
        print(f"[ERROR] 数据库连接失败: {e}")
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()


if __name__ == "__main__":
    run_migrations()
