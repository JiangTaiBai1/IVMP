import json               # 导入 JSON 模块，用于解析和序列化 JSON 数据
import operator           # 导入 operator 模块，LangGraph 中用于消息列表的累加操作
import asyncio            # 导入异步 I/O 库，用于协程和异步生成器
import os                 # 导入操作系统接口，用于读取环境变量
import uuid               # 导入 UUID 生成器，用作 Milvus 数据库主键

import requests           # 导入 HTTP 请求库，用于调用阿里云搜索 API
import time               # 导入时间模块，用于性能计时

from langchain.tools import tool      # 导入 tool 装饰器，将普通函数转为 LangChain 工具
from typing_extensions import TypedDict, Annotated   # 用于定义类型化字典和注解类型
from langchain.messages import AnyMessage, SystemMessage, ToolMessage, HumanMessage   # LangChain 消息类型
from langgraph.graph import StateGraph, START, END    # LangGraph 状态图构建组件
from langchain_openai import ChatOpenAI               # OpenAI 兼容的聊天模型
from langgraph.checkpoint.memory import MemorySaver   # 内存检查点，用于会话状态持久化
import queue                      # 线程安全队列，用于跨协程传递流式数据
from fastapi.responses import StreamingResponse   # FastAPI 流式响应（本文件未直接使用，可能为遗留导入）

from langchain_ollama import OllamaEmbeddings      # 本地 Ollama 嵌入模型（本文件未实际使用，仅导入）
from langchain_milvus import Milvus                # LangChain Milvus 集成（未实际使用，仅导入）
from langchain_text_splitters import RecursiveCharacterTextSplitter   # 文本分割器（未使用）
import base64                     # base64 编解码（未直接使用，TTS 回调中使用了 base64 数据）
import threading                  # 多线程支持，用于 TTS 回调中的同步事件
import dashscope                  # 阿里云 DashScope SDK，用于 TTS 实时语音合成
from dashscope.audio.qwen_tts_realtime import *     # 导入通义千问实时 TTS 相关类和回调
from openai import OpenAI         # 官方 OpenAI 客户端，用于调用 DashScope 的 embedding 接口
from pymilvus import *            # 导入 Milvus 向量数据库的所有接口

# ==================== 配置 API 密钥 ====================
# 从环境变量读取 API Key（需在 .env 文件中配置 DASHSCOPE_API_KEY）
DASHSCOPE_API_KEY = os.getenv("DASHSCOPE_API_KEY", "")
os.environ["DASHSCOPE_API_KEY"] = DASHSCOPE_API_KEY

# ==================== 创建 Embedding 客户端 ====================
# 使用 OpenAI 兼容接口调用 DashScope 的文本向量模型
embedding = OpenAI(
    api_key=os.getenv("DASHSCOPE_API_KEY"),          # 从环境变量获取 API Key
    base_url="https://dashscope.aliyuncs.com/compatible-mode/v1"   # DashScope 的 OpenAI 兼容端点
)

# ==================== 创建大语言模型实例 ====================
model = ChatOpenAI(
    api_key=os.getenv("DASHSCOPE_API_KEY"),
    base_url="https://dashscope.aliyuncs.com/compatible-mode/v1",
    model="qwen-turbo",        # 使用通义千问 turbo 模型
    temperature=0,             # 温度 0，输出确定性高
    max_retries=0,             # 不重试
    timeout=(10.0, 30.0),      # 连接超时 10 秒，读取超时 30 秒
    # reasoning_effort="low",  # 注释掉的参数（可能为预留）
    # max_tokens=50,           # 注释掉的最大输出 token 数
    disable_streaming=False,   # 允许流式输出
    reasoning=None,            # 不启用推理模式
    stream_usage=False,        # 流式响应中不返回 token 用量
)

# ==================== LangGraph 状态定义 ====================
class MessageState(TypedDict):
    """定义整个 RAG 工作流中传递的状态数据结构"""
    messages: Annotated[list[AnyMessage], operator.add]   # 对话消息列表，operator.add 用于累加新消息
    llm_calls: int                                        # LLM 调用次数计数
    user_message_init: str                                # 用户原始问题，在多个节点间保持不变
    tool_results: dict                                    # 工具调用结果汇总字典
    rag_results: dict                                     # RAG 检索到的知识内容字典
    id: int                                               # 用户 ID，用于会话隔离

# ==================== 全局队列管理 ====================
# 全局字典：按用户 ID 存储各自的流式输出队列
user_queues = {}
# 全局字典：按用户 ID 存储各自的 TTS 会话实例
user_tts_sessions = {}

def get_user_queues(uid: int):
    """获取或创建用户的独立队列（LLM 文本 token 队列和 TTS 音频 base64 队列）"""
    if uid not in user_queues:
        user_queues[uid] = {
            "llm_token": queue.Queue(),   # 用于存放 LLM 流式输出的文本块（每个 chunk）
            "b64_token": queue.Queue()    # 用于存放 TTS 生成的 base64 音频块
        }
    return user_queues[uid]

def cleanup_user_session(uid: int):
    """清理用户会话资源：删除队列并关闭 TTS 连接"""
    if uid in user_queues:
        del user_queues[uid]               # 删除该用户的队列字典
    if uid in user_tts_sessions:
        try:
            user_tts_sessions[uid].close() # 关闭 TTS 会话
        except Exception as e:
            print(f"[cleanup] TTS session close error for user {uid}: {e}")
        del user_tts_sessions[uid]         # 删除会话实例

# ==================== RAG 工具定义 ====================

@tool
def page_change(page: str):
    """
    页面跳转工具
    根据用户问题分析出需要跳转的页面，从预定义页面列表中选择一个作为 page 的值。
    Args:
        page: 页面名字（如“订单列表”、“库存管理”等）
    Returns:
        包含跳转意图和结果的 JSON 字符串
    """
    try:
        import json
        import os
        # 读取页面路由映射文件（相对路径，假设与当前文件同级）
        json_path = os.path.join(os.path.dirname(__file__), "file", "page.json")
        with open(json_path, 'r', encoding='utf-8') as f:
            route_data = json.load(f)   # 格式如 {"/order/list": "订单列表", ...}
        target_router = None
        target_name = None
        # 根据页面名称查找对应的路由路径
        for router, name in route_data.items():
            if page == name:
                target_router = router
                target_name = name
                break
        if target_router:
            data = {
                "intent": "page_change",
                "result_to_llm": f"已找到目标页面：{target_name}",
                "tool_results": {
                    "name": target_name,
                    "router": target_router
                }
            }
        else:
            # 理论上不会走到这里，因为 LLM 会从列表中选择
            data = {
                "intent": "page_change",
                "result_to_llm": f"未找到目标页面：{page}",
                "tool_results": {
                    "name": None,
                    "router": None
                }
            }
        return json.dumps(data, ensure_ascii=False)
    except Exception as e:
        print(f"页面跳转工具错误：{e}")
        data = {
            "intent": "page_change",
            "result_to_llm": f"页面跳转失败：{str(e)}",
            "tool_results": {
                "name": None,
                "router": None
            }
        }
        return json.dumps(data, ensure_ascii=False)

@tool
def milvus_search(query: str, metadata: str):
    """知识库检索工具
    从用户的问题中提取关键词句，在 Milvus 向量数据库的 "knowledges" 集合中进行相似度检索。
    Args:
        query: 提取的关键词或句子
        metadata: 元数据（预留参数，本工具未使用）
    Returns:
        包含检索结果的 JSON 字符串
    """
    try:
        print("调了知识库检索工具")
        # 连接到 Milvus 服务器（从环境变量读取地址）
        MILVUS_HOST = os.getenv("MILVUS_HOST", "127.0.0.1")
        MILVUS_PORT = os.getenv("MILVUS_PORT", "19530")
        connections.connect(db_name="manage_data", host=MILVUS_HOST, port=MILVUS_PORT)
        collection = Collection("knowledges")   # 获取知识库集合
        collection.load()                       # 加载集合到内存（加速检索）
        # 将查询文本转换为向量（使用 text-embedding-v4 模型，1024 维）
        vec = embedding.embeddings.create(
            model="text-embedding-v4",
            input=[query],
            dimensions=1024
        ).data[0].embedding
        # 执行余弦相似度检索，返回最相似的 3 条记录
        res = collection.search(
            data=[vec],
            anns_field="embedding",               # 向量字段名
            param={"metric_type": "COSINE", "params": {"ef": 64}},
            limit=3,
            output_fields=['content']             # 返回 content 字段（文本内容）
        )
        result = ''
        for hit in res[0]:
            result += hit.entity.get("content")   # 拼接所有检索到的文本
        data = {
            "intent": "milvus_search",
            "result_to_llm": result
        }
        return json.dumps(data, ensure_ascii=False)
    except Exception as e:
        print(f"[milvus_search] 知识库检索失败: {e}")
        data = {
            "intent": "milvus_search",
            "result_to_llm": "检索失败，请稍后再试"
        }
        return json.dumps(data, ensure_ascii=False)

@tool
def milvus_search_history(query: str, uid: int):
    """上下文历史查询工具
    从用户的问题中提取关键词，在历史对话记录集合 "historys" 中检索相关上下文，并根据 uid 过滤。
    Args:
        query: 提取的关键词或句子
        uid: 用户 ID
    Returns:
        包含检索结果的 JSON 字符串
    """
    try:
        print("调了上下文消息查询")
        MILVUS_HOST = os.getenv("MILVUS_HOST", "127.0.0.1")
        MILVUS_PORT = os.getenv("MILVUS_PORT", "19530")
        connections.connect(db_name="manage_data", host=MILVUS_HOST, port=MILVUS_PORT)
        collection = Collection("historys")
        collection.load()
        vec = embedding.embeddings.create(
            model="text-embedding-v4",
            input=[query],
            dimensions=1024
        ).data[0].embedding
        # 使用 expr 过滤：uid == 指定值
        res = collection.search(
            data=[vec],
            anns_field="embedding",
            param={"metric_type": "COSINE", "params": {"ef": 64}},
            limit=3,
            expr=f"uid == {uid}",                # 只检索该用户的历史记录
            output_fields=['content', 'uid']
        )
        result = ''
        for hit in res[0]:
            result += hit.entity.get("content")
            user_id = hit.entity.get("uid")      # 未使用，仅演示
        data = {
            "intent": "milvus_search",
            "result_to_llm": result
        }
        return json.dumps(data, ensure_ascii=False)
    except Exception as e:
        print(f"[milvus_search_history] 历史查询失败 (uid={uid}): {e}")
        data = {
            "intent": "milvus_search",
            "result_to_llm": "历史查询失败，请稍后再试"
        }
        return json.dumps(data, ensure_ascii=False)

@tool
def web_search(query: str):
    """联网搜索工具
    通过阿里云智能搜索 API 从网络中搜索资源，返回前 4 条结果的摘要。
    Args:
        query: 关键词组
    Returns:
        包含搜索结果的 JSON 字符串
    """
    print("调用了联网搜索")
    # 阿里云智能搜索 API 的请求头（需要有效的 Bearer Token）
    headers = {"Authorization": "Bearer ",   # 注意：这里 Bearer 后为空，实际需填写有效 token
               "Content-Type": "application/json"}
    data = {"query": query,
            "engineType": "LiteAdvanced",    # 轻量高级引擎
            "contents": {
                "mainText": "true",
                "markdownText": "false",
                "summary": "false",
                "rerankScore": "true"
            },
            "advancedParams": {
                "startPublishedDate": "2025-03-01",   # 限定发布时间范围
                "endPublishedDate": "2026-03-01"
            }
    }
    # 发送 POST 请求
    res = requests.post("https://cloud-iqs.aliyuncs.com/search/unified", json=data, headers=headers)
    res_data = res.json()
    print(res_data)   # 打印原始返回（调试用）
    # 取前 4 条搜索结果的 snippet（摘要片段）
    result_text = ""
    count = 0
    for i in range(0, len(res_data.get("pageItems"))):
        if count == 4:
            break
        result_text = result_text + res_data.get("pageItems")[i].get("snippet")
        count += 1
    data = {
        "intent": "web_search",
        "result_to_llm": result_text
    }
    return json.dumps(data, ensure_ascii=False)

# 可用工具列表
tools_rag = [web_search, milvus_search, milvus_search_history, page_change]
# 按名称索引工具，便于后续通过工具名快速获取工具对象
tools_by_name = {tool.name: tool for tool in tools_rag}
# 将工具绑定到模型，使 LLM 能够自主决定调用哪个工具
model_with_tools = model.bind_tools(tools_rag)

def history_to_embeddings(u_text: str, l_text: str, uid: int):
    """将一轮对话（用户问题 + LLM 回答）向量化后存入 Milvus 的 historys 集合，供后续历史检索使用"""
    try:
        history = f"问题：{u_text}\n答案：{l_text}"   # 拼接完整的对话记录
        # 生成文本向量
        vec = embedding.embeddings.create(
            model="text-embedding-v4",
            input=[history],
            dimensions=1024
        ).data[0].embedding
        # 准备插入的数据：[主键(UUID), 向量, 历史文本, 用户ID]
        data = [
            uuid.uuid4(),
            vec,
            history,
            uid,
        ]
        MILVUS_HOST = os.getenv("MILVUS_HOST", "127.0.0.1")
        MILVUS_PORT = os.getenv("MILVUS_PORT", "19530")
        connections.connect(db_name="manage_data", host=MILVUS_HOST, port=MILVUS_PORT)
        collection = Collection("historys")
        collection.load()
        collection.insert(data)   # 插入数据
        collection.flush()        # 强制刷新，确保持久化
    except Exception as e:
        print(e)

# ==================== LangGraph 节点函数 ====================

def llm_call(state: dict):
    """意图识别节点：分析用户问题，判断是页面跳转还是信息查询，并选择合适的工具"""
    print(f"rag原始拿到的message: {state['messages']}")
    print(f'rag拿到的message：{state["messages"][0].content}')
    user_id = state["id"]   # 获取用户 ID（本节点未直接使用，但可用于日志）

    # 系统提示词，指导 LLM 如何判断意图和选择工具
    prompt = f"""
    你是智能查询助手"果果"，分析用户问题并选择工具。

    用户问题：{state["messages"][0].content}

    ## ⚡ 优先判断：页面跳转意图

    如果用户表达要**查看/打开/进入/跳转到**某个功能页面，立即调用 page_change。

    **可用页面**：登录、首页、规划预测、任务分配、规划查看、任务管理、分果打包任务分配、订单列表、订单详情、收货管理、物流管理、库存管理、权限与审计、人员管理、合作方管理、收支记录、工资管理、薪资规则、合作方结算、盈亏分析、地块资源调度、日报上报、员工管理、资源管理、异常管理、分果厂管理

    **示例**：
    - "我要看订单列表" → page_change("订单列表")
    - "打开库存管理" → page_change("库存管理")
    ---

    ## 🔍 非页面跳转：信息查询流程

    ### 1. 问题重写
    去除冗余，保留核心意图，模糊问题适当泛化。

    ### 2. 工具选择

    **可用工具**：
    - milvus_search_history：查询对话历史（跟进问题、指代消解）
    - milvus_search：内部知识库检索（水果厂管理、生产流程等专业问题）
    - web_search：联网搜索（实时新闻、市场动态）

    **调用策略**：
    1. **必须**先调 milvus_search_history（传入重写后的问题）
    2. 根据需要选择：
       - 内部知识 → milvus_search
       - 外部信息 → web_search
       - 两者都需要 → 同时调用

    ---

    ## 🎯 对比示例

    | 用户输入 | 意图 | 工具 |
    |---------|------|------|
    | "我要看订单列表" | 页面跳转 | page_change("订单列表") |
    | "订单处理流程是什么" | 信息查询 | milvus_search_history + milvus_search |
    | "打开工资管理" | 页面跳转 | page_change("工资管理") |
    | "工资怎么计算" | 信息查询 | milvus_search_history + milvus_search |

    **核心原则**：页面跳转优先判断，与信息查询互斥。
    """
    # 调用绑定了工具的模型，让 LLM 决定是否调用工具及调用哪些工具
    response = model_with_tools.invoke([SystemMessage(content=prompt)])
    # 返回状态更新：添加新的消息（LLM 的输出），并增加调用计数，保留其他字段
    return {
        "messages": [response],
        "llm_calls": state.get("llm_calls", 0) + 1,
        "user_message_init": state.get("user_message_init"),
        "tool_results": state.get("tool_results", {}),
        "id": state.get("id"),
        "rag_results": {}
    }

class MyCallback(QwenTtsRealtimeCallback):
    """TTS 实时回调类：处理通义千问 TTS 服务的实时音频流回调事件"""
    def __init__(self, uid: int):
        self.uid = uid
        self.complete_event = threading.Event()   # 用于等待 TTS 会话完全结束的同步事件
        self.file = open(f'result_{uid}_24k.pcm', 'wb')   # 将接收到的音频保存为 PCM 文件（调试用）
    def on_open(self) -> None:
        """WebSocket 连接建立时回调"""
        print(f'[User {self.uid}] connection opened')
    def on_close(self, close_status_code, close_msg) -> None:
        """WebSocket 连接关闭时回调，关闭音频文件"""
        self.file.close()
        print(f'[User {self.uid}] connection closed')
    def on_event(self, response: str) -> None:
        """接收 TTS 服务事件响应（response 是 dict 格式的字符串？实际参数应为 dict，名称 response 可能是误导）"""
        try:
            type = response['type']   # 获取事件类型
            if 'session.created' == type:
                print(f'[User {self.uid}] session created')
            if 'response.audio.delta' == type:
                # 收到音频增量数据（base64 编码的 PCM 块）
                recv_audio_b64 = response['delta']
                user_q = get_user_queues(self.uid)
                user_q["b64_token"].put(recv_audio_b64)   # 放入用户队列，等待 websocket 发送给前端
            if 'response.done' == type:
                # TTS 响应结束，发送 "ok" 标志
                print(f"[User {self.uid}] 响应完成了")
                user_q = get_user_queues(self.uid)
                user_q["b64_token"].put("ok")
            if 'session.finished' == type:
                # TTS 会话结束，设置完成事件
                print(f'[User {self.uid}] session finished')
                self.complete_event.set()
        except Exception as e:
            print(f'[User {self.uid}] Error: {e}')
            return
    def wait_for_finished(self):
        """阻塞等待 TTS 会话完成"""
        self.complete_event.wait()

def llm_call2(state: dict):
    """答疑生成节点：基于工具检索结果和知识库内容，调用 LLM 流式生成最终回答，同时驱动 TTS 语音合成"""
    print(f"rag检索 出的{state.get('rag_results', {})}")
    tool_results = state.get("tool_results", {})
    rag_results = state.get("rag_results", {})
    user_message_init = state.get("user_message_init")
    user_id = state.get("id")
    print(f"答疑节点拿到的用户问题：{user_message_init}")

    # 汇总工具返回的结果文本（此处代码有误：tool_results 是 dict，但实际应该从 rag_results 中获取？）
    # 根据原始意图，tool_results 未被正确使用。实际在 tool_node 中已将结果合并到了 rag_results，
    # 这里再次拼接可能导致冗余，但逻辑上不会出错。
    result_text = "查询到的信息："
    if isinstance(tool_results, dict):
        for name, address in tool_results.items():
            result_text += f'{name}:{address}'
    # 系统提示词：要求 LLM 优先使用工具结果和检索知识，不能拒绝回答，必须返回 Markdown 格式
    sys_content = f"""
        工具结果：{result_text}
        检索知识：{rag_results}
        信息使用
          必须优先使用 工具结果 和 检索知识。
          充分运用 工具结果和检索知识回答问题
          严禁说"没有检索到"、"无法回答"等，严禁编造。
        身份: 你的名字叫"果果"，负责为用户解决水果厂的管理、营销、分工、工人安排等问题。  
        回答要求
          语气温柔，可加一点幽默。
          必须返回Markdown格式。
    """
    user_content = f"""
用户问题：{user_message_init}
"""
    print(result_text)   # 打印汇总信息（调试用）
    start = time.time()
    # 调用模型流式生成回答
    stream = model.stream([
        SystemMessage(content=sys_content),
        HumanMessage(content=user_content)
    ])
    end = time.time()
    print(f'耗时：{end - start}')
    result_llm = ""
    # 初始化 TTS 实时语音合成
    dashscope.api_key = os.environ['DASHSCOPE_API_KEY']
    callback = MyCallback(uid=user_id)
    qwen_tts_realtime = QwenTtsRealtime(
        model='qwen3-tts-flash-realtime',
        callback=callback,
        url='wss://dashscope.aliyuncs.com/api-ws/v1/realtime',
    )
    qwen_tts_realtime.connect()   # 建立 WebSocket 连接
    # 配置 TTS 会话：音色 Sunny，输出 PCM 24kHz 16bit 单声道，语速 1.5，模式 server_commit
    qwen_tts_realtime.update_session(
        voice='Sunny',
        response_format=AudioFormat.PCM_24000HZ_MONO_16BIT,
        instructions='语速较快，带有明显的上扬语调',
        speech_rate=1.5,
        mode='server_commit'
    )
    user_q = get_user_queues(user_id)
    # 遍历 LLM 输出的每个文本块
    for chunk in stream:
        if chunk.content:
            user_q["llm_token"].put(chunk.content)   # 将文本 token 放入队列，供前端通过 WebSocket 获取
            result_llm += chunk.content
            qwen_tts_realtime.append_text(chunk.content)   # 将文本追加到 TTS 合成器（实时合成）
    # LLM 输出结束，发送结束标志 "ok" 到文本队列
    user_q["llm_token"].put("ok")
    print("传完")
    print(f"内容：{result_llm}")
    # 通知 TTS 没有更多文本，合成剩余音频
    qwen_tts_realtime.finish()
    callback.wait_for_finished()   # 等待 TTS 会话完全结束
    # 将本轮对话存入历史向量库，供后续历史检索使用
    history_to_embeddings(user_message_init, result_llm, user_id)
    # 返回状态更新（messages 字段改为字符串列表，但 LangGraph 期望消息对象，此处可能不规范但能运行）
    return {
        "messages": [result_llm],
        "llm_calls": state.get("llm_calls", 0) + 1,
        "user_message_init": state.get("user_message_init", ""),
        "tool_results": state.get("tool_results", {}),
        "id": state.get("id", {}),
        "rag_results": rag_results
    }

def tool_node(state: dict):
    """工具执行节点：解析 LLM 的工具调用请求，执行对应工具，并将结果汇总后存入状态"""
    result = []                # 存储 ToolMessage 对象
    tool_result = []           # 存储工具返回的原始字符串（JSON）
    # 遍历最后一条消息中的所有工具调用
    for tool_call in state["messages"][-1].tool_calls:
        tool = tools_by_name[tool_call["name"]]        # 获取工具对象
        observation = tool.invoke(tool_call["args"])   # 调用工具，得到 JSON 字符串
        tool_result.append(observation)
        result.append(ToolMessage(content=observation, tool_call_id=tool_call["id"]))  # 构建 ToolMessage
    # 将所有工具返回的 result_to_llm 字段拼接成一个字符串
    result_count = ""
    for res in tool_result:
        dict_data = json.loads(res)
        result_count += dict_data["result_to_llm"]
    # 将拼接后的结果存入 state["rag_results"]（供最终生成答案使用）
    state["rag_results"] = result_count
    print("工具执行结果已经收完了")
    # 返回状态更新：添加新的消息（ToolMessage 列表），保留其他字段
    return {
        "messages": state["messages"] + result,
        "user_message_init": state["user_message_init"],
        "tool_results": {},       # 原本意图存放结构化结果，这里置空（已合并到 rag_results）
        "llm_calls": state.get("llm_calls", 0),
        "id": state.get("id"),
        "rag_results": state["rag_results"]
    }

def should_continue(state: MessageState):
    """条件路由函数：判断 LLM 的最后一条消息是否包含工具调用，决定下一步流向"""
    messages = state["messages"]
    last_message = messages[-1]
    if last_message.tool_calls:
        return "need_rag"        # 需要执行工具
    return "no_need_rag"         # 不需要工具，直接生成最终回答

# ==================== LangGraph 工作流构建 ====================
rag_builder = StateGraph(MessageState)   # 创建状态图，使用 MessageState 定义状态
# 添加三个节点
rag_builder.add_node("llm_call", llm_call)      # 意图识别与工具选择
rag_builder.add_node("tool_node", tool_node)    # 工具执行
rag_builder.add_node("llm_call2", llm_call2)    # 最终回答生成
# 工作流边：从 START 进入 llm_call
rag_builder.add_edge(START, "llm_call")
# 条件分支：根据 llm_call 的结果决定下一步
rag_builder.add_conditional_edges(
    "llm_call",
    should_continue,
    {
        "need_rag": "tool_node",    # 如果有工具调用 -> 执行工具节点
        "no_need_rag": "llm_call2"  # 如果没有工具调用 -> 直接生成回答
    }
)
rag_builder.add_edge("tool_node", "llm_call2")   # 工具执行完后必须进入生成回答节点
rag_builder.add_edge("llm_call2", END)           # 生成回答后结束
# 使用内存检查点保存会话状态（基于 thread_id）
memory = MemorySaver()
rag = rag_builder.compile(checkpointer=memory)   # 编译为可运行图

def agents_rag_build(text: str, id: int):
    """
    RAG 工作流入口函数：接收用户输入，执行完整的 RAG 流程，并以异步生成器方式流式返回结果。
    该函数被 FastAPI 的 WebSocket 端点调用。
    """
    config = {"configurable": {"thread_id": str(id)}}   # LangGraph 的线程配置，用于会话隔离
    # 清理该用户的队列，避免残留的上次对话数据污染本次流式输出
    user_q = get_user_queues(id)
    while not user_q["llm_token"].empty():
        try:
            user_q["llm_token"].get_nowait()
        except queue.Empty:
            break
    while not user_q["b64_token"].empty():
        try:
            user_q["b64_token"].get_nowait()
        except queue.Empty:
            break
    async def stream_input():
        user_q = get_user_queues(id)
        # 以流式模式运行图，stream_mode="messages" 使得每次产生新消息（或消息块）就 yield
        stream = rag.stream(
            {"messages": [HumanMessage(content=text)], "llm_calls": 0, "user_message_init": text, "id": id},
            config,
            stream_mode="messages"
        )
        # 第一遍遍历：消费 LLM 生成的文本 token，遇到 "ok" 标志或 ToolMessage 时跳出
        for msg_chunk, metadata in stream:
            try:
                token = user_q["llm_token"].get_nowait()
                if token == "ok":
                    print("opok")
                    # 如果当前消息是 ToolMessage，则 yield 其内容（用于前端接收工具结果）
                    if isinstance(msg_chunk, ToolMessage):
                        yield msg_chunk.content
                        await asyncio.sleep(0)
                    break
                yield token          # 输出文本 token
                await asyncio.sleep(0)
            except queue.Empty:
                # 队列为空时，检查当前 chunk 是否为 ToolMessage（可能是页面跳转等需要立即返回的）
                if isinstance(msg_chunk, ToolMessage):
                    print(f'msg_chunk:{msg_chunk}')
                    print(f'msg_chunk:{msg_chunk.content}')
                    dict_data = json.loads(msg_chunk.content)
                    if dict_data.get("intent") == "page_change":
                        yield msg_chunk.content   # 直接返回页面跳转结果
                    await asyncio.sleep(0)
                continue
        # 第二遍遍历：处理剩余的 ToolMessage（例如工具执行完成的确认信息）
        for msg_chunk, metadata in stream:
            if isinstance(msg_chunk, ToolMessage):
                yield msg_chunk.content
                await asyncio.sleep(0)
        # 流结束标志，通知前端本次请求结束
        yield "END"
        await asyncio.sleep(0)
        # 清理用户会话资源
        cleanup_user_session(id)
    return stream_input()

def b64_toClient(uid: int):
    """
    TTS 音频流生成器：从用户队列中取出 base64 编码的音频数据，流式返回给客户端。
    该函数被 FastAPI 的 WebSocket 端点 "/tts/input" 调用。
    """
    async def base64_stream():
        user_q = get_user_queues(uid)
        while True:
            try:
                b_token = user_q["b64_token"].get_nowait()
                if b_token == "ok":      # TTS 合成完成标志
                    break
                yield b_token            # 输出音频 base64 块
                await asyncio.sleep(0)
            except queue.Empty:
                continue
        yield "END"                      # 音频流结束标志
        await asyncio.sleep(0)
    return base64_stream()