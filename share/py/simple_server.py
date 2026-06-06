from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import time
import pymysql
import config

class SimpleHTTPRequestHandler(BaseHTTPRequestHandler):
    # 数据库连接函数
    def get_db_connection(self):
        return pymysql.connect(
            host=config.DB_HOST,
            port=config.DB_PORT,
            user=config.DB_USER,
            password=config.DB_PASSWORD,
            database=config.DB_NAME,
            charset='utf8mb4',
            cursorclass=pymysql.cursors.DictCursor
        )
    def do_OPTIONS(self):
        # 处理 OPTIONS 请求，设置 CORS 头部
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()

    def do_GET(self):
        # 去除查询参数，只匹配路径部分
        path = self.path.split('?')[0]
        if path == '/api/prediction/list':
            # 从数据库查询预测列表
            predictions = []
            try:
                conn = self.get_db_connection()
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM xm_prediction_record ORDER BY create_time DESC")
                predictions = cursor.fetchall()
                conn.close()
            except Exception as e:
                print(f"数据库查询失败: {e}")
            
            self.send_response(200)
            # 设置 CORS 头部
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            response = {
                "code": 200,
                "message": "获取成功",
                "data": predictions,
                "total": len(predictions),
                "page": 1,
                "page_size": 10
            }
            self.wfile.write(json.dumps(response).encode('utf-8'))
        elif path == '/api/prediction/models':
            # 从数据库查询模型列表
            models = []
            try:
                conn = self.get_db_connection()
                cursor = conn.cursor()
                cursor.execute("SELECT * FROM xm_prediction_model_version ORDER BY create_time DESC")
                models = cursor.fetchall()
                conn.close()
            except Exception as e:
                print(f"数据库查询失败: {e}")
            
            self.send_response(200)
            # 设置 CORS 头部
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            response = {
                "code": 200,
                "message": "获取成功",
                "data": models
            }
            self.wfile.write(json.dumps(response).encode('utf-8'))
        else:
            self.send_response(404)
            # 设置 CORS 头部
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(b'Not Found')

    def do_POST(self):
        if self.path == '/api/prediction/predict':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data)
            
            # 生成预测ID
            prediction_id = f"PRED{int(time.time() * 1000)}"
            
            # 构建预测数据
            prediction_data = {
                "prediction_id": prediction_id,
                "prediction_name": data.get("prediction_name", "测试预测"),
                "prediction_mode": data.get("prediction_mode"),
                "target_weight": data.get("target_weight"),
                "budget": data.get("budget"),
                "predicted_harvest_weight": data.get("target_weight", 0) * 1.1,
                "predicted_workers": 5,
                "total_cost": 1000,
                "prediction_status": "draft"
            }
            
            # 保存到数据库
            try:
                conn = self.get_db_connection()
                cursor = conn.cursor()
                cursor.execute(
                    "INSERT INTO xm_prediction_record (prediction_id, prediction_name, prediction_mode, target_weight, budget, predicted_harvest_weight, predicted_workers, total_cost, prediction_status) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
                    (prediction_id, prediction_data['prediction_name'], prediction_data['prediction_mode'], prediction_data['target_weight'], prediction_data['budget'], prediction_data['predicted_harvest_weight'], prediction_data['predicted_workers'], prediction_data['total_cost'], prediction_data['prediction_status'])
                )
                conn.commit()
                conn.close()
            except Exception as e:
                print(f"数据库插入失败: {e}")
            
            self.send_response(200)
            # 设置 CORS 头部
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            response = {
                "code": 200,
                "message": "预测成功",
                "data": prediction_data
            }
            self.wfile.write(json.dumps(response).encode('utf-8'))
        elif self.path == '/api/prediction/train':
            # 生成模型ID
            version_id = f"MODEL{int(time.time() * 1000)}"
            
            # 构建模型数据
            model_data = {
                "version_id": version_id,
                "version_name": "测试模型",
                "model_type": "SCIW",
                "train_rmse": 0.1,
                "train_mae": 0.05,
                "test_rmse": 0.15,
                "test_mae": 0.08,
                "r2_score": 0.95,
                "is_active": False
            }
            
            # 保存到数据库
            try:
                conn = self.get_db_connection()
                cursor = conn.cursor()
                cursor.execute(
                    "INSERT INTO xm_prediction_model_version (version_id, version_name, model_type, train_rmse, train_mae, test_rmse, test_mae, r2_score, is_active) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
                    (version_id, model_data['version_name'], model_data['model_type'], model_data['train_rmse'], model_data['train_mae'], model_data['test_rmse'], model_data['test_mae'], model_data['r2_score'], 0 if not model_data['is_active'] else 1)
                )
                conn.commit()
                conn.close()
            except Exception as e:
                print(f"数据库插入失败: {e}")
            
            self.send_response(200)
            # 设置 CORS 头部
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            response = {
                "code": 200,
                "message": "训练成功",
                "data": model_data
            }
            self.wfile.write(json.dumps(response).encode('utf-8'))
        elif '/api/prediction/issue/' in self.path:
            prediction_id = self.path.split('/')[-1]
            
            # 更新数据库中预测任务状态
            try:
                conn = self.get_db_connection()
                cursor = conn.cursor()
                cursor.execute(
                    "UPDATE xm_prediction_record SET prediction_status = 'issued', issued_time = NOW() WHERE prediction_id = %s",
                    (prediction_id,)
                )
                conn.commit()
                conn.close()
            except Exception as e:
                print(f"数据库更新失败: {e}")
            
            self.send_response(200)
            # 设置 CORS 头部
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            response = {
                "code": 200,
                "message": "下发成功",
                "data": {
                    "prediction_id": prediction_id,
                    "prediction_status": "issued"
                }
            }
            self.wfile.write(json.dumps(response).encode('utf-8'))
        elif '/api/prediction/models/activate/' in self.path:
            version_id = self.path.split('/')[-1]
            
            # 更新数据库中模型激活状态
            try:
                conn = self.get_db_connection()
                cursor = conn.cursor()
                # 先将所有模型设置为非激活
                cursor.execute("UPDATE xm_prediction_model_version SET is_active = 0")
                # 再将指定模型设置为激活
                cursor.execute("UPDATE xm_prediction_model_version SET is_active = 1 WHERE version_id = %s", (version_id,))
                conn.commit()
                conn.close()
            except Exception as e:
                print(f"数据库更新失败: {e}")
            
            self.send_response(200)
            # 设置 CORS 头部
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            response = {
                "code": 200,
                "message": "激活成功",
                "data": {
                    "version_id": version_id,
                    "is_active": True
                }
            }
            self.wfile.write(json.dumps(response).encode('utf-8'))
        else:
            self.send_response(404)
            # 设置 CORS 头部
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(b'Not Found')

    def do_PUT(self):
        if '/api/prediction/update/' in self.path:
            prediction_id = self.path.split('/')[-1]
            
            # 读取请求体
            content_length = int(self.headers['Content-Length'])
            put_data = self.rfile.read(content_length)
            data = json.loads(put_data)
            
            # 更新数据库中预测任务信息
            updated_prediction = None
            try:
                conn = self.get_db_connection()
                cursor = conn.cursor()
                cursor.execute(
                    "UPDATE xm_prediction_record SET prediction_name = %s, predicted_harvest_weight = %s, predicted_workers = %s, total_cost = %s, update_time = NOW() WHERE prediction_id = %s",
                    (data.get('prediction_name'), data.get('predicted_harvest_weight'), data.get('predicted_workers'), data.get('total_cost'), prediction_id)
                )
                # 查询更新后的预测任务
                cursor.execute("SELECT * FROM xm_prediction_record WHERE prediction_id = %s", (prediction_id,))
                updated_prediction = cursor.fetchone()
                conn.commit()
                conn.close()
            except Exception as e:
                print(f"数据库更新失败: {e}")
            
            self.send_response(200)
            # 设置 CORS 头部
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            response = {
                "code": 200,
                "message": "更新成功",
                "data": updated_prediction or {
                    "prediction_id": prediction_id,
                    "prediction_name": "更新后的预测",
                    "prediction_status": "draft"
                }
            }
            self.wfile.write(json.dumps(response).encode('utf-8'))
        else:
            self.send_response(404)
            # 设置 CORS 头部
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(b'Not Found')

if __name__ == '__main__':
    host = 'localhost'
    port = 8000
    server = HTTPServer((host, port), SimpleHTTPRequestHandler)
    print(f"简单HTTP服务器运行在 http://{host}:{port}")
    server.serve_forever()
