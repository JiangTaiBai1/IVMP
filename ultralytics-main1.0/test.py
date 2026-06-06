import cv2

from ultralytics import YOLO

# 加载预训练模型
model = YOLO('yolo11n.pt')
# 进行摄像头目标检测
results = model(
	source=0,
	stream=True,
)

for result in results:
	plotted = result.plot()
	cv2.imshow("YOLO Inference",plotted)
	if cv2.waitKey(1) & 0xFF ==ord("q"):
		break

cv2.destroyAllWindows()
