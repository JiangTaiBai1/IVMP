/**
 * 语音助手类型定义
 */

// ==================== 基础类型 ====================

/** 语音识别状态 */
export type RecognitionState = 'idle' | 'listening' | 'processing' | 'speaking';

/** 意图类型 */
export type IntentType = 
  | 'query'      // 查询
  | 'create'     // 创建
  | 'update'     // 更新
  | 'delete'     // 删除
  | 'navigate'   // 导航
  | 'export'     // 导出
  | 'unknown';   // 未知

/** 实体类型 */
export interface Entity {
  type: string;      // 实体类型：date/user/status等
  value: any;        // 实体值
  confidence: number; // 置信度 0-1
}

// ==================== 语音识别 ====================

/** 语音识别结果 */
export interface RecognitionResult {
  text: string;           // 识别的文本
  confidence: number;     // 置信度
  isFinal: boolean;       // 是否最终结果
  timestamp: number;      // 时间戳
  alternatives?: string[]; // 备选结果
}

/** 语音识别配置 */
export interface RecognitionConfig {
  lang: string;              // 语言：zh-CN, en-US
  continuous: boolean;       // 是否连续识别
  interimResults: boolean;   // 是否返回中间结果
  maxAlternatives: number;   // 最大备选数量
}

// ==================== 语音合成 ====================

/** 语音合成配置 */
export interface SynthesisConfig {
  lang: string;     // 语言
  voice?: string;   // 声音
  rate: number;     // 语速：0.1-10
  pitch: number;    // 音调：0-2
  volume: number;   // 音量：0-1
}

/** 语音合成选项 */
export interface SpeakOptions extends Partial<SynthesisConfig> {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: Error) => void;
}

// ==================== 唤醒词 ====================

/** 唤醒词配置 */
export interface WakeWordConfig {
  enabled: boolean;           // 是否启用
  keywords: string[];         // 唤醒词列表
  sensitivity: number;        // 灵敏度：0-1
  timeout: number;            // 超时时间(ms)
  model?: 'builtin' | 'custom'; // 模型类型
}

/** 唤醒事件 */
export interface WakeWordEvent {
  keyword: string;
  confidence: number;
  timestamp: number;
}

// ==================== 指令系统 ====================

/** 指令定义 */
export interface CommandDefinition {
  intent: IntentType;              // 意图类型
  action: string;                  // 操作名称
  api?: string;                    // API路径
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  params?: (entities: Entity[]) => any; // 参数生成函数
  needConfirm?: boolean;           // 是否需要确认
  confirmText?: string;            // 确认提示文本
  permission?: string;             // 需要的权限
  successMessage?: string;         // 成功提示
  errorMessage?: string;           // 错误提示
}

/** 指令注册表 */
export interface CommandRegistry {
  [pattern: string]: CommandDefinition;
}

/** 解析后的指令 */
export interface ParsedCommand {
  intent: IntentType;
  action: string;
  params: any;
  needConfirm: boolean;
  confirmText?: string;
  raw: string;  // 原始文本
}

/** 指令执行结果 */
export interface CommandResult {
  success: boolean;
  data?: any;
  message: string;
  error?: Error;
}

// ==================== 上下文管理 ====================

/** 对话上下文 */
export interface ConversationContext {
  userId: string;
  sessionId: string;
  history: ConversationTurn[];
  currentIntent?: IntentType;
  pendingAction?: ParsedCommand;
  lastUpdate: number;
}

/** 对话轮次 */
export interface ConversationTurn {
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  intent?: IntentType;
  entities?: Entity[];
}

// ==================== 服务接口 ====================

/** 语音服务接口 */
export interface VoiceService {
  // 语音识别
  startRecognition(config?: Partial<RecognitionConfig>): void;
  stopRecognition(): void;
  
  // 语音合成
  speak(text: string, options?: SpeakOptions): Promise<void>;
  stopSpeaking(): void;
  
  // 唤醒词
  startWakeWord(config?: Partial<WakeWordConfig>): void;
  stopWakeWord(): void;
  
  // 状态
  getState(): RecognitionState;
  isSupported(): boolean;
}

/** 指令执行器接口 */
export interface CommandExecutor {
  parse(text: string, context?: ConversationContext): Promise<ParsedCommand>;
  execute(command: ParsedCommand, context?: ConversationContext): Promise<CommandResult>;
  validate(command: ParsedCommand): boolean;
}

// ==================== API 接口 ====================

/** 语音解析请求 */
export interface VoiceParseRequest {
  text: string;
  context?: {
    userId?: string;
    sessionId?: string;
    history?: ConversationTurn[];
  };
}

/** 语音解析响应 */
export interface VoiceParseResponse {
  code: number;
  data: {
    intent: IntentType;
    action: string;
    params: any;
    entities: Entity[];
    needConfirm: boolean;
    confirmText?: string;
  };
  message: string;
}

/** 指令执行请求 */
export interface VoiceExecuteRequest {
  action: string;
  params: any;
  userId: string;
  sessionId?: string;
  confirmed?: boolean;
}

/** 指令执行响应 */
export interface VoiceExecuteResponse {
  code: number;
  data: any;
  message: string;
}

// ==================== 组件属性 ====================

/** 语音助手组件属性 */
export interface VoiceAssistantProps {
  // 基础配置
  wakeWord?: string | string[];
  autoStart?: boolean;
  
  // 语音配置
  recognitionConfig?: Partial<RecognitionConfig>;
  synthesisConfig?: Partial<SynthesisConfig>;
  wakeWordConfig?: Partial<WakeWordConfig>;
  
  // 回调函数
  onWakeUp?: (event: WakeWordEvent) => void;
  onRecognitionResult?: (result: RecognitionResult) => void;
  onCommand?: (command: ParsedCommand) => void;
  onExecuteSuccess?: (result: CommandResult) => void;
  onExecuteError?: (error: Error) => void;
  onStateChange?: (state: RecognitionState) => void;
  
  // UI配置
  showIndicator?: boolean;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  theme?: 'light' | 'dark';
}

// ==================== 工具类型 ====================

/** 日志级别 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/** 日志条目 */
export interface LogEntry {
  level: LogLevel;
  message: string;
  data?: any;
  timestamp: number;
}

/** 性能指标 */
export interface PerformanceMetrics {
  recognitionTime: number;  // 识别耗时
  parseTime: number;        // 解析耗时
  executeTime: number;      // 执行耗时
  totalTime: number;        // 总耗时
}

/** 语音助手状态 */
export type VoiceAssistantState = 
  | 'idle'           // 空闲
  | 'waiting'        // 等待唤醒
  | 'listening'      // 监听中
  | 'processing'     // 处理中
  | 'speaking'       // 播报中
  | 'confirming'     // 确认中
  | 'executing'      // 执行中
  | 'error';         // 错误

/** 语音合成选项 */
export interface SynthesisOptions {
  lang?: string;           // 语言：zh-CN, en-US
  voice?: string;          // 声音名称
  rate?: number;           // 语速 0.1-10，默认1
  pitch?: number;          // 音调 0-2，默认1
  volume?: number;         // 音量 0-1，默认1
}

/**
 * 状态上下文
 */
export interface VoiceAssistantContext {
  state: VoiceAssistantState;
  currentCommand?: ParsedCommand;
  history: RecognitionResult[];
  errorMessage?: string;
  isWakeWordEnabled: boolean;
  isContinuous: boolean;
}

// ==================== 配置 ====================

/**
 * 语音助手完整配置
 */
export interface VoiceAssistantConfig {
  wakeWord: WakeWordConfig;
  recognition: {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    maxAlternatives: number;
  };
  synthesis: SynthesisOptions;
  commands: Record<string, CommandDefinition>;
  api: {
    baseUrl: string;
    parseEndpoint: string;
    executeEndpoint: string;
    timeout: number;
  };
  ui: {
    showTranscript: boolean;
    showConfidence: boolean;
    theme: 'light' | 'dark' | 'auto';
  };
  debug: boolean;
}

// ==================== 事件 ====================

/**
 * 语音事件
 */
export interface VoiceEvent {
  type: 'wakeup' | 'recognition' | 'command' | 'execution' | 'error';
  timestamp: number;
  data: any;
}

/**
 * 事件监听器
 */
export type VoiceEventListener = (event: VoiceEvent) => void;