import json
import operator
import asyncio
import os
import uuid

import time
from concurrent.futures import ThreadPoolExecutor, as_completed

import httpx

from langchain.tools import tool
from typing_extensions import TypedDict, Annotated
from langchain.messages import AnyMessage, SystemMessage, ToolMessage, HumanMessage
from langgraph.graph import StateGraph, START, END
from langchain_openai import ChatOpenAI
from langgraph.checkpoint.memory import MemorySaver
import queue
from fastapi.responses import StreamingResponse

from langchain_ollama import OllamaEmbeddings
from langchain_milvus import Milvus
from langchain_text_splitters import RecursiveCharacterTextSplitter
import base64
import threading
import dashscope
from dashscope.audio.qwen_tts_realtime import *
from openai import OpenAI
from pymilvus import connections, Collection

# 配置DashScope API密钥
# 从环境变量读取 API Key（需在 .env 文件中配置 DASHSCOPE_API_KEY）
DASHSCOPE_API_KEY = os.getenv("DASHSCOPE_API_KEY", "")
os.environ["DASHSCOPE_API_KEY"] = DASHSCOPE_API_KEY

# 用于生成文本向量的OpenAI兼容客户端（调用DashScope embedding接口）
embedding = OpenAI(
            api_key=os.getenv("DASHSCOPE_API_KEY"),
            base_url="https://dashscope.aliyuncs.com/compatible-mode/v1"
        )

# 大语言模型实例，用于意图识别和最终回答生成
model = ChatOpenAI(
    api_key=os.getenv("DASHSCOPE_API_KEY"),
    base_url="https://dashscope.aliyuncs.com/compatible-mode/v1",
    model="qwen-turbo",

    temperature=0,
    max_retries=0,
    timeout=(10.0, 30.0),
    # reasoning_effort="low",
    # max_tokens=50,
    disable_streaming=False,
    reasoning=None,
    stream_usage=False,

)


# ==================== Milvus 连接池（全局复用，避免重复连接） ====================
# 优化目的：原代码每次工具调用都执行 connections.connect()，每轮对话可能重复连接2-3次。
# 改为模块加载时一次性建立连接，全局复用，每次可节省 ~200ms 的连接开销。

_milvus_connected = False                # 连接是否已初始化的标记
_knowledge_collection = None             # 知识库 Collection 对象缓存
_history_collection = None               # 历史对话 Collection 对象缓存


def _ensure_milvus():
    """确保 Milvus 连接已建立并缓存 Collection 对象。
    首次调用时建立连接并加载集合，后续调用直接返回缓存对象。
    Returns:
        tuple: (_knowledge_collection, _history_collection)
    """
    global _milvus_connected, _knowledge_collection, _history_collection
    if not _milvus_connected:
        # 建立 Milvus 数据库连接（从环境变量读取地址）
        MILVUS_HOST = os.getenv("MILVUS_HOST", "127.0.0.1")
        MILVUS_PORT = os.getenv("MILVUS_PORT", "19530")
        connections.connect(db_name="manage_data", host=MILVUS_HOST, port=MILVUS_PORT)
        # 缓存知识库集合对象
        _knowledge_collection = Collection("knowledges")
        _knowledge_collection.load()
        # 缓存历史对话集合对象
        _history_collection = Collection("historys")
        _history_collection.load()
        _milvus_connected = True
    return _knowledge_collection, _history_collection


# ==================== 关键词快速路由（零 LLM 调用） ====================
# 优化目的：对于"打开订单列表"这类页面跳转意图，绕过 LLM 调用直接用关键词匹配，
# 将延迟从 ~2s（1次LLM调用）降低到 ~50ms。

PAGE_KEYWORDS = {
    # 页面名称 → 匹配关键词列表，按最长匹配优先排列
    "订单列表": ["订单列表", "所有订单", "订单管理"],
    "订单详情": ["订单详情", "订单明细"],
    "库存管理": ["库存", "仓库", "存货"],
    "工资管理": ["工资", "薪资", "薪酬"],
    "人员管理": ["人员", "员工", "职员"],
    "物流管理": ["物流", "快递", "运输"],
    "登录": ["登录", "登陆", "登入"],
    "首页": ["首页", "主页", "仪表盘", "工作台"],
    "规划预测": ["规划预测", "规划", "预测"],
    "规划查看": ["规划查看"],
    "任务分配": ["任务分配"],
    "任务管理": ["任务管理", "任务列表", "待办"],
    "收支记录": ["收支", "账单", "财务记录"],
    "盈亏分析": ["盈亏", "利润", "收益"],
    "权限与审计": ["权限", "审计"],
    "合作方管理": ["合作方", "合作", "伙伴"],
    "收货管理": ["收货", "入库"],
    "日报上报": ["日报", "上报", "日报上报"],
    "资源管理": ["资源管理"],
    "异常管理": ["异常", "故障"],
    "分果厂管理": ["分果厂", "分果"],
    "地块资源调度": ["地块", "调度"],
    "薪资规则": ["薪资规则"],
    "合作方结算": ["合作方结算"],
    "员工管理": ["员工管理"],
    "分果打包任务分配": ["分果打包", "打包任务"],
}


def fast_route_page(user_text: str):
    """关键词快速路由：遍历页面关键词映射，命中则返回页面名称。
    此函数在 main.py 的 /llm/rag 入口处优先调用，
    命中后直接调用 page_change 工具返回，完全跳过 LangGraph 工作流。

    Args:
        user_text: 用户输入的原始文本

    Returns:
        str | None: 命中的页面名称，未命中返回 None
    """
    for page, keywords in PAGE_KEYWORDS.items():
        for kw in keywords:
            if kw in user_text:
                return page
    return None


# LangGraph 状态定义：在整个RAG流程中传递和累积数据
class MessageState(TypedDict):
    messages: Annotated[list[AnyMessage], operator.add]  # 对话消息列表，使用operator.add进行累加
    llm_calls: int                                        # LLM调用次数计数
    user_message_init: str                                # 用户原始问题，在多节点间保持不变
    tool_results: dict                                    # 工具调用结果汇总
    rag_results: dict                                     # RAG检索到的知识内容
    id: int                                               # 用户ID，用于会话隔离

# 全局字典：按用户ID存储各自的流式输出队列
user_queues = {}
# 全局字典：按用户ID存储各自的TTS会话实例
user_tts_sessions = {}


def get_user_queues(uid: int):
    """获取或创建用户的独立队列"""
    if uid not in user_queues:
        user_queues[uid] = {
            "llm_token": queue.Queue(),  # LLM流式token队列
            "b64_token": queue.Queue()   # TTS音频base64队列
        }
    return user_queues[uid]


def cleanup_user_session(uid: int):
    """清理用户会话资源：清空队列并关闭TTS连接"""
    if uid in user_queues:
        del user_queues[uid]
    if uid in user_tts_sessions:
        try:
            user_tts_sessions[uid].close()
        except Exception as e:
            print(f"[cleanup] TTS session close error for user {uid}: {e}")
        del user_tts_sessions[uid]


# ==================== RAG 工具定义 ====================

@tool
def page_change(page: str):
    """
       页面跳转工具
          根据用户的问题，分析出用户需要跳转的页面：
              登录、首页、规划预测、任务分配、规划查看、任务管理、任务分配、分果打包任务分配、订单列表、订单详情、收货管理、
              物流管理、库存管理、权限与审计、人员管理、合作方管理、收支记录、工资管理、薪资规则、合作方结算、盈亏分析、
              地块资源调度、日报上报、员工管理、资源管理、异常管理、分果厂管理。
          从中选择一个作为 page 的值
       Args:
           page: 页面名字
    """
    try:
        import json
        import os

        # 读取页面路由映射文件
        json_path = os.path.join(os.path.dirname(__file__), "file", "page.json")

        with open(json_path, 'r', encoding='utf-8') as f:
            route_data = json.load(f)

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
            data = {
                "intent": "page_change",
                "result_to_llm": f"未找到页面：{page}",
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
    从用户的问题提取关键词句，在Milvus向量数据库中进行相似度检索。
        query: 提取的关键词或句子
        Args:
            query: 关键词组
            metadata: 元数据（预留参数）
    """
    try:
        print("调了知识库检索工具")

        knowledge_collection, _ = _ensure_milvus()
        knowledge_collection.load()

        vec = embedding.embeddings.create(
            model="text-embedding-v4",
            input=[query],
            dimensions=1024
        ).data[0].embedding

        res = knowledge_collection.search(
            data=[vec],
            anns_field="embedding",
            param={"metric_type": "COSINE", "params": {"ef": 64}},
            limit=3,
            output_fields=['content']
        )
        result = ''
        for hit in res[0]:
            result += hit.entity.get("content")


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
    """ 上下文历史查询工具
        从用户的问题提取关键词，在历史对话记录中检索相关上下文。
        query: 提取的关键词或句子
        uid: 用户ID
        Args:
            query: 关键词组
            uid: 用户ID
    """

    try:
        print("调了上下文消息查询")
        _, history_collection = _ensure_milvus()
        history_collection.load()

        vec = embedding.embeddings.create(
            model="text-embedding-v4",
            input=[query],
            dimensions=1024
        ).data[0].embedding

        # 余弦相似度检索，按uid过滤，返回最相似的3条历史记录
        res = history_collection.search(
            data=[vec],
            anns_field="embedding",
            param={"metric_type": "COSINE", "params": {"ef": 64}},
            limit=3,
            expr=f"uid == {uid}",  # 根据uid过滤
            output_fields=['content', 'uid']
        )
        result = ''
        for hit in res[0]:
            result += hit.entity.get("content")
            user_id = hit.entity.get("uid")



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
    """联网搜索工具：从用户的问题中提取关键句子，通过阿里云搜索API从网络中搜索资源。
        query: 提取的关键句子

        Args:
            query: 关键词组
    """

    print("调用了联网搜索")

    # 阿里云智能搜索API配置
    headers = {"Authorization": "Bearer ",
               "Content-Type": "application/json"}

    data = {"query": query,
            "engineType": "LiteAdvanced",
            "contents": {
                "mainText": "true",
                "markdownText": "false",
                "summary": "false",
                "rerankScore": "true"
            },
            "advancedParams": {
                "startPublishedDate": "2025-03-01",
                "endPublishedDate": "2026-03-01"
            }
            }

    with httpx.Client(timeout=httpx.Timeout(10.0)) as client:
        res = client.post("https://cloud-iqs.aliyuncs.com/search/unified", json=data, headers=headers)
        res_data = res.json()

    print(res_data)

    # 取前4条搜索结果摘要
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
# 按名称索引工具，方便后续快速查找
tools_by_name = {tool.name: tool for tool in tools_rag}
# 将工具绑定到模型，使LLM能够自主决定调用哪个工具
model_with_tools = model.bind_tools(tools_rag)


def history_to_embeddings(u_text: str, l_text: str, uid: int):
    """将对话历史（用户问题+LLM回答）向量化后存入Milvus，供后续历史检索使用"""
    try:

        # 拼接完整的历史记录
        history = f"问题：{u_text}\n答案：{l_text}"
        # 生成文本向量
        vec = embedding.embeddings.create(
            model="text-embedding-v4",
            input=[history],
            dimensions=1024
        ).data[0].embedding

        data = [
            str(uuid.uuid4()), #使用UUID作为主键
            vec,
            history,
            uid,

        ]

        _, history_collection = _ensure_milvus()
        history_collection.load()

        history_collection.insert(data)
        history_collection.flush()
    except Exception as e:
        print(f"[history_to_embeddings] 对话历史存储失败 (uid={uid}): {e}")



# ==================== LangGraph 节点函数 ====================

def llm_call(state: dict):
    """意图识别节点：分析用户问题，判断是页面跳转还是信息查询，并选择合适的工具"""
    print(f"rag原始拿到的message: {state['messages']}")
    print(f'rag拿到的message：{state["messages"][0].content}')
    user_id = state["id"]

    # 系统提示词：指导LLM进行意图识别和工具选择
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

    return {
        "messages": [
            model_with_tools.invoke(
                [
                    SystemMessage(
                        content=prompt
                    )
                ]
            )
        ],
        "llm_calls": state.get("llm_calls", 0) + 1,
        "user_message_init": state.get("user_message_init"),
        "tool_results": state.get("tool_results", {}),
        "id": state.get("id"),
        "rag_results": {}

    }


class MyCallback(QwenTtsRealtimeCallback):
    """TTS实时回调类：处理Qwen TTS服务的实时音频流回调事件"""
    def __init__(self, uid: int):
        self.uid = uid
        self.complete_event = threading.Event()  # 用于等待TTS完成的同步事件
        self.file = open(f'result_{uid}_24k.pcm', 'wb')  # 保存PCM音频文件

    def on_open(self) -> None:
        """WebSocket连接建立时的回调"""
        print(f'[User {self.uid}] connection opened')

    def on_close(self, close_status_code, close_msg) -> None:
        """WebSocket连接关闭时的回调，关闭音频文件"""
        self.file.close()
        print(f'[User {self.uid}] connection closed')

    def on_event(self, response: str) -> None:
        """接收TTS服务事件响应"""
        try:
            type = response['type']
            if 'session.created' == type:
                print(f'[User {self.uid}] session created')
            if 'response.audio.delta' == type:
                # 收到音频增量数据，放入用户队列供前端消费
                recv_audio_b64 = response['delta']
                user_q = get_user_queues(self.uid)
                user_q["b64_token"].put(recv_audio_b64)

            if 'response.done' == type:
                # TTS响应完成，发送结束标志
                print(f"[User {self.uid}] 响应完成了")
                user_q = get_user_queues(self.uid)
                user_q["b64_token"].put("ok")
            if 'session.finished' == type:
                # TTS会话结束，设置完成事件
                print(f'[User {self.uid}] session finished')
                self.complete_event.set()
        except Exception as e:
            print(f'[User {self.uid}] Error: {e}')
            return

    def wait_for_finished(self):
        """阻塞等待TTS会话完全结束"""
        self.complete_event.wait()


def llm_call2(state: dict):
    """答疑生成节点：基于工具检索结果和知识库内容，调用LLM流式生成最终回答，同时驱动TTS语音合成"""
    print(f"rag检索 出的{state.get('rag_results', {})}")
    tool_results = state.get("tool_results", {})
    rag_results = state.get("rag_results", {})
    user_message_init = state.get("user_message_init")
    user_id = state.get("id")
    print(f"答疑节点拿到的用户问题：{user_message_init}")

    # 汇总工具返回的结果文本
    result_text = "查询到的信息："

    if isinstance(tool_results, dict):
        for name, address in tool_results.items():
            result_text += f'{name}:{address}'

    # 系统提示词：指导LLM如何组织最终回答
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

    print(result_text)

    start = time.time()
    # 调用LLM流式生成回答
    stream = model.stream([
        SystemMessage(
            content=sys_content
        ),
        HumanMessage(content=user_content)
    ])
    end = time.time()
    print(f'耗时：{end - start}')
    result_llm = ""

    # 初始化TTS实时语音合成
    dashscope.api_key = os.environ['DASHSCOPE_API_KEY']
    callback = MyCallback(uid=user_id)

    qwen_tts_realtime = QwenTtsRealtime(
        model='qwen3-tts-flash-realtime',
        callback=callback,
        url='wss://dashscope.aliyuncs.com/api-ws/v1/realtime',
    )

    # 建立TTS连接并设置语音参数
    qwen_tts_realtime.connect()
    qwen_tts_realtime.update_session(
        voice='Sunny',
        response_format=AudioFormat.PCM_24000HZ_MONO_16BIT,
        instructions='语速较快，带有明显的上扬语调',
        speech_rate=1.5,
        mode='server_commit'
    )

    user_q = get_user_queues(user_id)

    # 流式输出：逐token放入LLM队列供前端展示，同时送入TTS进行语音合成
    for chunk in stream:
        if chunk.content:
            user_q["llm_token"].put(chunk.content)
            result_llm += chunk.content
            qwen_tts_realtime.append_text(chunk.content)

    # LLM输出完毕，发送结束标志
    user_q["llm_token"].put("ok")

    print("传完")
    print(f"内容：{result_llm}")

    # 完成TTS合成并等待结束
    qwen_tts_realtime.finish()
    callback.wait_for_finished()

    # 将本轮对话存入历史向量库
    history_to_embeddings(user_message_init, result_llm, user_id)

    return {
        "messages": [result_llm],
        "llm_calls": state.get("llm_calls", 0) + 1,
        "user_message_init": state.get("user_message_init", ""),
        "tool_results": state.get("tool_results", {}),
        "id": state.get("id", {}),
        "rag_results": rag_results
    }


def tool_node(state: dict):
    """工具执行节点：并行执行LLM请求的所有工具调用，汇总结果后存入状态"""
    tool_calls = state["messages"][-1].tool_calls
    results = []
    tool_results = []

    if len(tool_calls) <= 1:
        for tool_call in tool_calls:
            tool = tools_by_name[tool_call["name"]]
            observation = tool.invoke(tool_call["args"])
            tool_results.append(observation)
            results.append(ToolMessage(content=observation, tool_call_id=tool_call["id"]))
    else:
        with ThreadPoolExecutor(max_workers=len(tool_calls)) as executor:
            future_to_tc = {
                executor.submit(tools_by_name[tc["name"]].invoke, tc["args"]): tc
                for tc in tool_calls
            }
            for future in as_completed(future_to_tc):
                tc = future_to_tc[future]
                observation = future.result()
                tool_results.append(observation)
                results.append(ToolMessage(content=observation, tool_call_id=tc["id"]))

    result_count = ""
    for res in tool_results:
        dict_data = json.loads(res)
        result_count += dict_data["result_to_llm"]

    state["rag_results"] = result_count
    print("工具执行结果已经收完了")
    return {
        "messages": state["messages"] + results,
        "user_message_init": state["user_message_init"],
        "tool_results": {},
        "llm_calls": state.get("llm_calls", 0),
        "id": state.get("id"),
        "rag_results": state["rag_results"]

    }


def should_continue(state: MessageState):
    """条件路由函数：判断LLM是否需要调用工具，决定下一步流向"""
    messages = state["messages"]
    last_message = messages[-1]
    if last_message.tool_calls:
        return "need_rag"
    return "no_need_rag"


# ==================== LangGraph 工作流构建 ====================

# 创建状态图
rag_builder = StateGraph(MessageState)

# 添加三个处理节点
rag_builder.add_node("llm_call", llm_call)      # 意图识别与工具选择
rag_builder.add_node("tool_node", tool_node)     # 工具执行
rag_builder.add_node("llm_call2", llm_call2)     # 最终回答生成

# 工作流：START → llm_call → [条件判断]
rag_builder.add_edge(START, "llm_call")

# 条件分支：根据LLM是否要求调用工具来决定下一步
rag_builder.add_conditional_edges(
    "llm_call",
    should_continue,
    {"need_rag": "tool_node",     # 需要工具 → 执行工具
     "no_need_rag": "llm_call2"}  # 不需要工具 → 直接生成回答
)
rag_builder.add_edge("tool_node", "llm_call2")  # 工具执行完 → 生成回答
rag_builder.add_edge("llm_call2", END)          # 回答生成完 → 结束

# 使用内存检查点保存状态，实现会话持久化
memory = MemorySaver()

rag = rag_builder.compile(checkpointer = memory)


def agents_rag_build(text: str, id: int):
    """RAG工作流入口函数：接收用户输入，执行完整的RAG流程，并以异步生成器方式流式返回结果"""
    config = {"configurable": {"thread_id": str(id)}}


    # 清理队列，防止流式污染（残留的上次对话数据）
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

        # 启动LangGraph流式执行
        stream = rag.stream(
            {"messages": [HumanMessage(content=text)], "llm_calls": 0, "user_message_init": text, "id": id},
            config,
            stream_mode="messages"
        )

        # 第一遍遍历：消费LLM生成的token，遇到"ok"标志或ToolMessage时跳出
        for msg_chunk, metadata in stream:
            try:
                token = user_q["llm_token"].get_nowait()
                if token == "ok":
                    print("opok")
                    if isinstance(msg_chunk, ToolMessage):
                        yield msg_chunk.content
                        await asyncio.sleep(0)
                    break
                yield token
                await asyncio.sleep(0)

            except queue.Empty:
                # 队列为空时，如果是页面跳转的ToolMessage，直接返回给前端
                if isinstance(msg_chunk, ToolMessage):
                    print(f'msg_chunk:{msg_chunk}')
                    print(f'msg_chunk:{msg_chunk.content}')
                    dict_data = json.loads(msg_chunk.content)
                    if dict_data.get("intent") == "page_change": # 队列为空 + 当前是页面跳转的 ToolMessage : yield 页面跳转 JSON
                        yield msg_chunk.content
                    await asyncio.sleep(0)
                continue # 队列为空 + 其他消息:工作流还在执行中，LLM还没产出token，等待下一次循环

        # 第二遍遍历：处理剩余的ToolMessage（工具执行结果确认）
        for msg_chunk, metadata in stream:
            if isinstance(msg_chunk, ToolMessage):
                yield msg_chunk.content
                await asyncio.sleep(0)

        # 流结束标志
        yield "END"
        await asyncio.sleep(0)

        # 清理用户会话
        cleanup_user_session(id)

    return stream_input()


def b64_toClient(uid: int):
    """TTS音频流生成器：从用户队列中取出base64编码的音频数据，流式返回给客户端"""
    async def base64_stream():
        user_q = get_user_queues(uid)

        while True:
            try:
                b_token = user_q["b64_token"].get_nowait()
                if b_token == "ok":  # TTS合成完成标志
                    break
                yield b_token
                await asyncio.sleep(0)

            except queue.Empty:
                continue
        yield "END"
        await asyncio.sleep(0)

    return base64_stream()
