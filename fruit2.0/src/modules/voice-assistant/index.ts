/**
 * 语音助手模块导出
 */

// 核心功能
export { speechRecognition } from './core/recognition';
export { speechSynthesis } from './core/synthesis';
export { wakeWord } from './core/wakeup';
export { commandExecutor } from './core/executor';

// 服务
export { voiceApiService } from './services/api';
export { intentRecognitionService } from './services/intent';
export { commandService } from './services/command';

// 配置
export { default as config } from './config/settings';
export { commandRegistry, commandAliases, keywordRules, entityRules } from './config/commands';

// 类型
export type * from './types';

// 组件
export { default as VoiceAssistant } from './components/VoiceAssistant';
export { default as VoiceButton } from './components/VoiceButton';
export { default as WakeWordIndicator } from './components/WakeWordIndicator';