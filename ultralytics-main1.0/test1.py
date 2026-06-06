from ultralytics import YOLO
model = YOLO(r"yolo11n.pt")
# 图片目标预测
model.predict(
	source=r"E:\qq\v0d00fg10000d2ufbh7og65voo05s53g.MP4",    # 预测目标
	save=True,    # 保存结果
	show=False,     # 不立即显示结果
)
