from flask import Flask, request, jsonify, Response
from PIL import Image
import io
import base64
import numpy as np
import re
import cv2  # 新增：用于视频和摄像头处理
from ultralytics import YOLO
import os
import json
import traceback
import threading  # 新增：用于摄像头检测的线程管理

app = Flask(__name__)
DEBUG = True
app.config['DEBUG'] = DEBUG

# 加载YOLO模型
try:
    app.logger.info("开始加载YOLO模型: best.pt")
    # model = YOLO('runs/fruit_detect/exp/weights/best.pt')
    model = YOLO('runs/classify/train/weights/best.pt')  # 用品质模型代替通用模型
    app.logger.info("YOLO模型加载成功")
except Exception as e:
    app.logger.error(f"YOLO模型加载失败: {str(e)}")
    app.logger.error(traceback.format_exc())
    raise

# 确保目录存在
try:
    os.makedirs('uploads', exist_ok=True)
    os.makedirs('results', exist_ok=True)
    app.logger.info("上传和结果目录准备就绪")
except Exception as e:
    app.logger.error(f"创建目录失败: {str(e)}")
    app.logger.error(traceback.format_exc())

# 摄像头相关全局变量
camera = None
camera_thread = None
camera_running = False
current_camera_frame = None  # 存储当前摄像头检测帧


@app.route('/detect', methods=['POST'])
def detect_objects():
    app.logger.info("收到/detect请求")
    try:
        # 步骤1: 验证请求数据
        if not request.is_json:
            return jsonify({'status': 'error', 'message': '请求需为JSON格式'}), 400

        data = request.get_json()
        if 'image' not in data:
            return jsonify({'status': 'error', 'message': '缺少image字段'}), 400

        # 步骤2: 解码base64图像数据
        image_data = data['image']
        app.logger.info(f"收到图像数据，长度: {len(image_data)}字符")

        if image_data.startswith(('data:image/', 'data:application/')):
            app.logger.warning("检测到数据头，自动去除")
            image_data = image_data.split(',', 1)[1] if ',' in image_data else image_data

        image_data_stripped = image_data.strip()
        base64_pattern = re.compile(r'^[A-Za-z0-9+/=]+$')
        if not base64_pattern.match(image_data_stripped):
            raise ValueError("图像数据不符合base64格式特征")

        try:
            image_bytes = base64.b64decode(image_data_stripped)
            image = Image.open(io.BytesIO(image_bytes))
            if image.format not in ['JPEG', 'PNG', 'BMP', 'GIF']:
                raise ValueError(f"不支持的图像格式: {image.format}")
            app.logger.info(f"图像打开成功，格式: {image.format}，尺寸: {image.size}")
        except Exception as e:
            return jsonify({'status': 'error', 'message': f'图像解码失败: {str(e)}'}), 400

        # 步骤3: 保存并处理图像
        image_path = os.path.join('uploads', 'temp_image.jpg')
        if image.mode in ['RGBA', 'LA'] or (image.mode == 'P' and 'transparency' in image.info):
            app.logger.info(f"图像模式为{image.mode}，转换为RGB模式")
            background = Image.new('RGB', image.size, (255, 255, 255))
            background.paste(image, mask=image.split()[-1] if image.mode in ['RGBA', 'LA'] else None)
            background.save(image_path, quality=95)
        else:
            image.convert('RGB').save(image_path, quality=95)
        app.logger.info(f"图像已保存到: {image_path}")

        # 步骤4: YOLO检测
        results = model(image_path)
        app.logger.info(f"检测完成，返回{len(results)}个结果")

        # 步骤5: 处理检测结果
        detection_results = []
        result_image_path = os.path.join('results', 'result.jpg')
        results[0].save(result_image_path)
        app.logger.info(f"结果图像已保存到: {result_image_path}")

        for box in results[0].boxes:
            cls = int(box.cls[0])
            conf = float(box.conf[0])
            xyxy = box.xyxy[0].tolist()
            detection_results.append({
                'class': model.names[cls],
                'confidence': round(conf, 2),
                'bbox': [round(coord, 2) for coord in xyxy]
            })

        # 步骤6: 转换结果图像为base64
        with open(result_image_path, 'rb') as f:
            result_image_data = base64.b64encode(f.read()).decode('utf-8')

        return jsonify({
            'status': 'success',
            'detections': detection_results,
            'result_image': result_image_data
        })

    except Exception as e:
        app.logger.error(f"图像检测异常: {str(e)}")
        app.logger.error(traceback.format_exc())
        return jsonify({'status': 'error', 'message': str(e)}), 500


@app.route('/detect/video', methods=['POST'])
def detect_video():
    app.logger.info("收到视频检测请求")
    try:
        if not request.is_json:
            return jsonify({'status': 'error', 'message': '请求需为JSON格式'}), 400

        data = request.get_json()
        if 'video' not in data:
            return jsonify({'status': 'error', 'message': '缺少video字段'}), 400

        video_data = data['video']
        try:
            video_bytes = base64.b64decode(video_data)
            video_path = os.path.join('uploads', 'temp_video.mp4')
            with open(video_path, 'wb') as f:
                f.write(video_bytes)
            app.logger.info(f"视频保存至: {video_path}")
        except Exception as e:
            return jsonify({'status': 'error', 'message': f'视频解码失败: {str(e)}'}), 400

        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            return jsonify({'status': 'error', 'message': '无法打开视频文件'}), 500

        fps = cap.get(cv2.CAP_PROP_FPS)
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

        output_path = os.path.join('results', 'result_video.mp4')
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))

        frame_count = 0
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break
            frame_count += 1

            pil_frame = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
            results = model(pil_frame)

            for result in results:
                annotated_frame = result.plot()
                cv2_frame = cv2.cvtColor(np.array(annotated_frame), cv2.COLOR_RGB2BGR)
                out.write(cv2_frame)

        cap.release()
        out.release()
        app.logger.info(f"视频检测完成，共{frame_count}帧")

        with open(output_path, 'rb') as f:
            result_video_data = base64.b64encode(f.read()).decode('utf-8')

        return jsonify({
            'status': 'success',
            'result_video': result_video_data,
            'frame_count': frame_count
        })

    except Exception as e:
        app.logger.error(f"视频检测异常: {str(e)}")
        app.logger.error(traceback.format_exc())
        return jsonify({'status': 'error', 'message': str(e)}), 500


def camera_detection_loop():
    global camera_running, current_camera_frame
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        app.logger.error("无法打开摄像头")
        camera_running = False
        return

    while camera_running:
        ret, frame = cap.read()
        if not ret:
            app.logger.warning("摄像头取帧失败")
            continue

        pil_frame = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
        results = model(pil_frame)

        for result in results:
            annotated_frame = result.plot()
            cv2_frame = cv2.cvtColor(np.array(annotated_frame), cv2.COLOR_RGB2BGR)
            current_camera_frame = cv2_frame.copy()

    cap.release()


@app.route('/detect/camera/start', methods=['POST'])
def start_camera_detection():
    global camera_running, camera_thread, current_camera_frame
    if camera_running:
        return jsonify({'status': 'error', 'message': '摄像头检测已在运行'}), 400

    camera_running = True
    current_camera_frame = None
    camera_thread = threading.Thread(target=camera_detection_loop)
    camera_thread.daemon = True
    camera_thread.start()
    app.logger.info("摄像头检测已启动")
    return jsonify({'status': 'success', 'message': '摄像头检测启动成功'})


@app.route('/detect/camera/stop', methods=['POST'])
def stop_camera_detection():
    global camera_running
    camera_running = False
    if camera_thread:
        camera_thread.join(timeout=2.0)
    app.logger.info("摄像头检测已停止")
    return jsonify({'status': 'success', 'message': '摄像头检测已停止'})


@app.route('/detect/camera/stream', methods=['GET'])
def camera_stream():
    def generate_frames():
        while camera_running:
            if current_camera_frame is not None:
                _, buffer = cv2.imencode('.jpg', current_camera_frame, [cv2.IMWRITE_JPEG_QUALITY, 70])
                frame = buffer.tobytes()
                yield (b'--frame\r\n'
                       b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')
            import time
            time.sleep(0.1)

    return Response(generate_frames(), mimetype='multipart/x-mixed-replace; boundary=frame')


@app.route('/health', methods=['GET'])
def health_check():
    try:
        test_img = np.zeros((640, 640, 3), dtype=np.uint8)
        model(test_img)
        return jsonify({
            'status': 'running',
            'model_status': 'healthy',
            'features': {
                'image': True,
                'video': True,
                'camera': True
            }
        })
    except Exception as e:
        return jsonify({
            'status': 'running',
            'model_status': 'error',
            'message': str(e)
        }), 500


if __name__ == '__main__':
    app.logger.info("启动YOLO服务，支持图像、视频、摄像头检测...")
    app.run(host='0.0.0.0', port=5000, debug=DEBUG)