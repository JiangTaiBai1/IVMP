import json
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple

import mysql.connector
from mysql.connector import Error

import config


class PredictionRepository:
    """MySQL repository for prediction records."""

    def __init__(self):
        self.db_config = {
            "host": config.DB_HOST,
            "port": config.DB_PORT,
            "user": config.DB_USER,
            "password": config.DB_PASSWORD,
            "database": config.DB_NAME,
            "autocommit": False,
        }
        self._ensure_schema()

    def _get_connection(self):
        return mysql.connector.connect(**self.db_config)

    def _ensure_schema(self):
        """Ensure live database has the columns expected by the current code."""
        conn = self._get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(
                """
                SELECT COUNT(*)
                FROM information_schema.columns
                WHERE table_schema = %s
                  AND table_name = %s
                  AND column_name = %s
                """,
                (config.DB_NAME, "xm_prediction_record", "algorithm_summary_json"),
            )
            exists_row = cursor.fetchone()
            exists = bool(exists_row and exists_row[0])
            if not exists:
                cursor.execute(
                    """
                    ALTER TABLE xm_prediction_record
                    ADD COLUMN algorithm_summary_json LONGTEXT DEFAULT NULL COMMENT '算法摘要JSON'
                    """
                )
                conn.commit()
        finally:
            cursor.close()
            conn.close()

    def _fetchone_dict(self, cursor) -> Optional[Dict[str, Any]]:
        row = cursor.fetchone()
        if row is None:
            return None
        columns = [col[0] for col in cursor.description]
        return dict(zip(columns, row))

    def _fetchall_dict(self, cursor) -> List[Dict[str, Any]]:
        rows = cursor.fetchall()
        columns = [col[0] for col in cursor.description]
        return [dict(zip(columns, row)) for row in rows]

    def health_check(self) -> Dict[str, Any]:
        try:
            conn = self._get_connection()
            cursor = conn.cursor()
            cursor.execute("SELECT 1")
            cursor.fetchone()
            cursor.close()
            conn.close()
            return {"connected": True, "database": config.DB_NAME}
        except Error as exc:
            return {"connected": False, "database": config.DB_NAME, "error": str(exc)}

    def _decode_prediction_record(self, result: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
        if not result:
            return result

        json_mappings = {
            "fruit_demands_json": "size_demands",
            "worker_breakdown_json": "worker_breakdown",
            "cost_breakdown_json": "cost_breakdown",
            "fruit_breakdown_json": "fruit_breakdown",
            "algorithm_summary_json": "algorithm_summary",
        }
        for raw_key, target_key in json_mappings.items():
            if result.get(raw_key):
                result[target_key] = json.loads(result[raw_key])
        if result.get("size_demands") and not result.get("fruit_demands"):
            result["fruit_demands"] = result["size_demands"]
        return result

    def create_prediction(self, **kwargs) -> str:
        prediction_id = kwargs.get("prediction_id") or f"PRED{datetime.now().strftime('%Y%m%d%H%M%S%f')}"
        prediction_no = kwargs.get("prediction_no") or f"PRE{datetime.now().strftime('%Y%m%d%H%M%S')}"
        query = """
        INSERT INTO xm_prediction_record (
            prediction_id, prediction_no, prediction_name, prediction_mode,
            target_weight, budget, fruit_demands_json,
            fruit_type, season, terrain_type, worker_skill_level, urgency,
            predicted_harvest_weight, predicted_harvest_count, predicted_workers,
            predicted_work_days, predicted_daily_workers,
            total_cost, labor_cost, material_cost, transport_cost,
            worker_breakdown_json, cost_breakdown_json, fruit_breakdown_json,
            confidence_lower, confidence_upper, algorithm_summary_json,
            prediction_status, create_user_id
        ) VALUES (
            %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s,
            %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s,
            %s, %s, %s, %s, %s
        )
        """
        params = [
            prediction_id,
            prediction_no,
            kwargs.get("prediction_name"),
            kwargs.get("prediction_mode"),
            kwargs.get("target_weight"),
            kwargs.get("budget"),
            json.dumps(kwargs.get("size_demands") or kwargs.get("fruit_demands"), ensure_ascii=False) if (kwargs.get("size_demands") or kwargs.get("fruit_demands")) else None,
            kwargs.get("fruit_type"),
            kwargs.get("season"),
            kwargs.get("terrain_type"),
            kwargs.get("worker_skill_level"),
            kwargs.get("urgency"),
            kwargs.get("predicted_harvest_weight"),
            kwargs.get("predicted_harvest_count"),
            kwargs.get("predicted_workers"),
            kwargs.get("predicted_work_days"),
            kwargs.get("predicted_daily_workers"),
            kwargs.get("total_cost"),
            kwargs.get("labor_cost"),
            kwargs.get("material_cost"),
            kwargs.get("transport_cost"),
            kwargs.get("worker_breakdown_json"),
            kwargs.get("cost_breakdown_json"),
            kwargs.get("fruit_breakdown_json"),
            kwargs.get("confidence_lower"),
            kwargs.get("confidence_upper"),
            kwargs.get("algorithm_summary_json"),
            "draft",
            kwargs.get("create_user_id", "admin"),
        ]

        conn = self._get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(query, params)
            conn.commit()
            return prediction_id
        finally:
            cursor.close()
            conn.close()

    def get_prediction_by_id(self, prediction_id: str) -> Optional[Dict[str, Any]]:
        query = "SELECT * FROM xm_prediction_record WHERE prediction_id = %s"
        conn = self._get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(query, (prediction_id,))
            result = self._fetchone_dict(cursor)
            return self._decode_prediction_record(result)
        finally:
            cursor.close()
            conn.close()

    def get_prediction_list(
        self, page: int, page_size: int, status: Optional[str] = None, fruit_type: Optional[str] = None
    ) -> Tuple[List[Dict[str, Any]], int]:
        where_clause = []
        params: List[Any] = []
        if status:
            where_clause.append("prediction_status = %s")
            params.append(status)
        if fruit_type:
            where_clause.append("fruit_type = %s")
            params.append(fruit_type)

        where_sql = f" WHERE {' AND '.join(where_clause)}" if where_clause else ""
        count_query = f"SELECT COUNT(*) AS total FROM xm_prediction_record{where_sql}"
        data_query = f"""
        SELECT * FROM xm_prediction_record
        {where_sql}
        ORDER BY create_time DESC
        LIMIT %s OFFSET %s
        """

        conn = self._get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(count_query, params)
            total_row = self._fetchone_dict(cursor)
            total = total_row["total"] if total_row else 0

            data_params = [*params, page_size, (page - 1) * page_size]
            cursor.execute(data_query, data_params)
            results = self._fetchall_dict(cursor)
            return [self._decode_prediction_record(item) for item in results], total
        finally:
            cursor.close()
            conn.close()

    def update_prediction(self, prediction_id: str, **kwargs):
        field_map = {
            "prediction_name": "prediction_name",
            "prediction_mode": "prediction_mode",
            "target_weight": "target_weight",
            "budget": "budget",
            "size_demands": "fruit_demands_json",
            "fruit_type": "fruit_type",
            "season": "season",
            "terrain_type": "terrain_type",
            "worker_skill_level": "worker_skill_level",
            "urgency": "urgency",
            "predicted_harvest_weight": "predicted_harvest_weight",
            "predicted_harvest_count": "predicted_harvest_count",
            "predicted_workers": "predicted_workers",
            "predicted_work_days": "predicted_work_days",
            "predicted_daily_workers": "predicted_daily_workers",
            "total_cost": "total_cost",
            "labor_cost": "labor_cost",
            "material_cost": "material_cost",
            "transport_cost": "transport_cost",
            "worker_breakdown_json": "worker_breakdown_json",
            "cost_breakdown_json": "cost_breakdown_json",
            "fruit_breakdown_json": "fruit_breakdown_json",
            "confidence_lower": "confidence_lower",
            "confidence_upper": "confidence_upper",
            "algorithm_summary_json": "algorithm_summary_json",
            "update_user_id": "update_user_id",
        }

        update_fields = []
        params: List[Any] = []
        for source_key, db_key in field_map.items():
            if source_key not in kwargs:
                continue
            update_fields.append(f"{db_key} = %s")
            value = kwargs[source_key]
            if source_key == "size_demands":
                value = json.dumps(value, ensure_ascii=False) if value else None
            params.append(value)

        update_fields.append("update_time = CURRENT_TIMESTAMP")
        params.append(prediction_id)
        query = f"UPDATE xm_prediction_record SET {', '.join(update_fields)} WHERE prediction_id = %s"

        conn = self._get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(query, params)
            conn.commit()
        finally:
            cursor.close()
            conn.close()

    def issue_prediction(self, prediction_id: str, issued_to: str, issued_remark: Optional[str]):
        query = """
        UPDATE xm_prediction_record
        SET prediction_status = 'issued',
            issued_to = %s,
            issued_time = CURRENT_TIMESTAMP,
            issued_remark = %s,
            update_user_id = 'admin'
        WHERE prediction_id = %s
        """
        conn = self._get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(query, (issued_to, issued_remark, prediction_id))
            conn.commit()
        finally:
            cursor.close()
            conn.close()

    def create_model_version(self, **kwargs) -> str:
        version_id = kwargs.get("version_id") or f"MODEL{datetime.now().strftime('%Y%m%d%H%M%S%f')}"
        query = """
        INSERT INTO xm_prediction_model_version (
            version_id, version_code, version_name, model_type, model_path,
            train_rmse, train_mae, test_rmse, test_mae, r2_score,
            train_data_count, test_data_count, is_active,
            hyper_params_json, feature_importance_json,
            train_user_id, train_start_time, train_end_time, remark
        ) VALUES (
            %s, %s, %s, %s, %s, %s, %s, %s, %s, %s,
            %s, %s, %s, %s, %s, %s, %s, %s, %s
        )
        """
        params = [
            version_id,
            kwargs.get("version_code"),
            kwargs.get("version_name"),
            kwargs.get("model_type"),
            kwargs.get("model_path"),
            kwargs.get("train_rmse"),
            kwargs.get("train_mae"),
            kwargs.get("test_rmse"),
            kwargs.get("test_mae"),
            kwargs.get("r2_score"),
            kwargs.get("train_data_count", 0),
            kwargs.get("test_data_count", 0),
            1 if kwargs.get("is_active") else 0,
            json.dumps(kwargs.get("hyper_params", {}), ensure_ascii=False),
            json.dumps(kwargs.get("feature_importance", {}), ensure_ascii=False),
            kwargs.get("train_user_id", "admin"),
            kwargs.get("train_start_time"),
            kwargs.get("train_end_time"),
            kwargs.get("remark"),
        ]

        conn = self._get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(query, params)
            conn.commit()
            return version_id
        finally:
            cursor.close()
            conn.close()

    def get_model_list(self) -> List[Dict[str, Any]]:
        query = "SELECT * FROM xm_prediction_model_version ORDER BY create_time DESC"
        conn = self._get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(query)
            results = self._fetchall_dict(cursor)
            for result in results:
                if result.get("hyper_params_json"):
                    result["hyper_params"] = json.loads(result["hyper_params_json"])
                if result.get("feature_importance_json"):
                    result["feature_importance"] = json.loads(result["feature_importance_json"])
            return results
        finally:
            cursor.close()
            conn.close()

    def activate_model(self, version_id: str):
        conn = self._get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute("UPDATE xm_prediction_model_version SET is_active = 0")
            cursor.execute(
                "UPDATE xm_prediction_model_version SET is_active = 1 WHERE version_id = %s",
                (version_id,),
            )
            conn.commit()
        finally:
            cursor.close()
            conn.close()

    def get_harvest_history(self, limit: Optional[int] = None) -> List[Dict[str, Any]]:
        """
        获取训练数据：
        1. 优先从 xm_harvest_history 取（有真实字段名）
        2. 同时从 xm_prediction_record 取已完成且有真实反馈的记录
        两者合并后返回，字段统一为算法能识别的格式
        """
        results = []

        conn = self._get_connection()
        cursor = conn.cursor()
        try:
            # 来源1：历史采摘表
            try:
                q1 = """
                SELECT record_date, target_weight, actual_weight, loss_rate,
                       actual_workers, actual_work_days, total_cost, labor_cost,
                       material_cost, transport_cost, fruit_type, season, terrain_type,
                       efficiency_kg_per_man_day, cost_per_kg
                FROM xm_harvest_history
                ORDER BY record_date DESC
                """
                if limit:
                    q1 += f" LIMIT {int(limit)}"
                cursor.execute(q1)
                results.extend(self._fetchall_dict(cursor))
            except Exception:
                pass  # 表不存在时跳过

            # 来源2：预测记录中有真实反馈的数据
            q2 = """
            SELECT
                create_time        AS record_date,
                target_weight,
                actual_harvest_weight  AS actual_weight,
                NULL               AS loss_rate,
                actual_workers,
                actual_work_days,
                actual_cost        AS total_cost,
                NULL               AS labor_cost,
                NULL               AS material_cost,
                NULL               AS transport_cost,
                fruit_type,
                season,
                terrain_type,
                worker_skill_level,
                urgency,
                predicted_harvest_weight,
                predicted_workers,
                predicted_work_days
            FROM xm_prediction_record
            WHERE prediction_status = 'completed'
              AND actual_harvest_weight IS NOT NULL
              AND actual_harvest_weight > 0
              AND actual_workers IS NOT NULL
              AND actual_work_days IS NOT NULL
            ORDER BY create_time DESC
            """
            cursor.execute(q2)
            results.extend(self._fetchall_dict(cursor))

        finally:
            cursor.close()
            conn.close()

        return results

    def record_prediction_feedback(self, prediction_id: str, **kwargs) -> bool:
        """记录预测反馈，用于算法学习"""
        query = """
        UPDATE xm_prediction_record
        SET actual_harvest_weight = %s,
            actual_workers = %s,
            actual_work_days = %s,
            actual_cost = %s,
            feedback_remark = %s,
            prediction_status = 'completed',
            update_user_id = %s,
            update_time = CURRENT_TIMESTAMP
        WHERE prediction_id = %s
        """
        params = [
            kwargs.get("actual_harvest_weight"),
            kwargs.get("actual_workers"),
            kwargs.get("actual_work_days"),
            kwargs.get("actual_cost"),
            kwargs.get("feedback_remark"),
            kwargs.get("update_user_id", "admin"),
            prediction_id,
        ]

        conn = self._get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(query, params)
            conn.commit()
            return True
        except Error as exc:
            print(f"Error recording feedback: {exc}")
            return False
        finally:
            cursor.close()
            conn.close()
