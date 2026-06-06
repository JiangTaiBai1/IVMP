/**
 * 环境配置
 * 统一管理所有服务地址
 * 支持运行时配置：修改 public/config.json 后刷新页面即可生效，无需重新打包
 */

// 运行时配置缓存
let runtimeConfig: Record<string, string> = {};

// 读取运行时配置
const loadRuntimeConfig = async () => {
  try {
    const response = await fetch("/config.json?t=" + Date.now());
    if (response.ok) {
      runtimeConfig = await response.json();
      // 将配置设置到window对象上，方便其他文件使用
      if (runtimeConfig.AI_SERVICE_URL) {
        (window as any).__AI_SERVICE_WS_URL__ = runtimeConfig.AI_SERVICE_URL;
      }
      if (runtimeConfig.AI_SERVICE_HTTP_URL) {
        (window as any).__AI_SERVICE_HTTP_URL__ =
          runtimeConfig.AI_SERVICE_HTTP_URL;
      }
    }
  } catch (e) {
    console.warn("读取运行时配置失败，使用默认配置");
  }
};

// 初始化加载配置
loadRuntimeConfig();

// 获取AI服务地址（优先使用运行时配置）
const getAiServiceBase = () => {
  return runtimeConfig.AI_SERVICE_URL || "ws://localhost:5008";
};

const getAiServiceHttpBase = () => {
  return runtimeConfig.AI_SERVICE_HTTP_URL || "http://localhost:5008";
};

// 解析 WebSocket 基础地址
const parseWsBase = (base: string) => {
  if (base.startsWith("ws://") || base.startsWith("wss://")) {
    return base;
  }
  if (typeof window !== "undefined") {
    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    return `${protocol}://${base}`;
  }
  return `ws://${base}`;
};

export const AI_SERVICE_WS_BASE = parseWsBase(getAiServiceBase());

// HTTP 基础地址（用于文件上传）
export const AI_SERVICE_HTTP_BASE = getAiServiceHttpBase();

/**
 * 智能服务 API 端点
 */
export const AI_SERVICE_ENDPOINTS = {
  RAG: "/llm/rag",
  QUICK: "/llm/quick",
  TTS: "/tts/input",
  STT: "/stt/input",
  UPLOAD: "/upload-auto",
  DATA_ANALYSIS: "/data/dis",
  FORECAST: "/forecast",
} as const;

/**
 * 数据分析配置
 */
export const AI_ANALYSIS_DEBUG_UPLOAD_ONLY = false;
export const AI_ANALYSIS_HTTP_BASE_URL = getAiServiceHttpBase();
export const AI_ANALYSIS_WS_BASE_URL = parseWsBase(getAiServiceBase());

/**
 * 语音助手配置
 */
export const VOICE_ASSISTANT_CONFIG = {
  wakeWords: ["小果", "果果"],
  sensitivity: 0.6,
  recognitionTimeout: 5000,
  autoCloseDelay: 10000,
} as const;

// 重新加载配置（可用于页面上添加刷新配置按钮）
export const reloadConfig = async () => {
  await loadRuntimeConfig();
  window.location.reload();
};

export default {
  AI_SERVICE_WS_BASE,
  AI_SERVICE_HTTP_BASE,
  AI_SERVICE_ENDPOINTS,
  VOICE_ASSISTANT_CONFIG,
  reloadConfig,
};
