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



# 辅助决策(小提醒)
async def data_dis(id):
    days_str = "暂无天气数据"
    result_text = "暂无市场数据"
    
    print(f"[用户 {id}] 开始分析")


    
    try:
        data = requests.get("https://api.caiyunapp.com/v2.6/7hU0yzKtFCvixaIJ/101.6656,39.2072/daily?dailysteps=7")
        result = data.json()

        daily_data = result.get('result', {}).get('daily', {})
        days_str = ""
        for i in range(len(daily_data.get('temperature', []))):
            date = daily_data['temperature'][i]['date'][:10]

            # 气温
            temp = daily_data['temperature'][i]
            temp_day = daily_data['temperature_08h_20h'][i]
            temp_night = daily_data['temperature_20h_32h'][i]

            # 天气现象
            skycon = daily_data['skycon'][i]['value']
            skycon_day = daily_data['skycon_08h_20h'][i]['value']
            skycon_night = daily_data['skycon_20h_32h'][i]['value']

            # 风速
            wind = daily_data['wind'][i]
            wind_day = daily_data['wind_08h_20h'][i]
            wind_night = daily_data['wind_20h_32h'][i]

            # 降水
            precip = daily_data['precipitation'][i]
            precip_day = daily_data['precipitation_08h_20h'][i]
            precip_night = daily_data['precipitation_20h_32h'][i]

            # 空气质量
            pm25 = daily_data['air_quality']['pm25'][i]
            aqi = daily_data['air_quality']['aqi'][i]

            # 生活指数
            uv = daily_data['life_index']['ultraviolet'][i]['desc']
            comfort = daily_data['life_index']['comfort'][i]['desc']
            carwash = daily_data['life_index']['carWashing'][i]['desc']
            coldrisk = daily_data['life_index']['coldRisk'][i]['desc']
            dressing = daily_data['life_index']['dressing'][i]['desc']

            # 其他
            humidity = daily_data['humidity'][i]
            pressure = daily_data['pressure'][i]
            cloudrate = daily_data['cloudrate'][i]
            visibility = daily_data['visibility'][i]
            astro = daily_data['astro'][i]

            days_str += f"""日期:{date}
            全天:气温{temp['min']}-{temp['max']}℃(均{temp['avg']}),风速{wind['min']['speed']}-{wind['max']['speed']}km/h,降水概率{precip['probability']}%,湿度{humidity['min']}-{humidity['max']},气压{pressure['min']:.0f}-{pressure['max']:.0f}Pa,能见度{visibility['min']}-{visibility['max']}km,云量{cloudrate['min']}-{cloudrate['max']},天气:{skycon}
            白天:气温{temp_day['min']}-{temp_day['max']}℃,风速{wind_day['min']['speed']}-{wind_day['max']['speed']}km/h,降水概率{precip_day['probability']}%,天气:{skycon_day}
            夜晚:气温{temp_night['min']}-{temp_night['max']}℃,风速{wind_night['min']['speed']}-{wind_night['max']['speed']}km/h,降水概率{precip_night['probability']}%,天气:{skycon_night}
            日出:{astro['sunrise']['time']},日落:{astro['sunset']['time']}
            空气质量:PM2.5({pm25['min']}-{pm25['max']}μg/m³),AQI({aqi['min']['chn']}-{aqi['max']['chn']})
            生活指数:紫外线{uv},舒适度{comfort},洗车{carwash},感冒{coldrisk},穿衣{dressing}
            ---\n"""
    except Exception as e:
        print(f"[辅助决策] 天气获取失败: {type(e).__name__}: {e}")
        days_str = f"天气数据获取失败({type(e).__name__})，将使用默认建议"


    try:
        ALIYUN_SEARCH_TOKEN = os.getenv("ALIYUN_SEARCH_TOKEN", "")
        headers = {"Authorization": f"Bearer {ALIYUN_SEARCH_TOKEN}",
                   "Content-Type": "application/json"}

        data = {"query": "奉节脐橙行情",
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

        res = requests.post("https://cloud-iqs.aliyuncs.com/search/unified", json=data, headers=headers)

        res_data = res.json()
        print(res_data)

        result_text = ""
        count = 0
        for i in range(0, len(res_data.get("pageItems"))):
            if count == 4:
                break
            result_text = result_text + res_data.get("pageItems")[i].get("snippet")
            count += 1
    except Exception as e:
        print(f"[辅助决策] 联网搜索失败: {type(e).__name__}: {e}")
        result_text = f"市场数据获取失败({type(e).__name__})，将使用历史数据分析"






    sys_content = f"""你是"果果"，水果厂的智能辅助决策专家。你的核心任务是结合市场行情和天气数据，为水果种植、采摘、运输、销售等环节提供科学决策建议。

【数据源】
📊 市场行情数据：
{result_text}

🌤️ 未来7天天气预报：
{days_str}

【分析原则】
1. **数据驱动**：所有结论必须基于提供的数据，严禁编造
2. **因果关联**：重点分析天气对水果生长/采摘/运输的影响，以及市场行情的变化趋势
3. **风险预警**：提前识别恶劣天气、价格波动等风险点
4. **可执行性**：建议必须具体、可操作、有时间节点

【输出规范】
## 📈 数据概览
- 用表格总结关键数据（气温范围、降水概率、市场价格等）
- 标注异常数据（极端天气、价格暴涨暴跌）

## 🔍 核心发现
- 天气趋势对水果的影响（如：高温加速成熟、降雨影响采摘）
- 市场行情走势（如：某品种价格上涨、需求增加）
- 关键时间节点（最佳采摘期、运输窗口期）

## 💡 分析解读
- 综合分析天气+市场的叠加效应
- 量化影响程度（如：预计减产20%、利润提升15%）
- 对比不同品种的优劣势

## ✅ 行动建议（按优先级排序）
### 🔴 紧急行动（24-48小时内）
- 具体操作 + 原因 + 预期效果
### 🟡 短期规划（3-7天）
- 种植/采摘/运输/销售的具体安排
### 🟢 长期策略（下周及以后）
- 品种调整、库存管理、市场布局建议

【表达风格】
- 语气温柔专业，适当幽默（如："这场雨来得正是时候，果园可以好好喝饱水啦~"）
- 关键数字**加粗**，重要建议用emoji标注优先级
- 避免空洞表述，给出具体数值和时间
- 复杂数据用表格呈现，增强可读性
"""

    stream = model.stream([
        SystemMessage(
            content=sys_content
        ),

    ])
    result = ""

    for chunk in stream:
        if chunk.content:
            yield chunk.content
            result += chunk.content
            await asyncio.sleep(0)
    yield "END"
    print(f"分析结果：{result}")





