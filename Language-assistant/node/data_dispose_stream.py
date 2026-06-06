import json
import operator
import asyncio
import os
import requests
import time

from langchain.tools import tool
from typing_extensions import TypedDict, Annotated
from langchain.messages import AnyMessage, SystemMessage, ToolMessage, HumanMessage
from langgraph.graph import StateGraph, START, END
from langchain_openai import ChatOpenAI

import queue
from fastapi.responses import StreamingResponse

from langchain_ollama import OllamaEmbeddings
from langchain_milvus import Milvus
from langchain_text_splitters import RecursiveCharacterTextSplitter
import os
import base64
import threading
import time
import dashscope
from dashscope.audio.qwen_tts_realtime import *

# 从环境变量读取 API Key（需在 .env 文件中配置 DASHSCOPE_API_KEY）
DASHSCOPE_API_KEY = os.getenv("DASHSCOPE_API_KEY", "")
os.environ["DASHSCOPE_API_KEY"] = DASHSCOPE_API_KEY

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

class MessageState(TypedDict):
    messages: Annotated[list[AnyMessage], operator.add]  # 告诉Grach,通过+合并消息
    llm_calls: int
    user_message_init: str
    tool_results: dict
    rag_results: dict
    id: int


async def data_dis(data:str,user_text:str,id:str):
    print(f"分析时拿到得数据：{data}")
    sys_content = f"""你是"果果"，水果厂数据分析师。基于以下数据回答问题：

    {data}

    要求：
    1. 所有结论必须基于数据，不编造
    2. 用Markdown格式，善用表格、列表
    3. 关键数字**加粗**，给出具体可执行建议
    4. 语气温柔专业，适当幽默
    5. 结构：数据概览→核心发现→分析解读→行动建议
    """
    print(f"分析时拿到的用户问题：{user_text}")
    user_content = f"""
    用户问题：{user_text}
    """
    stream = model.stream([
        SystemMessage(
            content=sys_content
        ),
        HumanMessage(content=user_content)
    ])
    result = ""

    for chunk in stream:
        if chunk.content:
            yield chunk.content
            result += chunk.content
            await asyncio.sleep(0)
    yield "END"
    print(f"分析结果：{result}")





