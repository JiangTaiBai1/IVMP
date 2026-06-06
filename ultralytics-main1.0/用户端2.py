import tkinter as tk
from tkinter import ttk, filedialog, messagebox
import requests
import base64
from PIL import Image, ImageTk
import io
import threading
import time
import cv2
import numpy as np

class YOLOClient:
    def __init__(self, root):
        self.root = root
        self.root.title("YOLO目标检测客户端")
        self.root.geometry("1000x700")
        self.root.minsize(800, 600)
        
        # 设置中文字体
        self.style = ttk.Style()
        self.style.configure("TLabel", font=("SimHei", 10))
        self.style.configure("TButton", font=("SimHei", 10))
        self.style.configure("Header.TLabel", font=("SimHei", 12, "bold"))
        
        # 服务器地址
        self.server_url = tk.StringVar(value="http://127.0.0.1:5000")
        
        # 状态变量
        self.camera_running = False
        self.detection_thread = None
        
        # 创建界面
        self._create_widgets()
        
    def _create_widgets(self):
        # 顶部服务器配置
        top_frame = ttk.Frame(self.root, padding=10)
        top_frame.pack(fill=tk.X)
        
        ttk.Label(top_frame, text="服务器地址:", style="TLabel").pack(side=tk.LEFT, padx=5)
        ttk.Entry(top_frame, textvariable=self.server_url, width=30).pack(side=tk.LEFT, padx=5)
        ttk.Button(top_frame, text="测试连接", command=self._test_connection).pack(side=tk.LEFT, padx=5)
        
        # 主标签页
        tab_control = ttk.Notebook(self.root)
        
        # 图像检测标签页
        self.image_tab = ttk.Frame(tab_control)
        tab_control.add(self.image_tab, text="图像检测")
        
        # 视频检测标签页
        self.video_tab = ttk.Frame(tab_control)
        tab_control.add(self.video_tab, text="视频检测")
        
        # 摄像头检测标签页
        self.camera_tab = ttk.Frame(tab_control)
        tab_control.add(self.camera_tab, text="摄像头检测")
        
        tab_control.pack(expand=1, fill="both", padx=10, pady=5)
        
        # 初始化各标签页内容
        self._init_image_tab()
        self._init_video_tab()
        self._init_camera_tab()
        
    def _init_image_tab(self):
        # 左侧控制区
        control_frame = ttk.Frame(self.image_tab, padding=10)
        control_frame.pack(side=tk.LEFT, fill=tk.Y)
        
        ttk.Label(control_frame, text="图像检测", style="Header.TLabel").pack(pady=10)
        
        ttk.Button(control_frame, text="选择图像", command=self._select_image).pack(fill=tk.X, pady=5)
        ttk.Button(control_frame, text="开始检测", command=self._detect_image).pack(fill=tk.X, pady=5)
        
        ttk.Label(control_frame, text="检测结果:", style="TLabel").pack(pady=10, anchor=tk.W)
        self.image_results = tk.Text(control_frame, width=30, height=20, wrap=tk.WORD)
        self.image_results.pack(fill=tk.BOTH, expand=True, pady=5)
        
        # 右侧预览区
        preview_frame = ttk.Frame(self.image_tab, padding=10)
        preview_frame.pack(side=tk.RIGHT, fill=tk.BOTH, expand=True)
        
        self.image_preview = ttk.Label(preview_frame, text="请选择图像", anchor=tk.CENTER)
        self.image_preview.pack(fill=tk.BOTH, expand=True)
        
        self.selected_image = None
        
    def _init_video_tab(self):
        # 左侧控制区
        control_frame = ttk.Frame(self.video_tab, padding=10)
        control_frame.pack(side=tk.LEFT, fill=tk.Y)
        
        ttk.Label(control_frame, text="视频检测", style="Header.TLabel").pack(pady=10)
        
        ttk.Button(control_frame, text="选择视频", command=self._select_video).pack(fill=tk.X, pady=5)
        ttk.Button(control_frame, text="开始检测", command=self._detect_video).pack(fill=tk.X, pady=5)
        
        self.video_progress = ttk.Progressbar(control_frame, orient="horizontal", length=100, mode="determinate")
        self.video_progress.pack(fill=tk.X, pady=10)
        
        ttk.Label(control_frame, text="检测信息:", style="TLabel").pack(pady=10, anchor=tk.W)
        self.video_info = tk.Text(control_frame, width=30, height=15, wrap=tk.WORD)
        self.video_info.pack(fill=tk.BOTH, expand=True, pady=5)
        
        # 右侧预览区
        preview_frame = ttk.Frame(self.video_tab, padding=10)
        preview_frame.pack(side=tk.RIGHT, fill=tk.BOTH, expand=True)
        
        self.video_preview = ttk.Label(preview_frame, text="请选择视频", anchor=tk.CENTER)
        self.video_preview.pack(fill=tk.BOTH, expand=True)
        
        self.selected_video = None
        self.video_player = None
        
    def _init_camera_tab(self):
        # 左侧控制区
        control_frame = ttk.Frame(self.camera_tab, padding=10)
        control_frame.pack(side=tk.LEFT, fill=tk.Y)
        
        ttk.Label(control_frame, text="摄像头检测", style="Header.TLabel").pack(pady=10)
        
        ttk.Button(control_frame, text="启动摄像头", command=self._start_camera).pack(fill=tk.X, pady=5)
        ttk.Button(control_frame, text="停止摄像头", command=self._stop_camera).pack(fill=tk.X, pady=5)
        
        ttk.Label(control_frame, text="摄像头状态:", style="TLabel").pack(pady=10, anchor=tk.W)
        self.camera_status = ttk.Label(control_frame, text="未启动", foreground="red")
        self.camera_status.pack(anchor=tk.W, pady=5)
        
        ttk.Label(control_frame, text="检测结果:", style="TLabel").pack(pady=10, anchor=tk.W)
        self.camera_results = tk.Text(control_frame, width=30, height=15, wrap=tk.WORD)
        self.camera_results.pack(fill=tk.BOTH, expand=True, pady=5)
        
        # 右侧预览区
        preview_frame = ttk.Frame(self.camera_tab, padding=10)
        preview_frame.pack(side=tk.RIGHT, fill=tk.BOTH, expand=True)
        
        self.camera_preview = ttk.Label(preview_frame, text="点击启动摄像头", anchor=tk.CENTER)
        self.camera_preview.pack(fill=tk.BOTH, expand=True)
        
        self.camera_frame = None
        
    def _test_connection(self):
        """测试与服务器的连接"""
        try:
            url = f"{self.server_url.get()}/health"
            response = requests.get(url, timeout=5)
            if response.status_code == 200:
                data = response.json()
                if data.get("status") == "running":
                    messagebox.showinfo("连接成功", "已成功连接到服务器！")
                    return True
        except Exception as e:
            messagebox.showerror("连接失败", f"无法连接到服务器: {str(e)}")
        return False
    
    def _select_image(self):
        """选择图像文件"""
        file_path = filedialog.askopenfilename(
            filetypes=[("图像文件", "*.jpg;*.jpeg;*.png;*.bmp")]
        )
        if file_path:
            self.selected_image = file_path
            self._display_image(file_path, self.image_preview)
            self.image_results.delete(1.0, tk.END)
            self.image_results.insert(tk.END, f"已选择图像: {file_path.split('/')[-1]}\n点击开始检测")
    
    def _display_image(self, image_path, target_label):
        """在指定标签中显示图像"""
        try:
            img = Image.open(image_path)
            # 调整图像大小以适应窗口
            img.thumbnail((600, 500))
            photo = ImageTk.PhotoImage(img)
            target_label.config(image=photo)
            target_label.image = photo  # 保持引用
        except Exception as e:
            messagebox.showerror("显示错误", f"无法显示图像: {str(e)}")
    
    def _image_to_base64(self, image_path):
        """将图像转换为base64编码"""
        try:
            with open(image_path, "rb") as image_file:
                return base64.b64encode(image_file.read()).decode("utf-8")
        except Exception as e:
            messagebox.showerror("编码错误", f"图像编码失败: {str(e)}")
            return None
    
    def _detect_image(self):
        """发送图像到服务器进行检测"""
        if not self.selected_image:
            messagebox.showwarning("警告", "请先选择图像")
            return
            
        if not self._test_connection():
            return
            
        # 在新线程中执行检测，避免界面卡顿
        threading.Thread(target=self._perform_image_detection, daemon=True).start()
    
    def _perform_image_detection(self):
        """执行图像检测的实际逻辑"""
        self.root.after(0, lambda: self.image_results.delete(1.0, tk.END))
        self.root.after(0, lambda: self.image_results.insert(tk.END, "正在检测..."))
        
        base64_image = self._image_to_base64(self.selected_image)
        if not base64_image:
            return
            
        try:
            url = f"{self.server_url.get()}/detect"
            response = requests.post(
                url,
                json={"image": base64_image},
                timeout=30
            )
            
            if response.status_code == 200:
                result = response.json()
                if result.get("status") == "success":
                    # 显示结果图像
                    image_data = base64.b64decode(result["result_image"])
                    img = Image.open(io.BytesIO(image_data))
                    img.thumbnail((600, 500))
                    photo = ImageTk.PhotoImage(img)
                    
                    self.root.after(0, lambda: self.image_preview.config(image=photo))
                    self.root.after(0, lambda: setattr(self.image_preview, "image", photo))
                    
                    # 显示检测结果
                    self.root.after(0, lambda: self.image_results.delete(1.0, tk.END))
                    self.root.after(0, lambda: self.image_results.insert(tk.END, f"检测到 {len(result['detections'])} 个目标:\n\n"))
                    
                    for i, detection in enumerate(result["detections"], 1):
                        info = f"{i}. 类别: {detection['class']}\n   置信度: {detection['confidence']:.2f}\n   边界框: {detection['bbox']}\n\n"
                        self.root.after(0, lambda info=info: self.image_results.insert(tk.END, info))
                else:
                    self.root.after(0, lambda: self.image_results.delete(1.0, tk.END))
                    self.root.after(0, lambda: self.image_results.insert(tk.END, f"检测失败: {result.get('message', '未知错误')}"))
            else:
                self.root.after(0, lambda: self.image_results.delete(1.0, tk.END))
                self.root.after(0, lambda: self.image_results.insert(tk.END, f"服务器错误: 状态码 {response.status_code}"))
                
        except Exception as e:
            self.root.after(0, lambda: self.image_results.delete(1.0, tk.END))
            self.root.after(0, lambda: self.image_results.insert(tk.END, f"检测错误: {str(e)}"))
    
    def _select_video(self):
        """选择视频文件"""
        file_path = filedialog.askopenfilename(
            filetypes=[("视频文件", "*.mp4;*.avi;*.mov;*.mkv")]
        )
        if file_path:
            self.selected_video = file_path
            self.video_info.delete(1.0, tk.END)
            self.video_info.insert(tk.END, f"已选择视频: {file_path.split('/')[-1]}\n点击开始检测")
            
            # 显示视频第一帧作为预览
            cap = cv2.VideoCapture(file_path)
            ret, frame = cap.read()
            if ret:
                frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                img = Image.fromarray(frame)
                img.thumbnail((600, 500))
                photo = ImageTk.PhotoImage(img)
                self.video_preview.config(image=photo)
                self.video_preview.image = photo
            cap.release()
    
    def _video_to_base64(self, video_path):
        """将视频转换为base64编码"""
        try:
            with open(video_path, "rb") as video_file:
                return base64.b64encode(video_file.read()).decode("utf-8")
        except Exception as e:
            messagebox.showerror("编码错误", f"视频编码失败: {str(e)}")
            return None
    
    def _detect_video(self):
        """发送视频到服务器进行检测"""
        if not self.selected_video:
            messagebox.showwarning("警告", "请先选择视频")
            return
            
        if not self._test_connection():
            return
            
        # 在新线程中执行检测
        threading.Thread(target=self._perform_video_detection, daemon=True).start()
    
    def _perform_video_detection(self):
        """执行视频检测的实际逻辑"""
        self.root.after(0, lambda: self.video_info.delete(1.0, tk.END))
        self.root.after(0, lambda: self.video_info.insert(tk.END, "正在准备视频..."))
        self.root.after(0, lambda: self.video_progress["value"] == 10)
        
        base64_video = self._video_to_base64(self.selected_video)
        if not base64_video:
            self.root.after(0, lambda: self.video_progress["value"] == 0)
            return
            
        self.root.after(0, lambda: self.video_info.insert(tk.END, "\n正在发送视频到服务器..."))
        self.root.after(0, lambda: self.video_progress["value"] == 30)
        
        try:
            url = f"{self.server_url.get()}/detect/video"
            response = requests.post(
                url,
                json={"video": base64_video},
                timeout=300  # 视频检测超时时间更长
            )
            
            self.root.after(0, lambda: self.video_progress["value"] == 70)
            self.root.after(0, lambda: self.video_info.insert(tk.END, "\n正在处理检测结果..."))
            
            if response.status_code == 200:
                result = response.json()
                if result.get("status") == "success":
                    self.root.after(0, lambda: self.video_progress["value"] == 100)
                    self.root.after(0, lambda: self.video_info.delete(1.0, tk.END))
                    self.root.after(0, lambda: self.video_info.insert(tk.END, f"视频检测完成!\n共处理 {result['frame_count']} 帧\n\n点击视频预览播放结果"))
                    
                    # 显示结果视频
                    video_data = base64.b64decode(result["result_video"])
                    with open("temp_result_video.mp4", "wb") as f:
                        f.write(video_data)
                    
                    # 播放结果视频
                    self._play_video("temp_result_video.mp4")
                else:
                    self.root.after(0, lambda: self.video_progress["value"] == 0)
                    self.root.after(0, lambda: self.video_info.delete(1.0, tk.END))
                    self.root.after(0, lambda: self.video_info.insert(tk.END, f"检测失败: {result.get('message', '未知错误')}"))
            else:
                self.root.after(0, lambda: self.video_progress["value"] == 0)
                self.root.after(0, lambda: self.video_info.delete(1.0, tk.END))
                self.root.after(0, lambda: self.video_info.insert(tk.END, f"服务器错误: 状态码 {response.status_code}"))
                
        except Exception as e:
            self.root.after(0, lambda: self.video_progress["value"] == 0)
            self.root.after(0, lambda: self.video_info.delete(1.0, tk.END))
            self.root.after(0, lambda: self.video_info.insert(tk.END, f"检测错误: {str(e)}"))
    
    def _play_video(self, video_path):
        """播放视频文件"""
        cap = cv2.VideoCapture(video_path)
        
        def update_frame():
            ret, frame = cap.read()
            if ret and self.selected_video:  # 确保视频仍然被选中
                frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                img = Image.fromarray(frame)
                img.thumbnail((600, 500))
                photo = ImageTk.PhotoImage(img)
                self.video_preview.config(image=photo)
                self.video_preview.image = photo
                self.root.after(30, update_frame)  # 约33fps
            else:
                cap.release()
        
        update_frame()
    
    def _start_camera(self):
        """启动摄像头检测"""
        if self.camera_running:
            messagebox.showinfo("提示", "摄像头已在运行中")
            return
            
        if not self._test_connection():
            return
            
        self.camera_running = True
        self.root.after(0, lambda: self.camera_status.config(text="运行中", foreground="green"))
        
        # 启动摄像头检测
        threading.Thread(target=self._camera_detection_loop, daemon=True).start()
    
    def _camera_detection_loop(self):
        """摄像头检测循环"""
        try:
            # 发送启动摄像头请求
            start_url = f"{self.server_url.get()}/detect/camera/start"
            requests.post(start_url, timeout=5)
            
            # 获取视频流
            stream_url = f"{self.server_url.get()}/detect/camera/stream"
            
            # 使用OpenCV读取流
            cap = cv2.VideoCapture(stream_url)
            
            while self.camera_running:
                ret, frame = cap.read()
                if ret:
                    # 显示帧
                    frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                    img = Image.fromarray(frame_rgb)
                    img.thumbnail((600, 500))
                    photo = ImageTk.PhotoImage(img)
                    
                    self.root.after(0, lambda p=photo: self.camera_preview.config(image=p))
                    self.root.after(0, lambda p=photo: setattr(self.camera_preview, "image", p))
                
                time.sleep(0.05)  # 控制帧率
            
            cap.release()
            
        except Exception as e:
            self.root.after(0, lambda: messagebox.showerror("摄像头错误", f"摄像头检测出错: {str(e)}"))
            self._stop_camera()
    
    def _stop_camera(self):
        """停止摄像头检测"""
        if not self.camera_running:
            return
            
        self.camera_running = False
        self.root.after(0, lambda: self.camera_status.config(text="已停止", foreground="red"))
        self.root.after(0, lambda: self.camera_preview.config(text="点击启动摄像头"))
        
        try:
            stop_url = f"{self.server_url.get()}/detect/camera/stop"
            requests.post(stop_url, timeout=5)
        except Exception as e:
            print(f"停止摄像头时出错: {str(e)}")

if __name__ == "__main__":
    root = tk.Tk()
    app = YOLOClient(root)
    root.mainloop()
    