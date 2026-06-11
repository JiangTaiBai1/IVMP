import json  # 导入 JSON 模块，用于处理 JSON 格式的数据

import dashscope  # 导入阿里云 DashScope SDK，用于调用语音识别、语音合成等 AI 能力
import uvicorn  # 导入 Uvicorn 服务器，用于运行 FastAPI 应用
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File  # 从 FastAPI 导入所需组件
from pydantic import BaseModel  # 导入 Pydantic 的 BaseModel，用于定义请求体数据结构
from fastapi import Request  # 导入 Request 对象，用于获取 HTTP 请求信息（本代码未直接使用）
from fastapi.middleware.cors import CORSMiddleware  # 导入跨域资源共享中间件
import graph_rag  # 导入自定义模块 graph_rag，其中封装了 RAG（检索增强生成）工作流
from node import data_dispose_stream  # 从自定义包 node 导入数据分析流处理模块
from node import center_dispatch  # 中央调度器（优化后的 LangGraph 工作流）
from node.graph_rag import fast_route_page, tools_by_name  # 关键词快速路由 + 工具索引
from node.ttsOutputTest2 import StreamSTTSession  # 导入自定义的流式语音识别会话类
from langchain.messages import AnyMessage, SystemMessage, ToolMessage, HumanMessage  # 导入 LangChain 消息类型（AnyMessage 未直接使用）
from langchain_openai import ChatOpenAI  # 导入 LangChain 的 OpenAI 兼容聊天模型类
import os  # 导入操作系统接口模块，用于读取环境变量
from dotenv import load_dotenv
load_dotenv()  # 加载 .env 文件中的环境变量

import pandas as pd  # 导入 pandas 库，用于处理 CSV/Excel 表格数据
from fastapi import Form  # 导入 Form，用于处理表单格式的 POST 请求参数
from node import forecast_stream  # 导入自定义的辅助决策流模块（天气预报、市场行情）


# ==================== 创建 FastAPI 应用实例 ====================
app = FastAPI(
    title="智能服务API",               # API 文档标题
    description="这是一个智能服务API，提供语音识别、语音合成、知识检索和快问快答功能。",  # API 描述
    version="1.0.0"                   # API 版本号
)

# ==================== 配置跨域资源共享（CORS） ====================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],        # 允许所有源（生产环境建议限制具体域名）
    allow_credentials=True,     # 允许携带凭证（如 Cookie）
    allow_methods=["*"],        # 允许所有 HTTP 方法（GET, POST, WebSocket 等）
    allow_headers=["*"],        # 允许所有请求头
)

# 全局缓存：按用户ID存储上传的数据文件内容（用于数据分析功能）
data_cache = {}

# ==================== Pydantic 模型定义 ====================
class Item(BaseModel):
    message: str   # 消息内容
    id: int        # 用户 ID

# ==================== 配置 DashScope API 密钥 ====================
# 从环境变量读取 API Key（需在 .env 文件中配置 DASHSCOPE_API_KEY）
DASHSCOPE_API_KEY = os.getenv("DASHSCOPE_API_KEY", "")
os.environ["DASHSCOPE_API_KEY"] = DASHSCOPE_API_KEY

# ==================== 初始化聊天模型（用于快速问答模式） ====================
# 该模型使用 DashScope 提供的 OpenAI 兼容模式接口，模型为 qwen-turbo
model = ChatOpenAI(
    api_key=os.getenv("DASHSCOPE_API_KEY"),          # 从环境变量读取 API Key
    base_url="https://dashscope.aliyuncs.com/compatible-mode/v1",  # DashScope 兼容 OpenAI 的端点
    model="qwen-turbo",       # 使用的通义千问模型版本
    temperature=0,            # 温度设为 0，使输出更确定、重复性高
    max_retries=0,            # 不进行重试
    timeout=(10.0, 30.0),     # 连接超时 10 秒，读取超时 30 秒
    # reasoning_effort="low", # 被注释掉的参数，可能是预留的推理强度
    # max_tokens=50,          # 被注释掉的最大输出 token 数
    disable_streaming=False,  # 启用流式输出
    reasoning=None,           # 不启用推理模式
    stream_usage=False,       # 不在流式响应中包含 token 用量信息
    model_kwargs={
        "stream_options": {"include_usage": False}  # 流式选项中不包含用量统计
    },
)

# ==================== WebSocket 接口：专家问答模式（RAG） ====================
@app.websocket("/llm/rag")
async def rag(websocket: WebSocket):
    """专家问答模式（中央调度器 + 关键词快速路由）

    处理流程：
      1. 关键词快速路由：匹配页面跳转关键词 → 零 LLM 调用，直接返回
      2. 中央调度器：合并路由+意图识别 → 简单聊天(1次LLM) / 知识检索(2次LLM, 工具并行)

    请求格式：
       WebSocket 文本消息，支持两种格式：
        1. JSON 格式：`{"message": "用户问题", "id": 用户ID}`
        2. 纯文本格式：直接发送问题字符串（默认用户ID为1）
    """
    await websocket.accept() #接收websocket连接
    try:
        while True:
            data = await websocket.receive_text() #接收文本消息
            try:
                msg_data = json.loads(data)  # 尝试解析 JSON
                text = msg_data.get("message", data)  # 获取消息内容，若无则取原始 data
                uid = msg_data.get("id", 1)   # 获取用户 ID，默认 1
            except Exception as e:   # 解析失败则视为纯文本
                text = data
                uid = 1

            fast_page = fast_route_page(text)  # P0-1: 关键词快速路由，零 LLM 调用
            if fast_page:
                # 命中关键词 → 直接调用 page_change 工具返回，绕过 LangGraph 工作流
                page_tool = tools_by_name["page_change"]
                result = page_tool.invoke({"page": fast_page})
                await websocket.send_text(result)
                await websocket.send_text("END")
                continue

            # 未命中关键词 → 进入中央调度器（合并路由 + 工具并行）
            async for chunk in center_dispatch.dispatch_stream(text=text, id=uid):
                await websocket.send_text(chunk)
    except WebSocketDisconnect:
        print("连接断开")

# ==================== WebSocket 接口：快速问答模式 ====================
@app.websocket("/llm/quick")
async def quick(websocket: WebSocket):
    """快速问答模式：直接将用户问题发送给 LLM，不经过 RAG 检索流程"""
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            try:
                msg_data = json.loads(data)
                text = msg_data.get("message", data)
                uid = msg_data.get("id", 1)
            except Exception as e:
                text = data
                uid = 1
            # 直接调用 ChatOpenAI 模型（qwen-turbo）流式生成回答
            stream = model.stream([
                SystemMessage(content="你是一个小助手"),  # 系统提示词
                HumanMessage(content=text)               # 用户问题
            ])
            for chunk in stream:
                if chunk.content:                        # 如果有内容块
                    await websocket.send_text(chunk.content)  # 发送内容块
            await websocket.send_text("[DONE]")          # 发送结束标记
    except WebSocketDisconnect:
        print("连接断开")

# ==================== WebSocket 接口：流式语音输出（TTS） ====================
@app.websocket("/tts/input")
async def tts(websocket: WebSocket):
    """流式语音输出接口
    返回值：pcm 24kHz 格式的 base64 编码音频数据
    """
    await websocket.accept()
    uid = 1
    try:
        # 第一条消息可以包含用户 ID（JSON 格式）
        first_msg = await websocket.receive_text()
        try:
            msg_data = json.loads(first_msg)
            uid = msg_data.get("id", 1)
        except (json.JSONDecodeError, ValueError):
            print(f"[tts] JSON解析失败，使用默认uid=1，原始消息: {first_msg[:100]}")
        # 从用户队列中流式获取 base64 音频数据（由 graph_rag.b64_toClient 生成）
        async for chunk in graph_rag.b64_toClient(uid=uid):
            if chunk == "END":   # 遇到结束标记则退出
                break
            await websocket.send_text(chunk)  # 发送 base64 音频块
    except WebSocketDisconnect:
        print("连接断开")
    finally:
        graph_rag.cleanup_user_session(uid)  # 清理该用户的会话资源

# ==================== WebSocket 接口：双向流式语音识别（STT） ====================
@app.websocket("/stt/input")
async def stt(websocket: WebSocket):
    """双向流式语音识别接口
    客户端发送 PCM 音频帧（16kHz），服务端返回识别出的文本流
    """
    await websocket.accept()
    # 每个 WebSocket 连接创建一个独立的 STT 会话实例（StreamSTTSession 封装了 DashScope 的实时语音识别）
    stt_session = StreamSTTSession()
    stt_session.start()  # 启动识别会话（通常建立连接并开始接收音频）
    try:
        while True:
            try:
                data = await websocket.receive_bytes()  # 接收二进制音频数据（PCM 帧）
                print(data)  # 打印接收到的字节数据（调试用）
                stt_session.send_audio(data)           # 将音频送入 STT 会话进行处理
            except Exception as e:
                # 捕获客户端异常断开或网络超时
                error_msg = str(e)
                if 'WinError 121' in error_msg or 'connection' in error_msg.lower():
                    print(f"客户端异常断开: {e}")
                    break
                else:
                    print(f"接收音频数据异常: {e}")
                    break
            # 从 STT 会话获取识别结果（非阻塞，可能返回 None）
            result = stt_session.get_result()
            if result is not None:
                print(f"STT识别结果: {result}")
                if result == "END":          # 会话正常结束标记
                    print("识别会话结束")
                    break
                if result == "SENTENCE_END": # 句子结束（通常不立即返回，可忽略）
                    print("句子结束")
                    continue
                if result.startswith("ERROR:"):  # 错误信息处理
                    if 'timeout' in result.lower():
                        print("ASR超时，主动断开连接")
                        break
                    else:
                        print(f"STT错误: {result}")
                        continue
                await websocket.send_text(result)  # 将识别出的文本发送回客户端
    except WebSocketDisconnect:
        print("连接断开")
    finally:
        try:
            stt_session.stop()   # 停止 STT 会话，释放资源
            print("STT会话已清理")
        except Exception as e:
            if "has stopped" not in str(e).lower():
                print(f"STT清理异常: {e}")
            else:
                print("STT会话已停止，无需重复清理")

# ==================== HTTP 接口：文件上传（用于数据分析） ====================
@app.post("/upload-auto")
async def upload_auto(file: UploadFile = File(...), id: str = Form("1")):
    """文件上传接口：接收 CSV 或 Excel 文件，解析后缓存到内存中供后续数据分析使用"""
    contents = await file.read()                     # 读取整个文件内容
    filename = file.filename.lower()                # 获取文件名并转为小写
    # 根据文件扩展名选择解析方式
    if filename.endswith(".csv"):
        from io import StringIO
        df = pd.read_csv(StringIO(contents.decode('utf-8')))  # 解码为字符串并用 pandas 读取 CSV
    elif filename.endswith(".xlsx"):
        from io import BytesIO
        df = pd.read_excel(BytesIO(contents))                # 直接从字节流读取 Excel
    else:
        return {"error": "不支持的文件类型，请上传csv或excel文件"}
    # 将 DataFrame 转为 CSV 字符串并缓存到全局字典中
    data_cache[id] = {"data": df.to_csv(index=False)}
    return {"message": "文件上传成功", "id": id}

# ==================== WebSocket 接口：数据分析流 ====================
@app.websocket("/data/dis")
async def data_dispatch(websocket: WebSocket):
    """数据分析流接口：用户上传文件后，通过 WebSocket 发送分析请求，获取流式数据分析结果"""
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            try:
                msg_data = json.loads(data)
                user_text = msg_data.get("message", data)
                id = msg_data.get("id", "adm_001")
            except Exception as e:
                user_text = data
                id = "adm_001"
            # 从缓存中取出该用户之前上传的数据
            cached = data_cache.get(id)
            data_csv = cached["data"]                     # 获取缓存的 CSV 字符串
            print(f"分析前拿到得数据：{data_csv}")
            # 调用数据分析流处理模块，异步生成分析结果
            async for chunk in data_dispose_stream.data_dis(data_csv, user_text, id):
                await websocket.send_text(chunk)          # 逐块发送分析结果
    except WebSocketDisconnect:
        print("连接断开")

# ==================== WebSocket 接口：辅助决策（天气 & 行情预测） ====================
@app.websocket("/forecast")
async def forecast(websocket: WebSocket):
    """辅助决策流接口：调用天气 API 和搜索引擎获取市场行情与天气预测数据，辅助经营决策
       参数：用户 id
    """
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            try:
                msg_data = json.loads(data)
                id = msg_data.get("id", "adm_001")
            except Exception as e:
                user_text = data
                id = "adm_001"
            # 调用辅助决策流模块，异步生成预测信息
            async for chunk in forecast_stream.data_dis(id):
                await websocket.send_text(chunk)
    except WebSocketDisconnect:
        print("连接断开")

# ==================== 启动入口 ====================
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=5008)  # 在 0.0.0.0:5008 上启动服务