import json
import operator
import asyncio
import os
import requests
import time
import concurrent.futures

from langchain.tools import tool
from typing_extensions import TypedDict, Annotated
from langchain.messages import AnyMessage, SystemMessage, ToolMessage, HumanMessage
from langgraph.graph import StateGraph, START, END
from langchain_openai import ChatOpenAI
from langgraph.checkpoint.memory import MemorySaver
import queue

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
    disable_streaming=False,
    reasoning=None,
    stream_usage=False,
)


class MarketState(TypedDict):
    messages: Annotated[list[AnyMessage], operator.add]
    user_id: str
    time_period: str
    weather_result: str
    market_results: str


user_queues_market = {}


def get_user_queue(uid: str):
    if uid not in user_queues_market:
        user_queues_market[uid] = queue.Queue()
    return user_queues_market[uid]


def cleanup_market_session(uid: str):
    if uid in user_queues_market:
        del user_queues_market[uid]


@tool
def search_weather(start_date: str, end_date: str):
    """天气查询工具：查询指定时间段的天气数据（气温、天气现象、风速、空气质量等）
    Args:
        start_date: 开始日期，格式YYYY-MM-DD
        end_date: 结束日期，格式YYYY-MM-DD
    """
    try:
        print(f"[天气工具] 查询天气: {start_date} ~ {end_date}")
        data = requests.get(
            "https://api.caiyunapp.com/v2.6/7hU0yzKtFCvixaIJ/101.6656,39.2072/daily?dailysteps=7",
            timeout=10
        )
        result = data.json()
        daily_data = result.get('result', {}).get('daily', {})
        days_str = ""

        for i in range(len(daily_data.get('temperature', []))):
            date = daily_data['temperature'][i]['date'][:10]
            temp = daily_data['temperature'][i]
            temp_day = daily_data['temperature_08h_20h'][i]
            temp_night = daily_data['temperature_20h_32h'][i]
            skycon = daily_data['skycon'][i]['value']
            skycon_day = daily_data['skycon_08h_20h'][i]['value']
            skycon_night = daily_data['skycon_20h_32h'][i]['value']
            wind = daily_data['wind'][i]
            wind_day = daily_data['wind_08h_20h'][i]
            wind_night = daily_data['wind_20h_32h'][i]
            precip = daily_data['precipitation'][i]
            precip_day = daily_data['precipitation_08h_20h'][i]
            precip_night = daily_data['precipitation_20h_32h'][i]
            pm25 = daily_data['air_quality']['pm25'][i]
            aqi = daily_data['air_quality']['aqi'][i]
            uv = daily_data['life_index']['ultraviolet'][i]['desc']
            humidity = daily_data['humidity'][i]

            days_str += f"""日期:{date}
气温:{temp['min']}-{temp['max']}℃(均{temp['avg']}℃), 白天{temp_day['min']}-{temp_day['max']}℃, 夜间{temp_night['min']}-{temp_night['max']}℃
天气:全天{skycon}, 白天{skycon_day}, 夜间{skycon_night}
风速:全天{wind['min']['speed']}-{wind['max']['speed']}km/h, 白天{wind_day['min']['speed']}-{wind_day['max']['speed']}km/h, 夜间{wind_night['min']['speed']}-{wind_night['max']['speed']}km/h
降水概率:全天{precip['probability']}%, 白天{precip_day['probability']}%, 夜间{precip_night['probability']}%
湿度:{humidity['min']}-{humidity['max']}%
空气质量:PM2.5 {pm25['min']}-{pm25['max']}μg/m³, AQI {aqi['min']['chn']}-{aqi['max']['chn']}
紫外线:{uv}
---
"""
        return json.dumps({
            "intent": "weather",
            "data": days_str if days_str else "暂无天气数据"
        }, ensure_ascii=False)
    except Exception as e:
        print(f"天气获取失败: {e}")
        return json.dumps({
            "intent": "weather",
            "data": f"天气数据获取失败: {str(e)}"
        }, ensure_ascii=False)


@tool
def search_market_prices(query: str, start_date: str, end_date: str):
    """市场行情搜索工具：搜索指定果蔬品种的市场价格、批发价、零售价、行情趋势等
    Args:
        query: 搜索关键词，如"苹果批发价格行情"、"白菜市场价格趋势"
        start_date: 开始日期，格式YYYY-MM-DD
        end_date: 结束日期，格式YYYY-MM-DD
    """
    try:
        print(f"[行情工具] 搜索: {query}, 时间段: {start_date} ~ {end_date}")
        ALIYUN_SEARCH_TOKEN = os.getenv("ALIYUN_SEARCH_TOKEN", "")
        headers = {
            "Authorization": f"Bearer {ALIYUN_SEARCH_TOKEN}",
            "Content-Type": "application/json"
        }
        data = {
            "query": query,
            "engineType": "LiteAdvanced",
            "contents": {
                "mainText": "true",
                "markdownText": "false",
                "summary": "false",
                "rerankScore": "true"
            },
            "advancedParams": {
                "startPublishedDate": start_date,
                "endPublishedDate": end_date
            }
        }

        res = requests.post(
            "https://cloud-iqs.aliyuncs.com/search/unified",
            json=data,
            headers=headers,
            timeout=30
        )
        res_data = res.json()

        result_text = ""
        count = 0
        for item in res_data.get("pageItems", []):
            if count >= 3:
                break
            result_text += item.get("snippet", "") + "\n"
            count += 1

        return json.dumps({
            "intent": "market_search",
            "query": query,
            "data": result_text if result_text else "未找到相关市场数据"
        }, ensure_ascii=False)
    except Exception as e:
        print(f"行情搜索失败 [{query}]: {e}")
        return json.dumps({
            "intent": "market_search",
            "query": query,
            "data": f"搜索异常: {str(e)}"
        }, ensure_ascii=False)


tools_market = [search_weather, search_market_prices]
tools_by_name_market = {tool.name: tool for tool in tools_market}
model_with_tools = model.bind_tools(tools_market)


def llm_call(state: MarketState):
    """意图规划节点：根据时间段，规划需要查询的果蔬品种并生成工具调用"""
    user_id = state["user_id"]
    time_period = state["time_period"]

    parts = time_period.split("-")
    if len(parts) >= 6:
        start_date = f"{parts[0]}-{parts[1]}-{parts[2]}"
        end_date = f"{parts[3]}-{parts[4]}-{parts[5]}"
    else:
        start_date = time_period
        end_date = time_period

    prompt = f"""你是果蔬市场价格分析助手。用户需要查询时间段 {time_period} 的果蔬市场行情数据，你需要调用工具获取数据。

你必须同时调用以下工具（多个工具调用一起发出）：

1. **search_weather** — 查询天气数据
   - start_date: "{start_date}"
   - end_date: "{end_date}"

2. **search_market_prices** — 查询果蔬市场行情，请至少搜索以下类别（每种果蔬单独调用一次）：
   - 水果类：苹果价格行情、柑橘价格行情、香蕉价格行情、梨价格行情、葡萄价格行情
   - 蔬菜类：白菜价格行情、土豆价格行情、西红柿价格行情、黄瓜价格行情、辣椒价格行情
   - 每项搜索 query 格式为："2026年X月 YYY价格行情走势 批发价 零售价"
   - start_date 和 end_date 分别是 "{start_date}" 和 "{end_date}"

请一次性发出所有工具调用请求。"""

    return {
        "messages": [
            model_with_tools.invoke(
                [
                    SystemMessage(content=prompt)
                ]
            )
        ],
        "user_id": state.get("user_id"),
        "time_period": state.get("time_period"),
        "weather_result": state.get("weather_result", ""),
        "market_results": state.get("market_results", "")
    }


def tool_node(state: MarketState):
    """工具执行节点：并行执行LLM规划的所有工具调用，收集天气和行情数据"""
    weather_data = ""
    market_data = ""

    for tool_call in state["messages"][-1].tool_calls:
        tool = tools_by_name_market[tool_call["name"]]
        observation = tool.invoke(tool_call["args"])
        obs_dict = json.loads(observation)

        if obs_dict.get("intent") == "weather":
            weather_data += obs_dict.get("data", "")
        elif obs_dict.get("intent") == "market_search":
            query_name = obs_dict.get("query", "未知品种")
            market_data += f"### {query_name}\n{obs_dict.get('data', '')}\n\n"

    print(f"[tool_node] 天气数据长度: {len(weather_data)}, 行情数据长度: {len(market_data)}")

    return {
        "weather_result": weather_data,
        "market_results": market_data
    }


def aggregate_node(state: MarketState):
    """汇总生成节点：基于收集的天气和行情数据，调用LLM生成结构化Markdown报告并流式输出"""
    user_id = state["user_id"]
    time_period = state["time_period"]
    weather_data = state.get("weather_result", "")
    market_data = state.get("market_results", "")

    sys_content = f"""你是"果果"，果蔬市场智能分析专家。你的核心任务是基于提供的天气数据和市场行情数据，生成一份专业、详实的果蔬市场价格分析报告。

【数据源】
🌤️ 天气数据：
{weather_data if weather_data else "暂无天气数据"}

📊 市场行情数据：
{market_data if market_data else "暂无市场行情数据"}

【分析要求】
1. 数据驱动：所有结论必须基于提供的数据，严禁编造
2. 因果关联：重点分析天气对果蔬生长/采摘/运输/价格的影响
3. 趋势预测：基于行情数据判断价格走势
4. 可执行性：给出具体的经营建议

【输出规范 — 必须严格按以下Markdown格式输出】

# 📊 果蔬市场价格分析报告
> 分析周期：{time_period}

## 🌤️ 天气概况
- 用表格列出周期内每日关键天气指标（气温、降水、天气现象）

## 📈 果蔬行情汇总
- 用表格列出各品种的价格区间、趋势方向（↑/↓/→）
- 标注价格波动较大的品种

## 🔍 重点品种分析
- 挑选3-5个数据最丰富的品种进行深度分析
- 结合天气因素分析价格变动原因

## ⚠️ 风险预警
- 极端天气可能影响供应的品种
- 价格异常波动的品种

## 💡 经营建议
### 🔴 短期建议（1-3天）
### 🟡 中期建议（3-7天）
### 🟢 长期策略

【风格要求】
- 语气温柔专业，适当幽默
- 关键数字**加粗**
- 趋势方向用emoji标注: 🔥上涨 📉下跌 ➡️平稳
- 复杂数据用表格呈现
"""

    user_q = get_user_queue(user_id)

    result_llm = ""
    stream = model.stream([
        SystemMessage(content=sys_content),
        HumanMessage(content=f"请根据以上数据，生成 {time_period} 期间的果蔬市场价格分析报告。")
    ])

    for chunk in stream:
        if chunk.content:
            user_q.put(chunk.content)
            result_llm += chunk.content

    user_q.put("ok")
    print(f"[aggregate_node] 报告生成完成，共 {len(result_llm)} 字符")

    return {
        "messages": [result_llm]
    }


market_builder = StateGraph(MarketState)

market_builder.add_node("llm_call", llm_call)
market_builder.add_node("tool_node", tool_node)
market_builder.add_node("aggregate_node", aggregate_node)

market_builder.add_edge(START, "llm_call")
market_builder.add_edge("llm_call", "tool_node")
market_builder.add_edge("tool_node", "aggregate_node")
market_builder.add_edge("aggregate_node", END)

memory_market = MemorySaver()
market_graph = market_builder.compile(checkpointer=memory_market)


async def market_search_stream(user_id: str, time_period: str):
    """果蔬市场行情搜索流入口：接收用户ID和时间段，执行完整搜索工作流，流式返回Markdown分析报告

    Args:
        user_id: 用户ID
        time_period: 时间段，格式"YYYY-MM-DD-YYYY-MM-DD"，如"2026-04-01-2026-04-07"
    """
    config = {"configurable": {"thread_id": f"market_{user_id}"}}

    user_q = get_user_queue(user_id)
    while not user_q.empty():
        try:
            user_q.get_nowait()
        except queue.Empty:
            break

    async def stream_generator():
        loop = asyncio.get_event_loop()
        user_q_local = get_user_queue(user_id)

        def run_graph():
            for _ in market_graph.stream(
                {
                    "messages": [HumanMessage(content=f"查询{time_period}期间的果蔬市场行情")],
                    "user_id": user_id,
                    "time_period": time_period,
                    "weather_result": "",
                    "market_results": ""
                },
                config,
                stream_mode="values"
            ):
                pass

        executor = concurrent.futures.ThreadPoolExecutor(max_workers=1)
        future = loop.run_in_executor(executor, run_graph)

        while True:
            try:
                token = user_q_local.get(timeout=2)
                if token == "ok":
                    break
                yield token
                await asyncio.sleep(0)
            except queue.Empty:
                if future.done():
                    break
                await asyncio.sleep(0.1)
                continue

        yield "END"
        await asyncio.sleep(0)

        cleanup_market_session(user_id)

    return stream_generator()
