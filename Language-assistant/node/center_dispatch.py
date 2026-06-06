"""
中央调度器（优化版 LangGraph 工作流）

优化要点（相比旧版 center_dispatch.py + graph_rag.py）：
  P0-1. 关键词快速路由：页面跳转绕过 LLM，0 次调用，~50ms
  P0-2. Milvus 连接池：全局复用连接，每次节省 ~200ms
  P0-3. 合并路由 LLM 调用：mode 判断与工具选择合并为 1 次 LLM 调用
  P1-4. 工具并行执行：多个工具用 ThreadPoolExecutor 并发
  P1-5. 异步 HTTP：httpx 替换 requests，避免阻塞事件循环

工作流结构：
  START → llm_call (合并路由+意图识别, 1次LLM)
            ├── 无 tool_calls → llm_answer_direct (直接使用LLM回答+TTS)
            └── 有 tool_calls → tool_node (并行工具执行) → llm_call2 (答案生成+TTS)
"""

import json
import operator
import asyncio
import os
import time
import queue
import threading

from typing_extensions import TypedDict, Annotated
from langchain.messages import AnyMessage, SystemMessage, ToolMessage, HumanMessage
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver

import dashscope
from dashscope.audio.qwen_tts_realtime import *

# 从 graph_rag 导入共享的模型实例、工具集合、TTS 回调和辅助函数
from node.graph_rag import (
    model,                    # ChatOpenAI 实例（qwen-turbo）
    model_with_tools,        # 已绑定工具列表的 LLM 实例
    tools_by_name,           # 工具名称 → 工具对象的索引字典
    get_user_queues,         # 获取用户流式输出队列
    cleanup_user_session,    # 清理用户会话资源
    MyCallback,              # TTS 实时回调类
    history_to_embeddings,   # 对话历史向量化存储
    fast_route_page,         # 关键词快速路由函数（由 main.py 在入口处调用）
)


# ==================== 状态定义 ====================

class DispatchState(TypedDict):
    """中央调度器状态：在整个工作流中传递和累积数据"""
    messages: Annotated[list[AnyMessage], operator.add]  # 对话消息列表
    llm_calls: int                                        # LLM调用次数计数
    user_message_init: str                                # 用户原始问题
    tool_results: dict                                    # 工具调用结果汇总
    rag_results: dict                                     # 检索到的知识内容
    id: int                                               # 用户ID，用于会话隔离


# ==================== 节点函数 ====================

def llm_call(state: dict):
    """合并路由+意图识别节点（核心优化：1次LLM完成路由判断 + 工具选择）

    三种处理模式：
      - 模式一（直接回答）：不调用工具，直接输出回复 → 进入 llm_answer_direct
      - 模式二（页面跳转）：调用 page_change → 进入 tool_node
      - 模式三（信息查询）：调用 milvus_search_history 等检索工具 → 进入 tool_node
    """
    print(f"中央调度器拿到message: {state['messages']}")
    user_id = state["id"]
    user_text = state["messages"][0].content if state["messages"] else ""

    # 系统提示词：融合了旧版 center_dispatch.py 的路由 prompt + graph_rag.py 的工具选择 prompt
    prompt = f"""
你是智能助手"果果"，请根据用户问题选择处理模式。

用户问题：{user_text}

## 处理模式

### 模式一：直接回答（不调用任何工具）
适用于：简单问候、闲聊、表情、感谢、道别等不需要外部信息的对话。
→ 不调用任何工具，直接输出友善的简短回复。

### 模式二：页面跳转
适用于：用户想打开/进入/查看某个功能页面。
→ 调用 page_change 工具。
可用页面：登录、首页、规划预测、任务分配、规划查看、任务管理、分果打包任务分配、订单列表、订单详情、收货管理、物流管理、库存管理、权限与审计、人员管理、合作方管理、收支记录、工资管理、薪资规则、合作方结算、盈亏分析、地块资源调度、日报上报、员工管理、资源管理、异常管理、分果厂管理

示例：
- "我要看订单列表" → page_change("订单列表")
- "打开库存管理" → page_change("库存管理")

### 模式三：信息查询
适用于：需要专业知识、查询资料、复杂分析的问题（水果厂管理、生产流程、营销策略等）。
→ 先调 milvus_search_history，再根据需要调用 milvus_search 或 web_search。

## 判断规则
- 简单聊天/问候 → 模式一（不调用工具）
- 页面操作 → 模式二（page_change）
- 专业问题 → 模式三（检索工具）
"""

    # 使用绑定了工具的 LLM，使其能自主决定是否调用工具、调用哪个工具
    return {
        "messages": [
            model_with_tools.invoke(
                [
                    SystemMessage(content=prompt)
                ]
            )
        ],
        "llm_calls": state.get("llm_calls", 0) + 1,
        "user_message_init": state.get("user_message_init"),
        "tool_results": state.get("tool_results", {}),
        "id": state.get("id"),
        "rag_results": {}
    }


def llm_answer_direct(state: dict):
    """直接回答节点：处理简单聊天（模式一），LLM 已生成回复，直接推送+TTS

    优化要点：不进行第二次 LLM 调用，直接使用 llm_call 的返回内容。
    旧版需要 llm_call → tool_node → llm_call2 两次 LLM 调用，新版只需一次。
    """
    user_id = state.get("id")
    llm_message = state["messages"][-1]
    # 提取 LLM 在 llm_call 节点中已生成的内容（非 tool_calls 模式）
    direct_answer = llm_message.content if hasattr(llm_message, 'content') else str(llm_message)

    # 推送到用户流式队列供前端展示
    user_q = get_user_queues(user_id)
    user_q["llm_token"].put(direct_answer)
    user_q["llm_token"].put("ok")

    # 异步 TTS 语音合成
    dashscope.api_key = os.environ.get("DASHSCOPE_API_KEY", "")
    callback = MyCallback(uid=user_id)

    qwen_tts_realtime = QwenTtsRealtime(
        model='qwen3-tts-flash-realtime',
        callback=callback,
        url='wss://dashscope.aliyuncs.com/api-ws/v1/realtime',
    )

    qwen_tts_realtime.connect()
    qwen_tts_realtime.update_session(
        voice='Sunny',
        response_format=AudioFormat.PCM_24000HZ_MONO_16BIT,
        instructions='语速较快，带有明显的上扬语调',
        speech_rate=1.5,
        mode='server_commit'
    )

    qwen_tts_realtime.append_text(direct_answer)
    qwen_tts_realtime.finish()
    callback.wait_for_finished()

    # 将本轮对话存入历史向量库
    user_message_init = state.get("user_message_init", "")
    history_to_embeddings(user_message_init, direct_answer, user_id)

    return {
        "messages": [direct_answer],
        "llm_calls": state.get("llm_calls", 0),
        "user_message_init": user_message_init,
        "tool_results": {},
        "id": user_id,
        "rag_results": {}
    }


def tool_node(state: dict):
    """工具执行节点：并行模式（模式二/三），并发执行 LLM 请求的所有工具调用

    优化要点（P1-4）：
      - 单个工具 → 直接串行执行
      - 多个工具 → ThreadPoolExecutor 并发执行
      milvus_search + milvus_search_history + web_search 可同时执行，
      延迟从 sum(各工具耗时) 降低到 max(各工具耗时)。
    """
    tool_calls = state["messages"][-1].tool_calls
    results = []
    tool_results = []

    if len(tool_calls) <= 1:
        # 单工具：直接串行执行，无需线程池开销
        for tool_call in tool_calls:
            tool = tools_by_name[tool_call["name"]]
            observation = tool.invoke(tool_call["args"])
            tool_results.append(observation)
            results.append(ToolMessage(content=observation, tool_call_id=tool_call["id"]))
    else:
        # 多工具：并行执行，用 as_completed 实现先完成先收集
        from concurrent.futures import ThreadPoolExecutor, as_completed
        with ThreadPoolExecutor(max_workers=len(tool_calls)) as executor:
            # 提交所有工具执行任务
            future_to_tc = {
                executor.submit(tools_by_name[tc["name"]].invoke, tc["args"]): tc
                for tc in tool_calls
            }
            # 按完成顺序收集结果
            for future in as_completed(future_to_tc):
                tc = future_to_tc[future]
                observation = future.result()
                tool_results.append(observation)
                results.append(ToolMessage(content=observation, tool_call_id=tc["id"]))

    # 汇总所有工具返回的结果文本，存入 rag_results
    result_count = ""
    for res in tool_results:
        dict_data = json.loads(res)
        result_count += dict_data["result_to_llm"]

    state["rag_results"] = result_count
    print("中央调度器工具执行完")
    return {
        "messages": state["messages"] + results,
        "user_message_init": state["user_message_init"],
        "tool_results": {},
        "llm_calls": state.get("llm_calls", 0),
        "id": state.get("id"),
        "rag_results": state["rag_results"]
    }


def llm_call2(state: dict):
    """答案生成节点（模式二/三）：基于工具检索结果，流式生成 Markdown 回答 + TTS 语音合成"""
    tool_results = state.get("tool_results", {})
    rag_results = state.get("rag_results", {})
    user_message_init = state.get("user_message_init")
    user_id = state.get("id")

    # 拼接工具结果文本
    result_text = "查询到的信息："
    if isinstance(tool_results, dict):
        for name, address in tool_results.items():
            result_text += f'{name}:{address}'

    # 系统提示词：指导 LLM 基于检索结果生成回答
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

    # LLM 流式生成
    stream = model.stream([
        SystemMessage(content=sys_content),
        HumanMessage(content=user_content)
    ])

    result_llm = ""

    # 初始化 TTS 实时语音合成
    dashscope.api_key = os.environ.get("DASHSCOPE_API_KEY", "")
    callback = MyCallback(uid=user_id)

    qwen_tts_realtime = QwenTtsRealtime(
        model='qwen3-tts-flash-realtime',
        callback=callback,
        url='wss://dashscope.aliyuncs.com/api-ws/v1/realtime',
    )

    qwen_tts_realtime.connect()
    qwen_tts_realtime.update_session(
        voice='Sunny',
        response_format=AudioFormat.PCM_24000HZ_MONO_16BIT,
        instructions='语速较快，带有明显的上扬语调',
        speech_rate=1.5,
        mode='server_commit'
    )

    user_q = get_user_queues(user_id)

    # 流式输出：逐 token 放入 LLM 队列 + 送入 TTS 进行语音合成
    for chunk in stream:
        if chunk.content:
            user_q["llm_token"].put(chunk.content)
            result_llm += chunk.content
            qwen_tts_realtime.append_text(chunk.content)

    user_q["llm_token"].put("ok")

    print("传完")
    print(f"内容：{result_llm}")

    # 完成 TTS 合成并等待结束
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


# ==================== 条件路由函数 ====================

def should_continue(state: DispatchState):
    """条件路由：根据 llm_call 是否返回 tool_calls 决定下一步

    - 有 tool_calls → "tool_route"（需要调用工具 → tool_node → llm_call2）
    - 无 tool_calls → "direct_route"（模式一：直接回答 → llm_answer_direct）

    这是合并路由的开关——LLM 在第一次调用时如果不调用工具，说明是简单聊天，
    直接用那一次调用的回答，省掉第二次 LLM 调用。
    """
    messages = state["messages"]
    last_message = messages[-1]
    if last_message.tool_calls:
        return "tool_route"
    return "direct_route"


# ==================== LangGraph 工作流构建 ====================

builder = StateGraph(DispatchState)

# 添加四个处理节点
builder.add_node("llm_call", llm_call)                # 合并路由+意图识别（1次LLM）
builder.add_node("tool_node", tool_node)               # 并行工具执行
builder.add_node("llm_call2", llm_call2)               # 流式答案生成+TTS
builder.add_node("llm_answer_direct", llm_answer_direct)  # 简单聊天直接回答+TTS

# 工作流边定义
# START → llm_call → [条件判断] → tool_node / llm_answer_direct
builder.add_edge(START, "llm_call")

builder.add_conditional_edges(
    "llm_call",
    should_continue,
    {
        "tool_route": "tool_node",         # 需要工具 → 并行执行
        "direct_route": "llm_answer_direct"  # 不需工具 → 直接回答
    }
)

builder.add_edge("tool_node", "llm_call2")  # 工具执行完 → 生成答案
builder.add_edge("llm_call2", END)          # 答案生成完 → 结束
builder.add_edge("llm_answer_direct", END)  # 直接回答完 → 结束

# 使用内存检查点保存状态，实现会话持久化
memory = MemorySaver()
dispatch_graph = builder.compile(checkpointer=memory)


# ==================== 流式对外接口 ====================

async def dispatch_stream(text: str, id: int):
    """中央调度器流式接口：供 main.py 的 /llm/rag WebSocket 端点调用

    流程：
      1. 清理队列，防止流式污染（残留的上次对话数据）
      2. 启动 LangGraph 流式执行（stream_mode="messages"）
      3. 第一遍遍历：消费 LLM 生成的 token，遇到 "ok" 或 ToolMessage 时跳出
      4. 第二遍遍历：处理剩余的 ToolMessage（工具执行结果确认）
      5. 发送 "END" 结束标志
      6. 清理用户会话

    Args:
        text: 用户问题
        id: 用户ID

    Yields:
        str: 流式返回的文本片段（LLM token / ToolMessage JSON / "END"）
    """
    config = {"configurable": {"thread_id": str(id)}}

    # 清理该用户的流式队列（防止上次对话残留数据污染本次输出）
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

    # 启动 LangGraph 流式执行
    stream = dispatch_graph.stream(
        {"messages": [HumanMessage(content=text)], "llm_calls": 0, "user_message_init": text, "id": id},
        config,
        stream_mode="messages"
    )

    # 第一遍遍历：消费 LLM token 流
    for msg_chunk, metadata in stream:
        try:
            token = user_q["llm_token"].get_nowait()
            if token == "ok":
                # LLM 输出完毕标志
                print("中央调度器流结束")
                if isinstance(msg_chunk, ToolMessage):
                    yield msg_chunk.content
                    await asyncio.sleep(0)
                break
            yield token
            await asyncio.sleep(0)

        except queue.Empty:
            # 队列为空时，如果是页面跳转的 ToolMessage，直接返回给前端
            if isinstance(msg_chunk, ToolMessage):
                print(f'中央调度器ToolMessage: {msg_chunk}')
                dict_data = json.loads(msg_chunk.content)
                if dict_data.get("intent") == "page_change":
                    yield msg_chunk.content
                await asyncio.sleep(0)
            continue

    # 第二遍遍历：处理剩余的 ToolMessage
    for msg_chunk, metadata in stream:
        if isinstance(msg_chunk, ToolMessage):
            yield msg_chunk.content
            await asyncio.sleep(0)

    # 流结束标志
    yield "END"
    await asyncio.sleep(0)

    # 清理用户会话资源
    cleanup_user_session(id)
