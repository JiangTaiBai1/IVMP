import asyncio
import os
import time
import queue
import dashscope
from dashscope.audio.asr import *
from fastapi.responses import StreamingResponse

# 配置DashScope API密钥
# 从环境变量读取 API Key（需在 .env 文件中配置 DASHSCOPE_API_KEY）
DASHSCOPE_API_KEY = os.getenv("DASHSCOPE_API_KEY", "")
os.environ["DASHSCOPE_API_KEY"] = DASHSCOPE_API_KEY

dashscope.api_key = os.environ.get('DASHSCOPE_API_KEY')

# DashScope WebSocket推理服务地址
dashscope.base_websocket_api_url = 'wss://dashscope.aliyuncs.com/api-ws/v1/inference'

from datetime import datetime


# input_stt = queue.Queue()
# def put_stt(text: str):
#     input_stt.put(text)
#
# class Callback(RecognitionCallback):
#
#
#        def on_error(self, result: RecognitionResult) -> None:
#           print('Recognition task_id: ', result.request_id)
#           print('Recognition error: ', result.message)
#
#
#        def on_event(self, result: RecognitionResult) -> None:
#          sentence = result.get_sentence()
#          if 'text' in sentence:
#             print(sentence['text'])
#             put_stt(sentence['text'])
#
#
#          if RecognitionResult.is_sentence_end(sentence):
#              #结束后，后期改成流式结束标志传给前端
#             put_stt("ok")
#
#
#
#
# callback = Callback()
#
# recognition = Recognition(model='fun-asr-realtime',
#                           format='pcm',
#                           sample_rate=16000,
#                           callback=callback)
#
# def send_stt(bytes: bytes):
#
#     recognition.start()
#     recognition.send_audio_frame(bytes)
#     recognition.stop()
#
#     async def stream():
#         while True:
#             try:
#               token = input_stt.get_nowait()
#               yield token
#               if token == "ok":
#                   break
#             except queue.Empty:
#               continue
#         yield "END"
#     return stream()
#
class StreamSTTSession:
    """每个WebSocket连接对应一个独立的STT（语音转文本）会话"""
    def __init__(self):
        self.input_stt = queue.Queue()  # 识别结果队列
        self.recognition = None          # DashScope识别实例
        self.callback = None             # 识别回调实例

    def create_callback(self):
        """创建识别回调类（内部类），将识别结果放入队列"""
        class Callback(RecognitionCallback):
            def __init__(self,stt_queue):
                self.stt_queue = stt_queue

            def on_error(self,result: RecognitionResult):
                """识别错误回调"""
                print('Recognition task_id: ', result.request_id)
                print('Recognition error: ', result.message)
                self.stt_queue.put(f"ERROR: {result.message}")
                
                # 如果是超时错误，自动发送END结束会话
                if 'timeout' in str(result.message).lower():
                    print("ASR超时，自动结束会话")
                    self.stt_queue.put("END")

            def on_event(self,result:RecognitionResult):
                """识别事件回调：处理识别出的文本片段"""
                sentence = result.get_sentence()
                if "text" in sentence:
                    print(sentence['text'])
                    self.stt_queue.put(sentence['text'])

                # 判断是否为一个完整句子的结束
                if RecognitionResult.is_sentence_end(sentence):
                    self.stt_queue.put("SENTENCE_END")

        return Callback(self.input_stt)

    def start(self):
        """启动识别会话：创建回调并开始接收音频流"""
        self.callback = self.create_callback()
        self.recognition = Recognition(
            model='fun-asr-realtime',    # 实时语音识别模型
            format='pcm',                 # 音频格式
            sample_rate=16000,           # 采样率16kHz
            callback=self.callback
        )
        self.recognition.start()

    def send_audio(self,audio_bytes: bytes):
        """发送音频帧到识别服务"""
        if self.recognition:
            self.recognition.send_audio_frame(audio_bytes)

    def stop(self):
        """停止识别会话，清理资源"""
        if self.recognition:
            try:
                self.recognition.stop()
                self.input_stt.put("END")
            except Exception as e:
                # 忽略已经停止的异常，避免重复调用导致错误
                if "has stopped" not in str(e).lower():
                    print(f"STT停止异常: {e}")
                else:
                    print("STT会话已停止，跳过清理")

    def get_result(self):
        """从队列中非阻塞地获取识别结果"""
        try:
            return self.input_stt.get_nowait()
        except queue.Empty:
            return None

async def stt_stream_generator(session: StreamSTTSession):
    """异步流式生成器：持续从STT会话队列中获取识别结果并yield"""
    while True:
        result = session.get_result()
        if result is None:
            await asyncio.sleep(0.01)
            continue
        if result == "END":
            yield "END"
            break
        yield result
        await asyncio.sleep(0)

