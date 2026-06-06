import type { WakeWordConfig, RecognitionConfig, SynthesisConfig, CommandRegistry } from '../types';

/**
 * 唤醒词配置
 * 
 * 🎯 智能循环模式：
 * 1. 持续待机 - 一直监听唤醒词
 * 2. 精准唤醒 - 识别到"嘿小果"后响应
 * 3. 执行任务 - 处理用户指令
 * 4. 自动返回 - 完成后自动返回待机，可再次唤醒
 * 
 * 💡 使用建议：
 * - 唤醒词：清晰说出"嘿小果"
 * - 安静环境效果最佳
 * - 完成任务后无需手动操作，会自动返回待机
 */
export const wakeWordConfig: WakeWordConfig = {
    enabled: true,
    keywords: [
        '嘿小果',           // 主唤醒词：简短清晰，强烈推荐
        '你好小果',         // 备选1：礼貌用语
        '小果小果',         // 备选2：重复强调
    ],
    sensitivity: 0.6,       // 灵敏度：0.6平衡准确率和响应速度
    timeout: 15000,         // 15秒无操作自动返回待机（优化）
    model: 'builtin',
};

/**
 * 语音识别配置
 */
export const recognitionConfig: RecognitionConfig = {
    lang: 'zh-CN',
    continuous: false, // 唤醒后单次识别
    interimResults: true, // 显示中间结果
    maxAlternatives: 3,
};

/**
 * 语音合成配置
 */
export const synthesisConfig: SynthesisConfig = {
    lang: 'zh-CN',
    rate: 1.0,  // 正常语速
    pitch: 1.0, // 正常音调
    volume: 1.0, // 最大音量
};

/**
 * 通用设置
 */
export const generalSettings = {
    // 调试模式
    debug: true, // 暂时设置为true，可根据需要调整

    // API配置
    apiBaseUrl: '/api/voice',
    timeout: 10000, // 10秒超时

    // 缓存配置
    enableCache: true,
    cacheExpire: 5 * 60 * 1000, // 5分钟

    // 性能配置
    enableMetrics: true,

    // 安全配置
    maxHistoryLength: 50, // 最多保留50轮对话历史
    sessionExpire: 30 * 60 * 1000, // 会话30分钟过期
};

/**
 * 日志配置
 */
export const logConfig = {
    enabled: true,
    level: generalSettings.debug ? 'debug' : 'info',
    maxEntries: 100, // 最多保留100条日志
};

/**
 * UI配置
 */
export const uiConfig = {
    // 指示器配置
    indicator: {
        show: true,
        position: 'bottom-right' as const,
        size: 64,
    },

    // 主题配置
    theme: {
        primaryColor: '#1677ff',
        successColor: '#52c41a',
        errorColor: '#ff4d4f',
        warningColor: '#faad14',
    },

    // 动画配置
    animation: {
        duration: 300, // 动画时长(ms)
        waveEffect: true, // 波纹效果
    },
};

/**
 * 导出所有配置
 */
export default {
    wakeWord: wakeWordConfig,
    recognition: recognitionConfig,
    synthesis: synthesisConfig,
    general: generalSettings,
    log: logConfig,
    ui: uiConfig,
};