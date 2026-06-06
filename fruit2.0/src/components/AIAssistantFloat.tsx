import React, { useMemo, useState, useRef, useEffect } from 'react';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
    __AI_SERVICE_WS_URL__?: string;
    openAIAssistant?: () => void;
    g_umi?: {
      router: {
        push: (path: string) => void;
      };
    };
  }
}
import {
  App,
  Button,
  Empty,
  Flex,
  Input,
  Modal,
  Radio,
  Select,
  Space,
  Tag,
  Typography,
  message,
  Switch,
  Progress,
  Slider,
  Popover,
} from 'antd';

import {
  RobotOutlined,
  SendOutlined,
  CopyOutlined,
  CheckOutlined,
  AudioOutlined,
  PauseOutlined,
  StopOutlined,
  SoundOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { aiApi } from '@/services';
import { resolveCurrentPageData } from '@/utils/pageDataResolver';
import { buildAnalysisUploadWorkbookFile } from '@/utils/pageDataCapture';
import { uploadAnalysisWorkbook, getAnalysisUserId, connectAnalysisStream } from '@/services/aiDataAnalysis';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// 样式
const styles = `
  /* 光标闪烁动画 */
  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0; }
  }
  
  .cursor {
    display: inline-block;
    width: 8px;
    height: 1.2em;
    background-color: #1677ff;
    margin-left: 4px;
    animation: blink 1s infinite;
    vertical-align: middle;
  }
  
  /* 代码块样式 */
  .markdown-code {
    background-color: #f8fafc;
    border-radius: 8px;
    padding: 16px;
    overflow-x: auto;
    margin: 12px 0;
    position: relative;
    border: 1px solid #e2e8f0;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    transition: all 0.2s ease;
  }
  
  .markdown-code:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
  
  .markdown-code pre {
    margin: 0;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 13px;
    line-height: 1.5;
    color: #334155;
  }
  
  .code-language {
    position: absolute;
    top: 8px;
    right: 12px;
    font-size: 11px;
    color: #94a3b8;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  
  .copy-button {
    position: absolute;
    top: 8px;
    right: 80px;
    font-size: 11px;
    padding: 4px 10px;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
    background: white;
    cursor: pointer;
    transition: all 0.2s ease;
    font-weight: 500;
  }
  
  .copy-button:hover {
    border-color: #1677ff;
    color: #1677ff;
    background-color: rgba(22, 119, 255, 0.05);
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(22, 119, 255, 0.15);
  }
  
  /* 表格样式 */
  .markdown-table {
    width: 100%;
    border-collapse: collapse;
    margin: 12px 0;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    transition: all 0.2s ease;
  }
  
  .markdown-table:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
  
  .markdown-table th,
  .markdown-table td {
    border: 1px solid #e2e8f0;
    padding: 10px 14px;
    text-align: left;
    transition: all 0.2s ease;
  }
  
  .markdown-table th {
    background-color: #f8fafc;
    font-weight: 600;
    color: #334155;
    position: sticky;
    top: 0;
    z-index: 1;
  }
  
  .markdown-table tr:nth-child(even) {
    background-color: #f8fafc;
  }
  
  .markdown-table tr:hover {
    background-color: rgba(22, 119, 255, 0.05);
  }
  
  /* Markdown其他元素样式 */
  .markdown-heading {
    margin: 16px 0 8px 0;
    font-weight: 700;
    color: #1e293b;
    line-height: 1.3;
  }
  
  .markdown-heading-h1 {
    font-size: 22px;
    border-bottom: 2px solid #e2e8f0;
    padding-bottom: 8px;
    margin-top: 20px;
    font-weight: 800;
  }
  
  .markdown-heading-h2 {
    font-size: 19px;
    border-bottom: 1px solid #e2e8f0;
    padding-bottom: 6px;
    margin-top: 16px;
    font-weight: 700;
  }
  
  .markdown-heading-h3 {
    font-size: 17px;
    color: #334155;
    margin-top: 14px;
    font-weight: 700;
  }
  
  .markdown-heading-h4 {
    font-size: 16px;
    color: #475569;
    margin-top: 12px;
    font-weight: 600;
  }
  
  .markdown-heading-h5 {
    font-size: 15px;
    color: #64748b;
    margin-top: 10px;
    font-weight: 600;
  }
  
  .markdown-heading-h6 {
    font-size: 14px;
    color: #94a3b8;
    margin-top: 8px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  
  .markdown-paragraph {
    margin: 8px 0;
    line-height: 1.75;
    color: #334155;
    font-size: 14.5px;
  }
  
  .markdown-list {
    margin: 10px 0;
    padding-left: 24px;
    line-height: 1.75;
  }
  
  .markdown-unordered-list {
    list-style-type: disc;
  }
  
  .markdown-unordered-list .markdown-unordered-list {
    list-style-type: circle;
  }
  
  .markdown-unordered-list .markdown-unordered-list .markdown-unordered-list {
    list-style-type: square;
  }
  
  .markdown-ordered-list {
    list-style-type: decimal;
  }
  
  .markdown-list-item {
    margin: 6px 0;
    padding-left: 4px;
    color: #334155;
  }
  
  .markdown-list-item .markdown-list {
    margin: 4px 0;
  }
  
  .markdown-quote {
    border-left: 4px solid #667eea;
    padding: 12px 16px;
    margin: 14px 0;
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.08) 0%, rgba(118, 75, 162, 0.08) 100%);
    border-radius: 0 8px 8px 0;
    color: #475569;
    font-style: italic;
    line-height: 1.7;
  }
  
  .markdown-quote .markdown-paragraph {
    margin: 4px 0;
    color: #475569;
  }
  
  .markdown-link {
    color: #667eea;
    text-decoration: none;
    border-bottom: 1px solid transparent;
    transition: all 0.2s ease;
    font-weight: 500;
  }
  
  .markdown-link:hover {
    color: #5a67d8;
    border-bottom-color: #667eea;
    text-decoration: none;
  }
  
  .markdown-strong {
    font-weight: 700;
    color: #1e293b;
  }
  
  .markdown-emphasis {
    font-style: italic;
    color: #475569;
  }
  
  .markdown-delete {
    text-decoration: line-through;
    color: #94a3b8;
  }
  
  .markdown-inline-code {
    background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
    padding: 2px 8px;
    border-radius: 4px;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 13px;
    color: #667eea;
    border: 1px solid #e2e8f0;
    font-weight: 500;
  }
  
  .markdown-image-wrapper {
    margin: 14px 0;
    text-align: center;
  }
  
  .markdown-image {
    max-width: 100%;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    transition: all 0.3s ease;
  }
  
  .markdown-image:hover {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    transform: translateY(-2px);
  }
  
  .markdown-image-alt {
    display: block;
    margin-top: 8px;
    font-size: 12px;
    color: #94a3b8;
    font-style: italic;
  }
  
  /* 加载动画 */
  @keyframes pulse {
    0% {
      opacity: 0.6;
      transform: scale(0.95);
    }
    50% {
      opacity: 1;
      transform: scale(1);
    }
    100% {
      opacity: 0.6;
      transform: scale(0.95);
    }
  }
  
  .loading-pulse {
    display: inline-block;
    animation: pulse 1.5s infinite;
  }
  
  /* 语音播报波纹动画 */
  @keyframes ripple {
    0% {
      box-shadow: 0 0 0 0 rgba(22, 119, 255, 0.4);
    }
    70% {
      box-shadow: 0 0 0 12px rgba(22, 119, 255, 0);
    }
    100% {
      box-shadow: 0 0 0 0 rgba(22, 119, 255, 0);
    }
  }
  
  .speaking {
    animation: ripple 1.5s infinite;
  }
  
  /* 呼吸灯动画 */
  @keyframes breathe {
    0% {
      transform: scale(0.8);
      opacity: 0.6;
      box-shadow: 0 0 20px rgba(22, 119, 255, 0.6);
    }
    50% {
      transform: scale(1.1);
      opacity: 1;
      box-shadow: 0 0 40px rgba(22, 119, 255, 0.8);
    }
    100% {
      transform: scale(0.8);
      opacity: 0.6;
      box-shadow: 0 0 20px rgba(22, 119, 255, 0.6);
    }
  }
  
  .breathing-light {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(22, 119, 255, 0.8) 0%, rgba(22, 119, 255, 0.2) 70%, rgba(22, 119, 255, 0) 100%);
    animation: breathe 2s ease-in-out infinite;
    z-index: 99999;
    pointer-events: auto;
  }
  
  .breathing-light::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.6) 50%, rgba(255, 255, 255, 0) 100%);
  }

  /* 语音波形动画 */
  @keyframes voiceWave {
    0%, 100% { height: 6px; }
    50% { height: 22px; }
  }

  .voice-wave-bar {
    width: 4px;
    background: linear-gradient(180deg, #667eea, #764ba2);
    border-radius: 2px;
    animation: voiceWave 1.2s ease-in-out infinite;
    display: inline-block;
  }
  .voice-wave-bar:nth-child(1) { animation-delay: 0s; }
  .voice-wave-bar:nth-child(2) { animation-delay: 0.15s; }
  .voice-wave-bar:nth-child(3) { animation-delay: 0.3s; }
  .voice-wave-bar:nth-child(4) { animation-delay: 0.45s; }
  .voice-wave-bar:nth-child(5) { animation-delay: 0.6s; }

  /* 消息动画 */
  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .message-enter {
    animation: slideIn 0.3s ease-out;
  }
  
  /* 按钮悬停效果 */
  @keyframes buttonHover {
    from {
      transform: translateY(0);
    }
    to {
      transform: translateY(-2px);
    }
  }
  
  .btn-hover:hover {
    animation: buttonHover 0.2s ease-out forwards;
  }
  
  /* 渐变背景 */
  .gradient-bg {
    background: linear-gradient(135deg, rgba(22, 119, 255, 0.05), rgba(22, 119, 255, 0.02));
  }
  
  /* 卡片阴影 */
  .card-shadow {
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  }
  
  /* 玻璃态效果 */
  .glass-effect {
    background: rgba(255, 255, 255, 0.85);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
  
  /* 响应式设计 */
  @media (max-width: 768px) {
    .modal-container {
      width: 95vw !important;
      max-width: 95vw !important;
    }
    
    .message-bubble {
      max-width: 88% !important;
    }
    
    .header-content {
      padding: 16px !important;
    }
    
    .main-content {
      padding: 16px !important;
    }
    
    .input-area {
      padding: 12px !important;
    }
  }
  
  @media (max-width: 480px) {
    .modal-container {
      width: 98vw !important;
      max-width: 98vw !important;
    }
    
    .header-title {
      font-size: 16px !important;
    }
    
    .header-subtitle {
      font-size: 11px !important;
    }
    
    .message-bubble {
      max-width: 90% !important;
      padding: 10px 14px !important;
    }
    
    .input-area {
      padding: 10px !important;
    }
  }
  
  /* 消息区域滚动条样式 */
  .message-list-container::-webkit-scrollbar {
    width: 6px;
  }
  
  .message-list-container::-webkit-scrollbar-track {
    background: transparent;
  }
  
  .message-list-container::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, #667eea, #764ba2);
    border-radius: 3px;
  }
  
  .message-list-container::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(180deg, #5a67d8, #6b46c1);
  }
  
  /* 确保弹窗内可以滚动 */
  .ant-modal-body {
    overflow: hidden !important;
  }
  
  /* 深色模式 */
  .dark-mode {
    /* 背景颜色 */
    background: linear-gradient(135deg, rgba(15, 23, 42, 1), rgba(30, 41, 59, 1)) !important;
    
    /* 文本颜色 */
    color: #e2e8f0 !important;
  }
  
  .dark-mode .glass-effect {
    background: rgba(30, 41, 59, 0.85) !important;
    border-color: #334155 !important;
  }
  
  .dark-mode .header-content {
    background: #0f172a !important;
    border-bottom-color: #334155 !important;
  }
  
  .dark-mode .header-title {
    color: #f8fafc !important;
  }
  
  .dark-mode .header-subtitle {
    color: #94a3b8 !important;
  }
  
  .dark-mode .message-bubble {
    background: rgba(30, 41, 59, 0.98) !important;
    border-color: #334155 !important;
    color: #e2e8f0 !important;
  }
  
  .dark-mode .message-bubble.user {
    background: linear-gradient(135deg, #1e40af, #1e3a8a) !important;
  }
  
  .dark-mode .markdown-code {
    background-color: #1e293b !important;
    border-color: #334155 !important;
  }
  
  .dark-mode .markdown-code pre {
    color: #e2e8f0 !important;
  }
  
  .dark-mode .code-language {
    color: #94a3b8 !important;
  }
  
  .dark-mode .copy-button {
    background: #334155 !important;
    border-color: #475569 !important;
    color: #e2e8f0 !important;
  }
  
  .dark-mode .copy-button:hover {
    border-color: #60a5fa !important;
    color: #60a5fa !important;
    background-color: rgba(96, 165, 250, 0.1) !important;
  }
  
  .dark-mode .markdown-table {
    border-color: #334155 !important;
  }
  
  .dark-mode .markdown-table th {
    background-color: #1e293b !important;
    color: #f8fafc !important;
    border-color: #334155 !important;
  }
  
  .dark-mode .markdown-table td {
    border-color: #334155 !important;
    color: #e2e8f0 !important;
  }
  
  .dark-mode .markdown-table tr:nth-child(even) {
    background-color: #1e293b !important;
  }
  
  /* 深色模式 - Markdown其他元素 */
  .dark-mode .markdown-heading {
    color: #f1f5f9 !important;
  }
  
  .dark-mode .markdown-heading-h1,
  .dark-mode .markdown-heading-h2 {
    border-bottom-color: #334155 !important;
  }
  
  .dark-mode .markdown-heading-h3 {
    color: #e2e8f0 !important;
  }
  
  .dark-mode .markdown-heading-h4 {
    color: #cbd5e1 !important;
  }
  
  .dark-mode .markdown-heading-h5,
  .dark-mode .markdown-heading-h6 {
    color: #94a3b8 !important;
  }
  
  .dark-mode .markdown-paragraph {
    color: #e2e8f0 !important;
  }
  
  .dark-mode .markdown-list-item {
    color: #e2e8f0 !important;
  }
  
  .dark-mode .markdown-quote {
    border-left-color: #60a5fa !important;
    background: linear-gradient(135deg, rgba(96, 165, 250, 0.12) 0%, rgba(147, 51, 234, 0.12) 100% !important;
    color: #cbd5e1 !important;
  }
  
  .dark-mode .markdown-quote .markdown-paragraph {
    color: #cbd5e1 !important;
  }
  
  .dark-mode .markdown-link {
    color: #60a5fa !important;
  }
  
  .dark-mode .markdown-link:hover {
    color: #3b82f6 !important;
    border-bottom-color: #60a5fa !important;
  }
  
  .dark-mode .markdown-strong {
    color: #f1f5f9 !important;
  }
  
  .dark-mode .markdown-emphasis {
    color: #cbd5e1 !important;
  }
  
  .dark-mode .markdown-inline-code {
    background: linear-gradient(135deg, #1e293b 0%, #334155 100%) !important;
    color: #60a5fa !important;
    border-color: #334155 !important;
  }
  
  .dark-mode .markdown-image {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3) !important;
  }
  
  .dark-mode .markdown-image:hover {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4) !important;
  }
  
  .dark-mode .markdown-image-alt {
    color: #64748b !important;
  }
  
  .dark-mode .TextArea {
    background: #1e293b !important;
    border-color: #334155 !important;
    color: #e2e8f0 !important;
  }
  
  .dark-mode .TextArea::placeholder {
    color: #94a3b8 !important;
  }
  
  .dark-mode .Button {
    color: #e2e8f0 !important;
  }
  
  .dark-mode .Button.default {
    background: #334155 !important;
    border-color: #475569 !important;
  }
  
  .dark-mode .Tag {
    background: #334155 !important;
    color: #e2e8f0 !important;
    border-color: #475569 !important;
  }
  
  .dark-mode .Text.secondary {
    color: #94a3b8 !important;
  }
`;

const { Text, Paragraph } = Typography;
const { TextArea } = Input;

// 代码块组件
const CodeBlock = ({ node, inline, className, children, ...props }: any) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (inline) {
    return <code className={className} {...props}>{children}</code>;
  }

  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : 'plaintext';

  return (
    <div className="markdown-code">
      <div className="copy-button" onClick={handleCopy}>
        {copied ? <CheckOutlined style={{ fontSize: 12 }} /> : <CopyOutlined style={{ fontSize: 12 }} />}
        {copied ? ' 已复制' : ' 复制'}
      </div>
      <div className="code-language">{language}</div>
      <pre><code className={className} {...props}>{children}</code></pre>
    </div>
  );
};

// 表格组件
const Table = ({ node, ...props }: any) => {
  return (
    <div style={{ overflowX: 'auto', margin: '12px 0' }}>
      <table className="markdown-table" {...props} />
    </div>
  );
};

// 标题组件
const Heading = ({ level, children, ...props }: any) => {
  const Tag = `h${level}` as keyof JSX.IntrinsicElements;
  const headingClass = `markdown-heading markdown-heading-h${level}`;
  return <Tag className={headingClass} {...props}>{children}</Tag>;
};

// 链接组件
const Link = ({ href, children, ...props }: any) => {
  return (
    <a 
      href={href} 
      target="_blank" 
      rel="noopener noreferrer"
      className="markdown-link"
      {...props}
    >
      {children}
    </a>
  );
};

// 引用组件
const BlockQuote = ({ children, ...props }: any) => {
  return (
    <blockquote className="markdown-quote" {...props}>
      {children}
    </blockquote>
  );
};

// 列表组件
const List = ({ ordered, children, ...props }: any) => {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className={`markdown-list ${ordered ? 'markdown-ordered-list' : 'markdown-unordered-list'}`} {...props}>
      {children}
    </Tag>
  );
};

// 列表项组件
const ListItem = ({ children, ...props }: any) => {
  return <li className="markdown-list-item" {...props}>{children}</li>;
};

// Markdown段落组件（不能叫Paragraph，Ant Design已有）
const MarkdownParagraph = ({ children, ...props }: any) => {
  return <p className="markdown-paragraph" {...props}>{children}</p>;
};

// 强调组件
const Strong = ({ children, ...props }: any) => {
  return <strong className="markdown-strong" {...props}>{children}</strong>;
};

// 斜体组件
const Emphasis = ({ children, ...props }: any) => {
  return <em className="markdown-emphasis" {...props}>{children}</em>;
};

// 删除线组件
const Delete = ({ children, ...props }: any) => {
  return <del className="markdown-delete" {...props}>{children}</del>;
};

// 行内代码组件
const InlineCode = ({ children, ...props }: any) => {
  return <code className="markdown-inline-code" {...props}>{children}</code>;
};

// 图片组件
const Image = ({ src, alt, ...props }: any) => {
  return (
    <div className="markdown-image-wrapper">
      <img src={src} alt={alt} className="markdown-image" {...props} />
      {alt && <span className="markdown-image-alt">{alt}</span>}
    </div>
  );
};

const promptTypeOptions = [
  { label: '模板01', value: '01' },
  { label: '模板02', value: '02' },
  { label: '模板03', value: '03' },
];

const promptTypeLabelMap = promptTypeOptions.reduce<Record<string, string>>((acc, item) => {
  acc[item.value] = item.label;
  return acc;
}, {});

const promptSuggestions = [
  '帮我分析当前分果任务的执行重点',
  '总结一下待处理任务可能的瓶颈',
  '根据当前状态给我一个排产建议',
  '帮我用通俗语言解释这页数据',
];

// 页面路由映射
const pageRoutes: Record<string, string> = {
  "/Login": "登录",
  "/dashboard": "首页",
  "/factory/harvest/orderManage": "规划预测",
  "/factory/harvest/assignment": "任务分配",
  "/factory/harvest/view": "规划查看",
  "/factory/packing/index": "任务管理",
  "/factory/packing/salaryCalculate": "任务分配",
  "/factory/packing/packingManage": "分果打包任务分配",
  "/order/list": "订单列表",
  "/order/detail/:orderId": "订单详情",
  "/order/receive": "收货管理",
  "/order/logistics": "物流管理",
  "/order/inventory": "库存管理",
  "/system": "权限与审计",
  "/staff/list": "人员管理",
  "/cooperation": "合作方管理",
  "/finance/records": "收支记录",
  "/finance/salary": "工资管理",
  "/finance/salary-rules": "薪资规则",
  "/finance/partner-settlement": "合作方结算",
  "/finance/simple-profit-analysis": "盈亏分析",
  "/harvesting-manager/resource-dispatch-tasks": "地块资源调度",
  "/harvesting-manager/report-history": "日报上报",
  "/harvesting-manager/employee/list": "员工管理",
  "/harvesting-manager/resource": "资源管理",
  "/harvesting-manager/exception": "异常管理",
  "/fruit-sorting-factory": "分果厂管理"
};

const metricSuggestions = [
  '统计这段文字的 token 消耗',
  '帮我估算这条回复的 token 数量',
  '分析一段任务描述的 token 长度',
  '计算下面内容的大致 token 占用',
];

// 统一文本清理函数 - 优化语音播报体验
const cleanTextForSpeech = (text: string): string => {
  return text
    // 移除代码块
    .replace(/```[\s\S]*?```/g, '代码已省略。')
    // 移除行内代码
    .replace(/`([^`]*)`/g, '$1')
    // 移除标题标记但保留文字
    .replace(/^#{1,6}\s*/gm, '')
    // 移除加粗/斜体标记但保留文字
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/_(.*?)_/g, '$1')
    // 移除删除线
    .replace(/~~(.*?)~~/g, '$1')
    // 移除引用标记
    .replace(/^>\s?/gm, '')
    // 移除列表标记，替换为顿号
    .replace(/^[-*+]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    // 移除链接，保留文字
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    // 移除图片
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '')
    // 移除HTML标签
    .replace(/<[^>]+>/g, '')
    // 移除表情符号（更全面的范围）
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F000}-\u{1F02F}\u{1F0A0}-\u{1F0FF}\u{1F100}-\u{1F64F}\u{1F910}-\u{1F96B}\u{1F980}-\u{1F9E0}]/gu, '')
    // 移除多余括号内容（如脚注）
    .replace(/\[[\d]+\]/g, '')
    // 换行处理：多个换行转句号，单个换行转逗号
    .replace(/\n{2,}/g, '。')
    .replace(/\n/g, '，')
    // 合并多余标点
    .replace(/[。]{2,}/g, '。')
    .replace(/[，]{2,}/g, '，')
    // 移除多余空格和标点间的空格
    .replace(/\s+/g, ' ')
    .replace(/\s*([。，！？；：])\s*/g, '$1')
    .trim();
};

// 语音播报管理类 - 优化版
class SpeechManager {
  private utterance: SpeechSynthesisUtterance | null = null;
  private isSpeaking = false;
  private textQueue: string[] = [];
  private onSpeakingChange?: (isSpeaking: boolean) => void;
  private isPaused = false;
  private currentText = '';
  private preferredVoice: SpeechSynthesisVoice | null = null;
  private rate = 1.1;  // 稍快语速，更自然
  private pitch = 1.0;
  private volume = 1.0;

  constructor(onSpeakingChange?: (isSpeaking: boolean) => void) {
    this.onSpeakingChange = onSpeakingChange;
    this.initVoice();
  }

  // 初始化：选择最佳中文语音
  private initVoice() {
    const selectVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length === 0) return;

      // 优先级：微软晓晓 > 其他中文女声 > 中文男声 > 任意中文
      const zhVoices = voices.filter(v => v.lang.startsWith('zh'));
      if (zhVoices.length === 0) return;

      // 优先选择本地语音（更流畅）
      const localVoice = zhVoices.find(v => v.localService);
      const msXiaoxiao = zhVoices.find(v => v.name.includes('Xiaoxiao') || v.name.includes('晓晓'));
      const msYunxi = zhVoices.find(v => v.name.includes('Yunxi') || v.name.includes('云希'));
      const femaleVoice = zhVoices.find(v => 
        v.name.includes('female') || v.name.includes('女') || 
        v.name.includes('Xiao') || v.name.includes('Ya')
      );

      this.preferredVoice = localVoice || msXiaoxiao || msYunxi || femaleVoice || zhVoices[0];
      console.log('[SpeechManager] 选择语音:', this.preferredVoice.name);
    };

    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = selectVoice;
    }
    selectVoice();
  }

  // 设置语音
  setVoice(voice: SpeechSynthesisVoice) {
    this.preferredVoice = voice;
  }

  // 设置语速
  setRate(rate: number) {
    this.rate = Math.max(0.5, Math.min(2.0, rate));
  }

  // 设置音调
  setPitch(pitch: number) {
    this.pitch = Math.max(0.5, Math.min(2.0, pitch));
  }

  // 获取可用中文语音列表
  getChineseVoices(): SpeechSynthesisVoice[] {
    return window.speechSynthesis.getVoices().filter(v => v.lang.startsWith('zh'));
  }

  addText(text: string) {
    if (!text.trim()) return;
    const cleanText = cleanTextForSpeech(text);
    if (cleanText.trim()) {
      // 智能分句：按标点分句，但保留标点
      const sentences = this.splitSentences(cleanText);
      for (const s of sentences) {
        if (s.trim()) this.textQueue.push(s.trim());
      }
      this.processQueue();
    }
  }

  // 智能分句：按句号、问号、感叹号、分号分句
  private splitSentences(text: string): string[] {
    const sentences: string[] = [];
    // 按中文标点分句，保留标点
    const parts = text.split(/(?<=[。！？；\n])/g);
    let buffer = '';
    for (const part of parts) {
      buffer += part;
      // 如果buffer足够长（>15字）或遇到句末标点，就分句
      if (buffer.length > 15 || /[。！？；]$/.test(buffer.trim())) {
        if (buffer.trim()) sentences.push(buffer.trim());
        buffer = '';
      }
    }
    // 处理剩余文本
    if (buffer.trim()) sentences.push(buffer.trim());
    return sentences;
  }

  private processQueue() {
    if (this.isSpeaking || this.textQueue.length === 0 || this.isPaused) return;

    this.isSpeaking = true;
    this.onSpeakingChange?.(true);

    // 合并短句减少停顿（最多合并3句或100字）
    let text = '';
    let count = 0;
    while (this.textQueue.length > 0 && count < 3 && text.length < 100) {
      text += this.textQueue.shift()!;
      count++;
    }
    this.currentText = text;

    if ('speechSynthesis' in window) {
      this.utterance = new SpeechSynthesisUtterance(text);
      this.utterance.lang = 'zh-CN';
      this.utterance.rate = this.rate;
      this.utterance.pitch = this.pitch;
      this.utterance.volume = this.volume;

      // 设置语音
      if (this.preferredVoice) {
        this.utterance.voice = this.preferredVoice;
      }

      this.utterance.onend = () => {
        this.isSpeaking = false;
        this.onSpeakingChange?.(false);
        // 减少句间停顿：立即处理下一句
        if (this.textQueue.length > 0 && !this.isPaused) {
          this.processQueue();
        }
      };

      this.utterance.onerror = (e) => {
        if (e.error !== 'interrupted') {
          console.warn('[SpeechManager] 播报错误:', e.error);
        }
        this.isSpeaking = false;
        this.onSpeakingChange?.(false);
        // 出错后继续处理队列
        if (this.textQueue.length > 0 && !this.isPaused) {
          setTimeout(() => this.processQueue(), 100);
        }
      };

      window.speechSynthesis.cancel();
      // 短延迟确保cancel完成
      setTimeout(() => {
        window.speechSynthesis.speak(this.utterance!);
      }, 20);
    } else {
      this.isSpeaking = false;
      this.onSpeakingChange?.(false);
    }
  }

  stop() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isSpeaking = false;
    this.textQueue = [];
    this.isPaused = false;
    this.currentText = '';
    this.onSpeakingChange?.(false);
  }

  pause() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.pause();
    }
    this.isPaused = true;
  }

  resume() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.resume();
    }
    this.isPaused = false;
    if (this.textQueue.length > 0 && !this.isSpeaking) {
      this.processQueue();
    }
  }

  clearQueue() {
    this.textQueue = [];
  }

  getSpeaking(): boolean {
    return this.isSpeaking;
  }

  // 获取当前播报文本
  getCurrentText(): string {
    return this.currentText;
  }
}

// 智能体WebSocket管理器
class AgentWebSocketManager {
  private ws: WebSocket | null = null;
  private isConnected = false;
  private isConnecting = false;
  private isManuallyClosed = false;
  private onMessage?: (message: string) => void;
  private onError?: (error: Error) => void;
  private onClose?: () => void;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 0;  // 🔧 不重连，直接用HTTP API作为备份
  private reconnectDelay = 3000;
  private endpoint: string = '/llm/rag';
  private reconnectTimer: NodeJS.Timeout | null = null;

  constructor(
    onMessage?: (message: string) => void,
    onError?: (error: Error) => void,
    onClose?: () => void
  ) {
    this.onMessage = onMessage;
    this.onError = onError;
    this.onClose = onClose;
  }

  connect(endpoint: string = '/llm/rag') {
    if (this.isConnected || this.isConnecting) {
      console.log('智能体WebSocket已经连接或正在连接');
      return;
    }

    // 如果已经手动关闭，不再重连
    if (this.isManuallyClosed) {
      console.log('智能体WebSocket已手动关闭，不再连接');
      return;
    }

    // 如果已经重连失败达到最大次数，不再重连
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('智能体WebSocket已达到最大重连次数(' + this.maxReconnectAttempts + ')，不进行重连');
      this.isManuallyClosed = true;
      return;
    }

    this.isConnecting = true;
    this.endpoint = endpoint;
    // 智能体WebSocket连接地址
    const WS_BASE_URL = window.__AI_SERVICE_WS_URL__ || 'ws://10.255.136.3:5008';
    const wsUrl = `${WS_BASE_URL}${endpoint}`;
    console.log('尝试连接智能体WebSocket:', wsUrl);

    const timeoutId = setTimeout(() => {
      console.error('智能体WebSocket连接超时');
      this.isConnecting = false;
      this.cleanup();
    }, 10000);

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('智能体WebSocket连接成功');
        clearTimeout(timeoutId);
        this.isConnected = true;
        this.isConnecting = false;
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event) => {
        const message = event.data;
        console.log('智能体WebSocket消息:', message);
        this.onMessage?.(message);
      };

      this.ws.onerror = (error) => {
        console.error('智能体WebSocket错误:', error);
        clearTimeout(timeoutId); // 清除超时定时器
        this.onError?.(error as unknown as Error);
        // 错误时不触发重连，由onclose处理
      };

      this.ws.onclose = (event) => {
        console.log('智能体WebSocket连接关闭:', event.code, event.reason);
        clearTimeout(timeoutId);
        this.isConnected = false;
        this.isConnecting = false;
        this.onClose?.();
        this.cleanup();

        if (!this.isManuallyClosed) {
          this.attemptReconnect();
        } else {
          console.log('智能体WebSocket已手动关闭，不进行重连');
        }
      };
    } catch (error) {
      console.error('创建WebSocket失败:', error);
      clearTimeout(timeoutId);
      this.isConnecting = false;
      this.cleanup();
    }
  }

  private cleanup() {
    this.isConnected = false;
  }

  private attemptReconnect() {
    if (this.isManuallyClosed) {
      console.log('智能体WebSocket重连被阻止：已手动关闭');
      return;
    }

    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('智能体WebSocket已达到最大重连次数，停止重连');
      this.isManuallyClosed = true;
      return;
    }

    this.reconnectAttempts++;
    console.log(`尝试重连智能体WebSocket (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

    // 清除之前的重连定时器，防止多个定时器并发
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.isManuallyClosed) {
        console.log('智能体WebSocket重连被取消：已手动关闭');
        return;
      }
      this.connect(this.endpoint);
    }, this.reconnectDelay);
  }

  reset() {
    console.log('重置智能体WebSocket状态');
    this.isManuallyClosed = false;
    this.isConnecting = false;
    this.reconnectAttempts = 0;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  disconnect() {
    console.log('手动断开智能体WebSocket连接');
    this.isManuallyClosed = true;
    this.isConnecting = false;
    this.reconnectAttempts = 0;

    if (this.ws) {
      try {
        this.ws.onopen = null;
        this.ws.onmessage = null;
        this.ws.onerror = null;
        this.ws.onclose = null;
        this.ws.close(1000, 'Manual disconnect');
      } catch (error) {
        console.error('关闭WebSocket失败:', error);
      }
      this.ws = null;
    }
    this.isConnected = false;
  }

  // 强制关闭并清理（用于组件卸载时）
  forceDisconnect() {
    console.log('强制断开智能体WebSocket连接');
    this.isManuallyClosed = true;
    this.isConnecting = false;
    this.reconnectAttempts = this.maxReconnectAttempts;

    if (this.ws) {
      try {
        this.ws.onopen = null;
        this.ws.onmessage = null;
        this.ws.onerror = null;
        // 保留 onclose，让关闭事件正常触发，确保服务器端释放连接
        this.ws.close(1000, 'Force disconnect');
      } catch (error) {
        console.error('强制关闭WebSocket失败:', error);
      }
      this.ws = null;
    }
    this.isConnected = false;
  }

  send(message: string | object) {
    if (this.isConnected && this.ws) {
      try {
        const sendData = typeof message === 'object' ? JSON.stringify(message) : message;
        this.ws.send(sendData);
        return true;
      } catch (error) {
        console.error('发送消息失败:', error);
        this.onError?.(error as Error);
        return false;
      }
    }
    return false;
  }

  getIsConnected(): boolean {
    return this.isConnected;
  }
}

// 唤醒词检测管理类
class WakeWordManager {
  private recognition: SpeechRecognition | null = null;
  private isActive = false;
  private wakeWords = ['果果', '小果', 'guoguo', 'xiaoguo'];
  private onWakeWordDetected?: () => void;
  private lastDetectionTime = 0;
  private readonly COOLDOWN_TIME = 3000; // 3秒冷却时间，减少延迟
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;

  constructor(onWakeWordDetected?: () => void) {
    this.onWakeWordDetected = onWakeWordDetected;
  }

  async start() {
    if (this.isActive) {
      console.log('唤醒检测已经在运行');
      return;
    }

    // 检查浏览器是否支持 Web Speech API
    if (!('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      console.warn('浏览器不支持 Web Speech API，无法进行唤醒词检测');
      return;
    }

    try {
      // 提前获取麦克风权限，减少首次唤醒的延迟
      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.recognition!.continuous = true;
      this.recognition!.interimResults = true;
      this.recognition!.lang = 'zh-CN';
      this.recognition!.maxAlternatives = 2; // 增加备选结果数量，提高准确性
      this.recognition!.interimResults = true; // 启用中间结果，提高响应速度

      this.recognition!.onresult = (event) => {
        const now = Date.now();
        // 冷却时间内不重复触发
        if (now - this.lastDetectionTime < this.COOLDOWN_TIME) {
          return;
        }

        for (let i = event.resultIndex; i < event.results.length; i++) {
          // 检查所有备选结果
          for (let j = 0; j < event.results[i].length; j++) {
            const transcript = event.results[i][j].transcript.toLowerCase().trim();
            console.log('唤醒词检测:', transcript, '置信度:', event.results[i][j].confidence);

            // 只在最终结果且置信度较高时触发
            if (event.results[i].isFinal && event.results[i][j].confidence > 0.7) {
              const detected = this.wakeWords.some(word => transcript.includes(word.toLowerCase()));
              if (detected) {
                console.log('🎤 检测到唤醒词:', transcript);
                this.lastDetectionTime = now;
                this.onWakeWordDetected?.();
                break;
              }
            }
          }
        }
      };

      this.recognition!.onerror = (event) => {
        console.error('[WakeWordManager] 唤醒词检测错误:', event.error);
        
        // 错误处理：如果是权限错误，立即停止所有活动
        if (event.error === 'not-allowed') {
          console.warn('[WakeWordManager] ⚠️ 麦克风权限被拒绝，停止唤醒词检测');
          this.isActive = false; // 停止激活状态
          // 停止识别
          if (this.recognition) {
            try {
              this.recognition.abort();
            } catch (e) {
              // 忽略停止错误
            }
          }
          return;
        }
        
        // 其他错误也停止激活状态
        if (event.error !== 'no-speech') {
          console.warn('[WakeWordManager] 识别错误，停止唤醒词检测:', event.error);
          this.isActive = false;
        }
      };

      this.recognition!.onend = () => {
        console.log('[WakeWordManager] 识别结束');
        
        // 自动重启以保持持续监听（仅在激活状态下）
        if (this.isActive && this.recognition) {
          setTimeout(() => {
            // 再次检查激活状态
            if (this.isActive && this.recognition) {
              try {
      this.recognition?.start();
              } catch (error) {
                console.error('[WakeWordManager] 重启失败:', error);
                this.isActive = false;
              }
            }
          }, 100);
        }
      };

      this.recognition?.start();
      this.isActive = true;
      console.log('[WakeWordManager] 浏览器唤醒检测已启动，监听词: 小果、果果');
    } catch (error) {
      console.error('[WakeWordManager] 启动唤醒词检测失败:', error);
      // 不再自动请求权限，避免无限循环
      this.isActive = false;
    }
  }

  private async requestPermission() {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log('[WakeWordManager] 麦克风权限已获取');
      if (this.isActive) {
        this.start();
      }
    } catch (error) {
      console.error('[WakeWordManager] 获取麦克风权限失败:', error);
      this.isActive = false; // 停止激活状态
    }
  }

  stop() {
    this.isActive = false; // 先设置为 false，防止 onend 重启
    
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // 忽略停止错误
      }
      this.recognition = null;
    }
    
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }
    
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.isActive = false;
    console.log('浏览器唤醒检测已停止');
  }

  getIsActive(): boolean {
    return this.isActive;
  }
}

// 语音识别管理类
class ASRManager {
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private stream: MediaStream | null = null;
  private isConnected = false;
  private isRecording = false;
  private ws: WebSocket | null = null;
  private interimText = '';
  private finalText = '';
  private onInterimResult?: (text: string) => void;
  private onFinalResult?: (text: string) => void;
  private onVolumeChange?: (volume: number) => void;
  private silenceTimer: NodeJS.Timeout | null = null;
  private readonly SILENCE_TIMEOUT = 2000; // 2秒静默超时，减少等待时间
  private isFinalResultSubmitted = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 2;

  constructor(
    onInterimResult?: (text: string) => void,
    onFinalResult?: (text: string) => void,
    onVolumeChange?: (volume: number) => void
  ) {
    this.onInterimResult = onInterimResult;
    this.onFinalResult = onFinalResult;
    this.onVolumeChange = onVolumeChange;
  }

  // 启动ASR服务
  async startASR(): Promise<void> {
    if (this.isConnected) {
      console.log('ASR已经连接');
      return;
    }

    // 检查浏览器是否支持 getUserMedia
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('浏览器不支持麦克风访问');
    }

    try {
      // 请求麦克风权限，配置更优的音频参数
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      // 根据文档修改为正确的ASR服务地址
      const WS_BASE_URL = window.__AI_SERVICE_WS_URL__ || 'ws://10.255.136.3:5008';
      const wsUrl = `${WS_BASE_URL}/stt/input`;
      console.log('尝试连接ASR WebSocket:', wsUrl);

      // 添加连接超时处理
      const timeoutId = setTimeout(() => {
        console.error('ASR WebSocket 连接超时');
        this.stopASR();
        this.attemptReconnect();
      }, 8000); // 8秒超时，减少等待时间

      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('ASR WebSocket 连接成功');
        clearTimeout(timeoutId); // 清除超时定时器
        this.startAudioCapture();
        this.isConnected = true;
        this.reconnectAttempts = 0; // 重置重连次数
      };

      // 修复：处理纯文本响应，不是JSON
      this.ws.onmessage = (event) => {
        try {
          const text = event.data;
          console.log('ASR原始消息:', text, '类型:', typeof text, '长度:', text?.length);

          // 结束标记
          if (text === 'END') {
            console.log('ASR识别结束');
            if (this.interimText && !this.isFinalResultSubmitted) {
              console.log('提交最终结果:', this.interimText);
              this.onFinalResult?.(this.interimText);
              this.interimText = '';
              this.isFinalResultSubmitted = true;
            }
            return;
          }

          // 句子结束标记
          if (text === 'SENTENCE_END') {
            console.log('ASR句子结束');
            if (this.interimText && !this.isFinalResultSubmitted) {
              console.log('提交最终结果:', this.interimText);
              this.onFinalResult?.(this.interimText);
              this.interimText = '';
              this.isFinalResultSubmitted = true;
            }
            return;
          }

          // 普通识别结果
          if (text && text.trim()) {
            console.log('ASR中间结果:', text);
            this.interimText = text;
            this.onInterimResult?.(text);

            // 重置静默计时器
            this.resetSilenceTimer();
          }
        } catch (error) {
          console.error('处理ASR消息失败:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('ASR WebSocket 错误:', error);
        clearTimeout(timeoutId); // 清除超时定时器
        this.stopASR();
        this.attemptReconnect();
      };

      this.ws.onclose = (event) => {
        console.log('ASR WebSocket 连接关闭:', event.code, event.reason);
        clearTimeout(timeoutId); // 清除超时定时器
        this.isConnected = false;
        
        // 只有在非手动关闭的情况下才尝试重连
        // 并且重连次数未超过限制
        if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.attemptReconnect();
        } else {
          this.stopASR();
        }
      };
    } catch (error) {
      console.error('启动ASR服务失败:', error);
      throw error;
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('ASR服务重连失败，已达到最大尝试次数');
      return;
    }

    this.reconnectAttempts++;
    console.log(`尝试重连ASR服务 (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

    setTimeout(() => {
      // 再次检查重连次数，防止在延迟期间超过限制
      if (this.reconnectAttempts <= this.maxReconnectAttempts) {
        this.startASR().catch(console.error);
      }
    }, 1000 * this.reconnectAttempts); // 指数退避
  }

  // 停止ASR服务
  async stopASR() {
    // 清除静默计时器
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }

    this.isConnected = false;
    this.isRecording = false;

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      // 直接关闭连接
      this.ws.close();
    }

    if (this.processor) {
      this.processor.disconnect();
    }
    if (this.source) {
      this.source.disconnect();
    }
    if (this.audioContext) {
      try {
        await this.audioContext.close();
      } catch (error) {
        console.error('关闭音频上下文失败:', error);
      }
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }

    this.mediaRecorder = null;
    this.audioContext = null;
    this.source = null;
    this.processor = null;
    this.stream = null;
    this.ws = null;
    this.interimText = '';
    console.log('ASR服务已停止');
  }

  private startAudioCapture() {
    if (!this.stream) return;

    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        sampleRate: 16000,
      });

      this.source = this.audioContext.createMediaStreamSource(this.stream);
      this.processor = this.audioContext.createScriptProcessor(2048, 1, 1); // 更小的缓冲区，减少延迟

      let lastVolumeTime = 0;

      this.processor.onaudioprocess = (event) => {
        if (!this.isConnected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;

        const inputData = event.inputBuffer.getChannelData(0);

        let volume = 0;
        let maxAmplitude = 0;
        for (let i = 0; i < inputData.length; i++) {
          const absValue = Math.abs(inputData[i]);
          volume += absValue;
          maxAmplitude = Math.max(maxAmplitude, absValue);
        }
        volume = volume / inputData.length;

        // 检查音频数据是否有效
        // console.log('音频振幅:', maxAmplitude, '平均音量:', volume); // 如果接近0，说明没声音

        const now = Date.now();
        if (now - lastVolumeTime > 100) {
          lastVolumeTime = now;
          this.onVolumeChange?.(Math.min(volume * 100, 100));

          // 检测静默
          if (volume < 0.01) {
            // 低音量，可能是静默
            this.checkSilence();
          } else {
            // 有声音，重置静默计时器
            this.resetSilenceTimer();
          }
        }

        // 只有在录音状态下才发送音频数据
        if (this.isRecording) {
          try {
            const pcm16 = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) {
              let s = Math.max(-1, Math.min(1, inputData[i]));
              s = s < 0 ? s * 0x8000 : s * 0x7FFF;
              pcm16[i] = s;
            }

            // 直接发送二进制数据
            this.ws.send(pcm16.buffer);
          } catch (error) {
            console.error('发送音频数据失败:', error);
          }
        }
      };

      this.source.connect(this.processor);
      this.processor.connect(this.audioContext.destination);
    } catch (error) {
      console.error('启动音频捕获失败:', error);
    }
  }

  // 开始录音
  startRecording() {
    this.isRecording = true;
    this.isFinalResultSubmitted = false;
    // 启动静默检测
    this.resetSilenceTimer();
  }

  // 停止录音
  stopRecording() {
    this.isRecording = false;
    // 清除静默计时器
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
  }

  // 重置静默计时器
  private resetSilenceTimer() {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
    }
    this.silenceTimer = setTimeout(() => {
      this.handleSilenceTimeout();
    }, this.SILENCE_TIMEOUT);
  }

  // 检查静默
  private checkSilence() {
    // 静默检测已在onaudioprocess中处理
  }

  // 处理静默超时
  private handleSilenceTimeout() {
    if (this.isRecording && this.interimText && !this.isFinalResultSubmitted) {
      console.log('静默超时，提交最终结果:', this.interimText);
      this.onFinalResult?.(this.interimText);
      this.interimText = '';
      this.isFinalResultSubmitted = true;
      this.stopRecording();

      // 说好的
      try {
        const utterance = new SpeechSynthesisUtterance('好的');
        utterance.lang = 'zh-CN';
        utterance.rate = 1.1;
        window.speechSynthesis.speak(utterance);
      } catch (error) {
        console.error('播放提示音失败:', error);
      }
    }
  }

  getIsConnected(): boolean {
    return this.isConnected;
  }

  getIsRecording(): boolean {
    return this.isRecording;
  }
}

// 消息类型
interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

// 全局状态管理
let openState: boolean = false;
let setOpenState: ((open: boolean) => void) | null = null;

// 全局方法，用于从外部控制弹窗
window.openAIAssistant = () => {
  if (setOpenState) {
    setOpenState(true);
  }
};

const AIAssistantFloat: React.FC = () => {
  const { message } = App.useApp();

  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'prompt' | 'metric' | 'analysis'>('prompt');

  // 同步全局状态
  useEffect(() => {
    openState = open;
    setOpenState = setOpen;
  }, [open, setOpen]);
  const [quickMode, setQuickMode] = useState<boolean>(false);
  const [promptType, setPromptType] = useState<string>('01');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streamingMessage, setStreamingMessage] = useState<string>('');
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingVolume, setRecordingVolume] = useState<number>(0);
  const [interimText, setInterimText] = useState<string>('');
  const [actionCompleted, setActionCompleted] = useState<boolean>(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [showBreathingLight, setShowBreathingLight] = useState<boolean>(false);
  const [isVoiceWakeUp, setIsVoiceWakeUp] = useState<boolean>(false); // 标记是否为语音唤醒
  
  // 语音设置
  const [speechRate, setSpeechRate] = useState<number>(1.1);
  const [speechPitch, setSpeechPitch] = useState<number>(1.0);
  const [voiceSettingsOpen, setVoiceSettingsOpen] = useState<boolean>(false);

  // 超时计时器引用
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const speechManagerRef = useRef<SpeechManager | null>(null);
  const asrManagerRef = useRef<ASRManager | null>(null);
  const wakeWordManagerRef = useRef<WakeWordManager | null>(null);
  const agentWebSocketRef = useRef<AgentWebSocketManager | null>(null);
  const currentFullMessageRef = useRef<string>('');
  const noVoiceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isStoppingRef = useRef<boolean>(false);
  const NO_VOICE_TIMEOUT = 10000; // 10秒无语音自动关闭

  // TTS 调用相关
  const lastTTSTextRef = useRef<string>('');
  const isTTSCallingRef = useRef<boolean>(false);
  const pendingTTSTextRef = useRef<string>('');

  const suggestions = useMemo(
    () => (mode === 'prompt' ? promptSuggestions : metricSuggestions),
    [mode],
  );

  // 初始化
  useEffect(() => {
    speechManagerRef.current = new SpeechManager((speaking) => {
      setIsSpeaking(speaking);
    });
    speechManagerRef.current.setRate(speechRate);
    speechManagerRef.current.setPitch(speechPitch);

    // 初始化ASR
    asrManagerRef.current = new ASRManager(
      (interim) => {
        setInterimText(interim);
        setInput(interim);
        // 重置无语音计时器
        resetNoVoiceTimer();
      },
      (finalText) => {
        setInterimText('');
        setInput(finalText);
        // 清除无语音计时器
        clearNoVoiceTimer();
        // 检查是否是错误信息
        if (finalText.includes('语音识别服务未启动')) {
          setIsRecording(false);
          setRecordingVolume(0);
          message.error(finalText);
        } else if (finalText.trim()) {
          // 处理用户的语音输入
          console.log('处理最终识别结果:', finalText);
          // 停止录音
          stopVoiceRecognition();
          // 自动发送消息
          void sendQuestionConcurrent(finalText);
        }
      },
      (volume) => {
        setRecordingVolume(volume);
        // 有音量时重置无语音计时器
        if (volume > 10) {
          resetNoVoiceTimer();
        }
      }
    );

    // 初始化唤醒词管理器（但不立即启动）
    wakeWordManagerRef.current = new WakeWordManager(() => {
      // 语音唤醒回调 - 检测到"果果"或"小果"时触发
      console.log('🎤 语音唤醒被触发！');

      // 标记为语音唤醒
      setIsVoiceWakeUp(true);

      // 显示呼吸灯
      setShowBreathingLight(true);

      // 播放提示音或语音反馈
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance('我在');
        utterance.lang = 'zh-CN';
        utterance.rate = 1.0;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      }

      if (!open) {
        // 场景1：对话框关闭时
        console.log('场景1：对话框关闭时');

        // 自动打开智能体弹窗
        setOpen(true);

        // 延迟一下，等待弹窗打开，然后启动ASR并开始录音
        setTimeout(() => {
          // 启动ASR
          startVoiceRecognition();
        }, 500);
      } else {
        // 场景3：对话框打开时
        console.log('场景3：对话框打开时');

        // 显示光球（对话框保持打开）
        setShowBreathingLight(true);
        // 复用现有ASR连接，开始录音
        startVoiceRecognition();
      }
    });

    // 初始化智能体WebSocket管理器
    agentWebSocketRef.current = new AgentWebSocketManager(
      (message) => {
        console.log('收到智能体消息:', message);
        // 处理智能体消息
      },
      (error) => {
        console.error('智能体WebSocket错误:', error);
        // 不显示错误消息，避免干扰用户
      },
      () => {
        console.log('智能体WebSocket已关闭');
      }
    );

    // 启动唤醒词检测（使用浏览器 Web Speech API，本地处理，不占服务器资源）
    wakeWordManagerRef.current?.start();
    console.log('🎤 语音唤醒已启动，说"小果"或"果果"唤醒助手');

    return () => {
      speechManagerRef.current?.stop();
      asrManagerRef.current?.stopASR();
      wakeWordManagerRef.current?.stop();
      agentWebSocketRef.current?.disconnect();
      clearNoVoiceTimer();
    };
  }, []);

  // 监听弹窗打开/关闭
  useEffect(() => {
    if (open) {
      // 🔧 优化：弹窗打开时不自动连接WebSocket

      // 只在用户真正发送消息时才连接

      // 这样可以避免服务器没开时的连接失败和不断重连

      agentWebSocketRef.current?.reset();
      
      // 如果不是语音唤醒，重置标记
      if (!isVoiceWakeUp) {
        setIsVoiceWakeUp(false);
      }
    } else {
      // 关闭弹窗时强制断开智能体WebSocket
      agentWebSocketRef.current?.forceDisconnect();
      // 停止ASR服务
      asrManagerRef.current?.stopASR();
      setIsRecording(false);
      setRecordingVolume(0);
      // 清除无语音计时器
      clearNoVoiceTimer();
      // 重置语音唤醒标记
      setIsVoiceWakeUp(false);
      // 清除超时计时器
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      // 恢复唤醒词检测（重新开始监听"小果"、"果果"）
      wakeWordManagerRef.current?.start();
    }
  }, [open]);

  // 同步语音设置
  useEffect(() => {
    if (speechManagerRef.current) {
      speechManagerRef.current.setRate(speechRate);
      speechManagerRef.current.setPitch(speechPitch);
    }
  }, [speechRate, speechPitch]);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingMessage]);

  const nowStr = () => new Date().toLocaleTimeString('zh-CN', { hour12: false });

  // 调用 TTS 接口
  const callTTS = async (textToSpeak: string, isFinal: boolean = false) => {
    const filteredText = cleanTextForSpeech(textToSpeak);
    if (!filteredText.trim()) return;
    if (!isFinal && filteredText === lastTTSTextRef.current) return;

    if (isTTSCallingRef.current) {
      pendingTTSTextRef.current = filteredText;
      return;
    }

    lastTTSTextRef.current = filteredText;
    isTTSCallingRef.current = true;

    const maxRetries = 2;
    let retryCount = 0;

    const tryTTS = async () => {
      try {
        console.log('TTS 调用:', filteredText.substring(0, 50));
        await aiApi.tts(filteredText, 1);
      } catch (e) {
        retryCount++;
        if (retryCount < maxRetries) {
          console.warn(`TTS调用失败，重试 ${retryCount}/${maxRetries}...`);
          await new Promise(r => setTimeout(r, 500));
          await tryTTS();
        } else {
          console.error('TTS接口调用失败（已重试）：', e);
          // 降级：使用浏览器TTS（SpeechManager已在流式播报中使用）
        }
      }
    };

    try {
      await tryTTS();
    } finally {
      isTTSCallingRef.current = false;
      if (pendingTTSTextRef.current && pendingTTSTextRef.current !== lastTTSTextRef.current) {
        const nextText = pendingTTSTextRef.current;
        pendingTTSTextRef.current = '';
        callTTS(nextText, isFinal);
      }
    }
  };

  // 立即调用 TTS
  const scheduleTTS = (text: string) => {
    if (text.length > 30) {
      callTTS(text);
    }
  };

  // 处理流式文本
  const handleStreamChunk = (chunk: string) => {
    setStreamingMessage(prev => {
      const newText = prev + chunk;

      if (autoSpeak && speechManagerRef.current) {
        const cleanChunk = cleanTextForSpeech(chunk);
        if (cleanChunk.trim()) {
          const sentences = cleanChunk.split(/(?<=[。！？；\n])/g);
          for (const sentence of sentences) {
            if (sentence.trim()) {
              speechManagerRef.current!.addText(sentence);
            }
          }
        }
      }

      return newText;
    });
  };

  // 清除无语音计时器
  const clearNoVoiceTimer = () => {
    if (noVoiceTimerRef.current) {
      clearTimeout(noVoiceTimerRef.current);
      noVoiceTimerRef.current = null;
    }
  };

  // 重置无语音计时器
  const resetNoVoiceTimer = () => {
    clearNoVoiceTimer();
    noVoiceTimerRef.current = setTimeout(() => {
      console.log('10秒无语音，自动关闭ASR');
      stopVoiceRecognition();
    }, NO_VOICE_TIMEOUT);
  };

  // 开始语音识别
  const startVoiceRecognition = async () => {
    try {
      // 停止浏览器唤醒检测（互斥）
      wakeWordManagerRef.current?.stop();

      // 确保ASR已启动
      await asrManagerRef.current?.startASR();

      // 开始录音
      asrManagerRef.current?.startRecording();
      setIsRecording(true);
      message.info('开始录音，请说话...');

      // 启动无语音计时器
      resetNoVoiceTimer();

    } catch (error) {
      console.error('启动语音识别失败:', error);
      message.error('无法访问麦克风，请检查权限设置');
      setShowBreathingLight(false);
      // 重新启动浏览器唤醒检测
      wakeWordManagerRef.current?.start();
    }
  };

  // 停止语音识别
  const stopVoiceRecognition = async () => {
    // 防止重复调用
    if (isStoppingRef.current) {
      return;
    }

    isStoppingRef.current = true;

    try {
      // 停止录音
      asrManagerRef.current?.stopRecording();
      setIsRecording(false);
      setRecordingVolume(0);
      setShowBreathingLight(false);

      // 清除无语音计时器
      clearNoVoiceTimer();

      // 停止ASR服务
      await asrManagerRef.current?.stopASR();

      // 重新启动浏览器唤醒检测
      wakeWordManagerRef.current?.start();

      message.info('录音结束');
    } catch (error) {
      console.error('停止语音识别失败:', error);
    } finally {
      isStoppingRef.current = false;
    }
  };

  // 页面跳转处理函数
  const handlePageNavigation = (text: string): boolean => {
    // 检测跳转指令
    const lowerText = text.toLowerCase();
    if (lowerText.includes('跳转') || lowerText.includes('打开') || lowerText.includes('进入')) {
      // 遍历页面路由映射
      for (const [path, name] of Object.entries(pageRoutes)) {
        const nameLower = name.toLowerCase();
        if (lowerText.includes(nameLower)) {
          // 执行页面跳转
          console.log(`跳转到页面: ${name} (${path})`);

          // 播放"好的"反馈
          if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance('好的');
            utterance.lang = 'zh-CN';
            utterance.rate = 1.0;
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
          }

          // 延迟执行页面跳转，让用户听到反馈
          setTimeout(() => {
            window.location.href = path;
          }, 500);

          // 关闭ASR和隐藏光球（不等待完成）
          stopVoiceRecognition().catch(console.error);

          // 标记操作完成
          setActionCompleted(true);

          return true;
        }
      }
    }
    return false;
  };

  // 弹窗不再自动关闭，由用户手动控制关闭
  // 保留空函数以避免其他地方调用时报错
  const startTimeoutTimer = () => {
    console.log('弹窗自动关闭已禁用，由用户手动控制');
  };

  const resetTimeoutTimer = () => {
    // 弹窗不再自动关闭
  };

  // 检测是否需要进行数据分析
  const needsDataAnalysis = (text: string): boolean => {
    const analysisKeywords = [
      '分析', '统计', '数据', '趋势', '总结', '报告',
      '图表', '可视化', '对比', '比较', '评估',
      '诊断', '问题', '建议', '优化', '改进'
    ];
    const lowerText = text.toLowerCase();
    return analysisKeywords.some(keyword => lowerText.includes(keyword));
  };

  // 执行数据分析
  const performDataAnalysis = async (question: string) => {
    console.log('🔍 [数据分析] 开始执行，问题:', question);
    
    try {
      // 1. 获取当前页面数据
      message.loading({ content: '正在获取页面数据...', key: 'analysis' });
      const pageData = await resolveCurrentPageData();
      
      console.log('🔍 [数据分析] 页面数据获取结果:', {
        tables: pageData.tables?.length || 0,
        totalRows: pageData.totalRows || 0,
        notes: pageData.notes,
        source: pageData.source,
      });
      
      if (!pageData.tables || pageData.tables.length === 0) {
        message.error({ content: '当前页面没有可分析的数据，请在有数据表格的页面使用此功能', key: 'analysis' });
        return false;
      }
      
      message.loading({ content: `已获取 ${pageData.tables.length} 个数据集，共 ${pageData.totalRows} 条数据，正在生成分析文件...`, key: 'analysis' });
      
      // 2. 生成Excel文件
      const workbookFile = pageData.analysisFile || buildAnalysisUploadWorkbookFile(pageData);
      console.log('🔍 [数据分析] Excel文件生成成功:', {
        name: workbookFile.name,
        size: workbookFile.size,
        type: workbookFile.type,
      });
      
      // 3. 获取用户ID
      const userId = getAnalysisUserId();
      console.log('🔍 [数据分析] 用户ID:', userId);
      
      // 4. 上传文件到AI分析服务
      message.loading({ content: '正在上传数据到AI服务...', key: 'analysis' });
      const uploadResult = await uploadAnalysisWorkbook(workbookFile, userId, pageData);
      console.log('🔍 [数据分析] 文件上传成功:', uploadResult);
      
      // 5. 建立WebSocket连接进行流式分析
      message.loading({ content: 'AI正在分析数据，请稍候...', key: 'analysis' });
      
      return new Promise<boolean>((resolve, reject) => {
        let fullResponse = '';
        
        console.log('🔍 [数据分析] 调用 connectAnalysisStream，用户问题:', question);
        
        const disconnect = connectAnalysisStream({
          userId,
          userText: question,
          onChunk: (fullText, chunkText) => {
            console.log('🔍 [数据分析] 收到增量数据:', {
              chunkLength: chunkText.length,
              totalLength: fullText.length,
            });
            fullResponse = fullText;
            setStreamingMessage(fullText);
            
            // 语音播报
            if (autoSpeak && speechManagerRef.current && chunkText.trim()) {
              const cleanChunk = cleanTextForSpeech(chunkText);
              if (cleanChunk.trim()) {
                speechManagerRef.current.addText(cleanChunk);
              }
            }
          },
          onFinish: (finalText) => {
            console.log('🔍 [数据分析] 分析完成，最终文本长度:', finalText?.length || 0);
            message.success({ content: '数据分析完成', key: 'analysis' });
            
            // 添加完整的AI回复
            const aiMsg: ChatMessage = {
              role: 'assistant',
              content: finalText || '分析完成',
              timestamp: nowStr(),
            };
            setMessages(prev => [...prev, aiMsg]);
            setStreamingMessage('');
            setLoading(false);
            
            resolve(true);
          },
          onError: (error) => {
            console.error('🔍 [数据分析] 错误:', error);
            message.error({ content: error.message || '数据分析失败', key: 'analysis' });
            setLoading(false);
            reject(error);
          },
        });
        
        console.log('🔍 [数据分析] WebSocket 已连接，等待响应...');
      });
      
    } catch (error: any) {
      console.error('🔍 [数据分析] 整体流程失败:', error);
      message.error({ content: error.message || '数据分析失败', key: 'analysis' });
      setLoading(false);
      return false;
    }
  };

  // 发送消息
  const sendQuestionConcurrent = async (question: string) => {
    const text = question.trim();
    if (!text) {
      message.warning('请输入要提问的内容');
      return;
    }

    // 重置超时计时器
    resetTimeoutTimer();

    // 检查是否是页面跳转指令
    if (handlePageNavigation(text)) {
      // 记录用户消息
      const userMsg: ChatMessage = {
        role: 'user',
        content: text,
        timestamp: nowStr(),
      };

      // 记录系统回复
      const systemMsg: ChatMessage = {
        role: 'assistant',
        content: `正在跳转到您请求的页面...`,
        timestamp: nowStr(),
      };

      setMessages(prev => [...prev, userMsg, systemMsg]);
      setInput('');
      return;
    }

    // 检查是否需要进行数据分析
    if (needsDataAnalysis(text)) {
      console.log('🔍 检测到数据分析请求');
      setLoading(true);
      
      const userMsg: ChatMessage = {
        role: 'user',
        content: text,
        timestamp: nowStr(),
      };
      setMessages(prev => [...prev, userMsg]);
      setInput('');
      setStreamingMessage('');
      
      // 执行数据分析
      const success = await performDataAnalysis(text);
      if (!success) {
        setLoading(false);
      }
      return;
    }

    // 播放"好的"反馈
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance('好的');
      utterance.lang = 'zh-CN';
      utterance.rate = 1.0;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }

    currentFullMessageRef.current = '';
    lastTTSTextRef.current = '';
    pendingTTSTextRef.current = '';

    const userMsg: ChatMessage = {
      role: 'user',
      content: text,
      timestamp: nowStr(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setStreamingMessage('');
    speechManagerRef.current?.clearQueue();

    try {
      // 🔧 优化：直接使用HTTP API，不依赖WebSocket
      // WebSocket连接不稳定，而且HTTP API已经完整实现了流式响应

      // 如果WebSocket已连接，尝试发送消息（作为备选）
      if (agentWebSocketRef.current?.getIsConnected()) {
        agentWebSocketRef.current.send({
          message: text,
          id: 1
        });
      }

      // 使用HTTP API获取流式响应（更稳定）
      const ragStreamPromise = aiApi.ragStream(text, 1, (chunk) => {
        currentFullMessageRef.current += chunk;
        setStreamingMessage(prev => prev + chunk);

        if (autoSpeak && speechManagerRef.current) {
          const cleanChunk = cleanTextForSpeech(chunk);
          if (cleanChunk.trim()) {
            const sentences = cleanChunk.split(/(?<=[。！？；\n])/g);
            for (const sentence of sentences) {
              if (sentence.trim()) {
                speechManagerRef.current!.addText(sentence);
              }
            }
          }
        }

        scheduleTTS(currentFullMessageRef.current);
      });

      const fullMessage = await ragStreamPromise;

      await callTTS(fullMessage, true);

      const aiMsg: ChatMessage = {
        role: 'assistant',
        content: fullMessage,
        timestamp: nowStr(),
      };

      setMessages(prev => [...prev, aiMsg]);
      setStreamingMessage('');

    } catch (e: any) {
      console.error(e);
      message.error(e?.message || '调用 AI 接口失败');

      const errMsg: ChatMessage = {
        role: 'assistant',
        content: '调用 AI 接口失败，请稍后重试。',
        timestamp: nowStr(),
      };
      setMessages(prev => [...prev, errMsg]);
      setStreamingMessage('');
      speechManagerRef.current?.stop();
    } finally {
      setLoading(false);
      // 关闭ASR和隐藏光球
      stopVoiceRecognition();
      
      // 对话完成后保持WebSocket连接，直到用户关闭弹窗时才断开
      // 避免下次对话重新连接时的连接泄漏问题
      if (!isVoiceWakeUp) {
        console.log('对话完成，保持WebSocket连接（弹窗关闭时才断开）');
      }
    }
  };

  const handleSend = async () => {
    await sendQuestionConcurrent(input);
  };

  const handlePressEnter = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!loading) {
        sendQuestionConcurrent(input);
      }
    }
  };

  const handleClear = () => {
    setMessages([]);
    setInput('');
    speechManagerRef.current?.stop();
    setStreamingMessage('');
    currentFullMessageRef.current = '';
  };

  const handleStopSpeech = () => {
    speechManagerRef.current?.stop();
  };

  const handlePauseSpeech = () => {
    if (isSpeaking) {
      speechManagerRef.current?.pause();
    } else {
      speechManagerRef.current?.resume();
    }
  };

  const handleSpeakLastMessage = () => {
    const lastAIMessage = [...messages].reverse().find(m => m.role === 'assistant');
    if (lastAIMessage && speechManagerRef.current) {
      speechManagerRef.current.addText(lastAIMessage.content);
    } else if (streamingMessage && speechManagerRef.current) {
      speechManagerRef.current.addText(streamingMessage);
    }
  };

  return (
    <>
      <style>{styles}</style>

      {/* 呼吸灯组件 */}
      {showBreathingLight && !open && (
        <div
          className="breathing-light"
          onClick={() => {
            if (!open) {
              setOpen(true);
            }
          }}
          style={{ cursor: 'pointer' }}
        />
      )}

      {/* 移除FloatButton，只保留弹窗部分 */}

      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={860}
        title={null}
        styles={{
          body: { padding: 0, display: 'flex', flexDirection: 'column', maxHeight: '90vh' },
          wrapper: { borderRadius: 20 },
          mask: { borderRadius: 20 },
        }}
        className="modal-container"
      >
        {/* 头部信息 - 全新渐变设计 */}
        <div style={{
          padding: '24px 28px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
          position: 'relative',
          overflow: 'hidden',
        }} className="header-content">
          {/* 背景装饰球 */}
          <div style={{
            position: 'absolute', top: -60, right: -40,
            width: 200, height: 200, borderRadius: '50%',
            background: 'rgba(255,255,255,0.08)', filter: 'blur(30px)',
          }} />
          <div style={{
            position: 'absolute', bottom: -40, left: -20,
            width: 150, height: 150, borderRadius: '50%',
            background: 'rgba(255,255,255,0.06)', filter: 'blur(20px)',
          }} />

          <Flex justify="space-between" align="center">
            <Space align="center" size={16}>
              {/* 头像 - 带光晕 */}
              <div style={{ position: 'relative' }}>
                <div style={{
                  position: 'absolute', inset: -4,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.2)',
                  animation: 'breathe 3s ease-in-out infinite',
                }} />
                <div style={{
                  width: 52, height: 52, borderRadius: '50%',
                  background: 'rgba(255,255,255,0.25)',
                  backdropFilter: 'blur(10px)',
                  border: '2px solid rgba(255,255,255,0.4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                  position: 'relative',
                }}>
                  <RobotOutlined style={{ fontSize: 26, color: 'white' }} />
                </div>
              </div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700, color: 'white', letterSpacing: 0.5 }} className="header-title">
                  🌟 小果 AI 助手
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 3 }} className="header-subtitle">
                  {isRecording ? '🎤 正在聆听您的声音...' :
                   isSpeaking ? '🔊 正在为您播报...' :
                   loading ? '🤔 正在思考中...' :
                   '智能问答 · 语音交互 · 场景理解'}
                </div>
              </div>
            </Space>

            <Space size={10}>
              {isSpeaking && (
                <Tag
                  icon={<SoundOutlined />}
                  style={{
                    borderRadius: 20, padding: '4px 14px', fontSize: 12, fontWeight: 500,
                    background: 'rgba(82,196,26,0.25)', border: '1px solid rgba(82,196,26,0.5)',
                    color: '#d9f7be', animation: 'pulse 1.5s infinite',
                  }}
                >
                  播报中
                </Tag>
              )}
              {isRecording && (
                <Tag
                  icon={<AudioOutlined />}
                  style={{
                    borderRadius: 20, padding: '4px 14px', fontSize: 12, fontWeight: 500,
                    background: 'rgba(255,77,79,0.25)', border: '1px solid rgba(255,77,79,0.5)',
                    color: '#ffccc7', animation: 'pulse 1s infinite',
                  }}
                >
                  录音中
                </Tag>
              )}
              <Button
                size="small"
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                style={{
                  borderRadius: 20, border: '1px solid rgba(255,255,255,0.3)',
                  background: 'rgba(255,255,255,0.15)', color: 'white',
                  backdropFilter: 'blur(10px)',
                }}
              >
                {theme === 'light' ? '🌙 深色' : '☀️ 浅色'}
              </Button>
            </Space>
          </Flex>
        </div>

        <div
          style={{
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            background: theme === 'light' ? 'linear-gradient(135deg, rgba(248, 250, 252, 1), rgba(241, 245, 249, 1))' : 'linear-gradient(135deg, rgba(15, 23, 42, 1), rgba(30, 41, 59, 1))',
            color: theme === 'light' ? '#1e293b' : '#e2e8f0',
          }}
          className={`main-content ${theme === 'dark' ? 'dark-mode' : ''}`}
        >
          {/* 模式切换区 - 升级版 */}
          <Flex
            justify="space-between"
            align="center"
            wrap="wrap"
            gap={8}
            style={{
              padding: '12px 16px',
              borderRadius: 14,
              border: theme === 'light' ? '1px solid rgba(102,126,234,0.15)' : '1px solid rgba(148,163,184,0.15)',
              background: theme === 'light' ? 'rgba(255,255,255,0.8)' : 'rgba(30,41,59,0.8)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <Space wrap>
              <Radio.Group
                size="small"
                value={mode}
                onChange={e => setMode(e.target.value)}
                buttonStyle="solid"
                style={{ borderRadius: 8 }}
              >
                <Radio.Button value="prompt" style={{ borderRadius: '8px 0 0 8px' }}>💬 普通问答</Radio.Button>
                <Radio.Button value="metric" style={{ borderRadius: '0 8px 8px 0' }}>📊 Token 统计</Radio.Button>
              </Radio.Group>

              {mode === 'prompt' && (
                <>
                  <Select
                    size="small"
                    style={{ width: 128 }}
                    value={promptType}
                    onChange={setPromptType}
                    options={promptTypeOptions}
                  />
                  <Space size={4}>
                    <Switch size="small" checked={quickMode} onChange={setQuickMode} />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      快速模式
                    </Text>
                  </Space>
                </>
              )}
            </Space>

            <Space>
              <Space size={4}>
                <Switch size="small" checked={autoSpeak} onChange={setAutoSpeak} />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  实时播报
                </Text>
                <Popover
                  open={voiceSettingsOpen}
                  onOpenChange={setVoiceSettingsOpen}
                  trigger="click"
                  placement="bottomRight"
                  overlayStyle={{ maxHeight: 280, overflow: 'auto' }}
                  content={
                    <div style={{ width: 220, padding: '4px 0' }}>
                      <div style={{ marginBottom: 12 }}>
                        <Text style={{ fontSize: 12, color: '#666' }}>语速</Text>
                        <Slider
                          min={0.5}
                          max={2.0}
                          step={0.1}
                          value={speechRate}
                          onChange={setSpeechRate}
                          tooltip={{ formatter: (v) => `${v}x` }}
                        />
                      </div>
                      <div>
                        <Text style={{ fontSize: 12, color: '#666' }}>音调</Text>
                        <Slider
                          min={0.5}
                          max={2.0}
                          step={0.1}
                          value={speechPitch}
                          onChange={setSpeechPitch}
                          tooltip={{ formatter: (v) => `${v}x` }}
                        />
                      </div>
                    </div>
                  }
                >
                  <Button
                    type="text"
                    size="small"
                    icon={<SettingOutlined />}
                    style={{ color: '#999', padding: '0 4px' }}
                  />
                </Popover>
              </Space>

              {isSpeaking && (
                <>
                  <Button size="small" icon={<PauseOutlined />} onClick={handlePauseSpeech}>
                    暂停
                  </Button>
                  <Button size="small" icon={<StopOutlined />} onClick={handleStopSpeech}>
                    停止
                  </Button>
                </>
              )}

              <Button size="small" onClick={handleClear} disabled={!messages.length && !input}>
                清空对话
              </Button>
            </Space>
          </Flex>

          {/* 消息显示区 */}
          <div
            style={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 10,
              border: '1px solid #e2e8f0',
              overflow: 'auto',
            }}
            className="glass-effect"
          >
            {messages.length === 0 ? (
              <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* 欢迎卡片 */}
                <div style={{
                  padding: 20,
                  borderRadius: 16,
                  background: 'linear-gradient(135deg, rgba(102,126,234,0.08), rgba(168,85,247,0.08))',
                  border: '1px solid rgba(102,126,234,0.15)',
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>🌟</div>
                  <Text strong style={{ display: 'block', marginBottom: 6, fontSize: 16 }}>
                    您好！我是小果 AI 助手
                  </Text>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    我可以帮您分析数据、解答问题、规划任务。
                    {autoSpeak && ' 开启了实时播报，回答会边生成边播放。'}
                  </Text>
                  <div style={{ marginTop: 12 }}>
                    <Tag color="purple" style={{ borderRadius: 20, padding: '2px 12px' }}>💬 智能对话</Tag>
                    <Tag color="blue" style={{ borderRadius: 20, padding: '2px 12px', margin: '0 6px' }}>🎤 语音交互</Tag>
                    <Tag color="green" style={{ borderRadius: 20, padding: '2px 12px' }}>📊 数据分析</Tag>
                  </div>
                </div>

                {/* 快捷指令 */}
                <div>
                  <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 10 }}>
                    ⚡ 快捷指令
                  </Text>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: 10,
                  }}>
                    {[
                      { icon: '📈', text: '分析当前数据趋势', color: '#667eea' },
                      { icon: '💡', text: '给我一些优化建议', color: '#f59e0b' },
                      { icon: '📋', text: '总结待处理任务', color: '#10b981' },
                      { icon: '🔍', text: '诊断潜在问题', color: '#ef4444' },
                    ].map((item, i) => (
                      <div
                        key={i}
                        onClick={() => {
                          setInput(item.text);
                          void sendQuestionConcurrent(item.text);
                        }}
                        style={{
                          padding: '12px 14px',
                          borderRadius: 12,
                          background: `linear-gradient(135deg, ${item.color}10, ${item.color}05)`,
                          border: `1px solid ${item.color}20`,
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                        }}
                        onMouseEnter={e => {
                          (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                          (e.currentTarget as HTMLElement).style.boxShadow = `0 6px 20px ${item.color}25`;
                          (e.currentTarget as HTMLElement).style.borderColor = `${item.color}40`;
                        }}
                        onMouseLeave={e => {
                          (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                          (e.currentTarget as HTMLElement).style.boxShadow = 'none';
                          (e.currentTarget as HTMLElement).style.borderColor = `${item.color}20`;
                        }}
                      >
                        <span style={{ fontSize: 20 }}>{item.icon}</span>
                        <Text style={{ fontSize: 13, color: item.color, fontWeight: 500 }}>{item.text}</Text>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 更多快捷提问 */}
                <div>
                  <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 10 }}>
                    💬 快捷提问
                  </Text>
                  <Flex wrap="wrap" gap={8}>
                    {suggestions.map((item) => (
                      <Button
                        key={item}
                        size="small"
                        onClick={() => {
                          setInput(item);
                          void sendQuestionConcurrent(item);
                        }}
                        style={{
                          borderRadius: 20,
                          border: '1px solid rgba(102,126,234,0.2)',
                          background: 'rgba(102,126,234,0.05)',
                          color: '#667eea',
                          fontSize: 12,
                          transition: 'all 0.3s ease',
                        }}
                      >
                        {item}
                      </Button>
                    ))}
                  </Flex>
                </div>
              </div>
            ) : (
              <>
                <div
                  className="message-list-container"
                  style={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    padding: 14,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    scrollbarWidth: 'thin',
                  }}
                >
                  {messages.map((m, idx) => {
                    const messageId = `${m.timestamp}-${idx}`;

                    return (
                      <div
                        key={messageId}
                        style={{
                          display: 'flex',
                          justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
                        }}
                        className="message-enter"
                      >
                      <div
                          style={{
                            maxWidth: '82%',
                            padding: '14px 18px',
                            borderRadius: m.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                            background:
                              m.role === 'user'
                                ? (theme === 'light'
                                    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                    : 'linear-gradient(135deg, #1e40af, #1e3a8a)')
                                : (theme === 'light'
                                    ? 'rgba(255,255,255,0.95)'
                                    : 'rgba(30, 41, 59, 0.95)'),
                            border:
                              m.role === 'user'
                                ? 'none'
                                : (theme === 'light' ? '1px solid rgba(102,126,234,0.12)' : '1px solid #334155'),
                            boxShadow: m.role === 'user'
                              ? '0 4px 20px rgba(102,126,234,0.35)'
                              : (theme === 'light' ? '0 4px 16px rgba(0,0,0,0.06)' : '0 4px 16px rgba(0,0,0,0.2)'),
                            color: m.role === 'user' ? 'white' : (theme === 'light' ? 'inherit' : '#e2e8f0'),
                            transition: 'all 0.3s ease',
                          }}
                          className={`message-bubble ${m.role === 'user' ? 'user' : ''}`}
                        >
                          {m.role === 'assistant' ? (
                            <div>
                              <div style={{ marginBottom: 6 }}>
                                <ReactMarkdown
                                  remarkPlugins={[remarkGfm]}
                                  components={{
                                    code: CodeBlock,
                                    table: Table,
                                    thead: ({ children }: any) => <thead style={{ background: '#f1f5f9' }}>{children}</thead>,
                                    h1: (props: any) => <Heading level={1} {...props} />,
                                    h2: (props: any) => <Heading level={2} {...props} />,
                                    h3: (props: any) => <Heading level={3} {...props} />,
                                    h4: (props: any) => <Heading level={4} {...props} />,
                                    h5: (props: any) => <Heading level={5} {...props} />,
                                    h6: (props: any) => <Heading level={6} {...props} />,
                                    a: Link,
                                    blockquote: BlockQuote,
                                    ul: (props: any) => <List ordered={false} {...props} />,
                                    ol: (props: any) => <List ordered={true} {...props} />,
                                    li: ListItem,
                                    p: MarkdownParagraph,
                                    strong: Strong,
                                    em: Emphasis,
                                    del: Delete,
                                    img: Image,
                                  }}
                                >
                                  {m.content}
                                </ReactMarkdown>
                              </div>
                              <Flex justify="space-between" align="center">
                                <Text type="secondary" style={{ fontSize: 11 }}>
                                  {m.timestamp}
                                </Text>
                                <Button
                                  size="small"
                                  icon={<AudioOutlined />}
                                  onClick={() => {
                                    speechManagerRef.current?.addText(m.content);
                                  }}
                                  style={{ marginLeft: 8 }}
                                >
                                  播报
                                </Button>
                              </Flex>
                            </div>
                          ) : (
                            <div>
                              <Paragraph style={{ marginBottom: 6, whiteSpace: 'pre-wrap' }}>
                                {m.content}
                              </Paragraph>
                              <Text type="secondary" style={{ fontSize: 11 }}>
                                {m.timestamp}
                              </Text>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* 流式传输中的消息 */}
                  {loading && streamingMessage && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'flex-start',
                      }}
                      className="message-enter"
                    >
                      <div
                        style={{
                          maxWidth: '84%',
                          padding: '12px 16px',
                          borderRadius: '18px 18px 18px 4px',
                          background: theme === 'light' ? 'rgba(255,255,255,0.98)' : 'rgba(30, 41, 59, 0.98)',
                          border: theme === 'light' ? '1px solid #e2e8f0' : '1px solid #334155',
                          boxShadow: theme === 'light' ? '0 2px 10px rgba(15, 23, 42, 0.06)' : '0 2px 10px rgba(0, 0, 0, 0.2)',
                          color: theme === 'light' ? 'inherit' : '#e2e8f0',
                        }}
                        className="message-bubble"
                      >
                        <div style={{ marginBottom: 6, display: 'flex', alignItems: 'flex-start' }}>
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              code: CodeBlock,
                              table: Table,
                              thead: ({ children }: any) => <thead style={{ background: '#f1f5f9' }}>{children}</thead>,
                              h1: (props: any) => <Heading level={1} {...props} />,
                              h2: (props: any) => <Heading level={2} {...props} />,
                              h3: (props: any) => <Heading level={3} {...props} />,
                              h4: (props: any) => <Heading level={4} {...props} />,
                              h5: (props: any) => <Heading level={5} {...props} />,
                              h6: (props: any) => <Heading level={6} {...props} />,
                              a: Link,
                              blockquote: BlockQuote,
                              ul: (props: any) => <List ordered={false} {...props} />,
                              ol: (props: any) => <List ordered={true} {...props} />,
                              li: ListItem,
                              p: Paragraph,
                              strong: Strong,
                              em: Emphasis,
                              del: Delete,
                              img: Image,
                            }}
                          >
                            {streamingMessage}
                          </ReactMarkdown>
                          {/* 语音波形动画替代光标 */}
                          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, marginLeft: 8, marginBottom: 2, height: 22 }}>
                            {[0, 1, 2, 3, 4].map(i => (
                              <div key={i} className="voice-wave-bar" />
                            ))}
                          </div>
                        </div>
                        <Flex justify="space-between" align="center">
                          <Text type="secondary" style={{ fontSize: 11 }}>
                            {nowStr()} {autoSpeak && isSpeaking && ' 🔊 实时播报中...'}
                          </Text>
                          {autoSpeak && isSpeaking && (
                            <Button
                              size="small"
                              icon={<StopOutlined />}
                              onClick={handleStopSpeech}
                            >
                              停止
                            </Button>
                          )}
                        </Flex>
                      </div>
                    </div>
                  )}

                  {loading && !streamingMessage && (
                    <div style={{ paddingLeft: 4, display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: '50%',
                        background: 'linear-gradient(135deg, #667eea, #764ba2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 4px 12px rgba(102,126,234,0.3)',
                        flexShrink: 0,
                      }}>
                        <RobotOutlined style={{ fontSize: 20, color: 'white' }} />
                      </div>
                      <div style={{
                        padding: '12px 18px',
                        borderRadius: '20px 20px 20px 4px',
                        background: theme === 'light' ? 'rgba(255,255,255,0.95)' : 'rgba(30,41,59,0.95)',
                        border: theme === 'light' ? '1px solid rgba(102,126,234,0.12)' : '1px solid #334155',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                        display: 'flex', alignItems: 'center', gap: 6,
                      }}>
                        {[0, 0.2, 0.4].map((delay, i) => (
                          <div key={i} style={{
                            width: 8, height: 8, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #667eea, #764ba2)',
                            animation: `pulse 1.4s ease-in-out ${delay}s infinite`,
                          }} />
                        ))}
                        <Text type="secondary" style={{ fontSize: 13, marginLeft: 4 }}>
                          正在思考中...
                        </Text>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                <div
                  style={{
                    borderTop: '1px solid #eef2f7',
                    padding: 12,
                    background: 'rgba(248,250,252,0.9)',
                  }}
                >
                  <Flex justify="space-between" align="center">
                    <Text strong style={{ fontSize: 12 }}>快捷追问</Text>
                    {messages.length > 0 && (
                      <Button
                        size="small"
                        icon={<SoundOutlined />}
                        onClick={handleSpeakLastMessage}
                      >
                        播报最后回答
                      </Button>
                    )}
                  </Flex>
                  <Flex wrap="wrap" gap={8} style={{ marginTop: 8 }}>
                    {suggestions.slice(0, 3).map((item) => (
                      <Button key={item} size="small" onClick={() => setInput(item)}>
                        {item}
                      </Button>
                    ))}
                  </Flex>
                </div>
              </>
            )}
          </div>

          {/* 输入发送区 */}
          <div
            style={{
              padding: 16,
              borderRadius: 10,
              border: '1px solid #e2e8f0',
            }}
            className="glass-effect input-area"
          >
            {/* 音量指示器 - 升级版 */}
            {isRecording && (
              <div style={{
                marginBottom: 14,
                padding: 16,
                borderRadius: 12,
                background: theme === 'light'
                  ? 'linear-gradient(135deg, rgba(102,126,234,0.08), rgba(168,85,247,0.08))'
                  : 'rgba(30,64,175,0.15)',
                border: `1px solid ${theme === 'light' ? 'rgba(102,126,234,0.2)' : 'rgba(30,64,175,0.3)'}`,
                boxShadow: '0 4px 16px rgba(102,126,234,0.1)',
              }}>
                <Flex align="center" gap={14} style={{ marginBottom: 10 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 6px 20px rgba(102,126,234,0.4)',
                    animation: 'ripple 1.5s infinite',
                  }}>
                    <AudioOutlined style={{ fontSize: 24, color: 'white' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <Progress
                      percent={recordingVolume}
                      size="small"
                      status="active"
                      strokeColor={{
                        '0%': '#667eea',
                        '50%': '#764ba2',
                        '100%': '#f093fb',
                      }}
                      trailColor={theme === 'light' ? '#f0f0f0' : '#334155'}
                      showInfo={false}
                      style={{ marginBottom: 6 }}
                    />
                    <Flex justify="space-between" align="center">
                      <Text style={{ fontSize: 12, color: theme === 'light' ? '#667eea' : '#a5b4fc', fontWeight: 500 }}>
                        🎤 音量: {Math.round(recordingVolume)}%
                      </Text>
                      <Text style={{ fontSize: 12, color: theme === 'light' ? '#94a3b8' : '#cbd5e1' }}>
                        {recordingVolume > 50 ? '声音很清晰' : recordingVolume > 20 ? '请大声一点' : '几乎听不到'}
                      </Text>
                    </Flex>
                  </div>
                </Flex>
                {interimText && (
                  <div style={{
                    marginTop: 10,
                    padding: 10,
                    borderRadius: 8,
                    background: theme === 'light' ? 'rgba(255,255,255,0.9)' : 'rgba(30,41,59,0.9)',
                    border: `1px solid ${theme === 'light' ? 'rgba(102,126,234,0.15)' : '#334155'}`,
                  }}>
                    <Text style={{ fontSize: 13, color: theme === 'light' ? '#1e293b' : '#e2e8f0' }}>
                      识别中: <Text strong style={{ color: theme === 'light' ? '#667eea' : '#a5b4fc' }}>{interimText}</Text>
                    </Text>
                  </div>
                )}
              </div>
            )}

            <TextArea
              value={input}
              onChange={e => setInput(e.target.value)}
              autoSize={{ minRows: 2, maxRows: 4 }}
              onPressEnter={handlePressEnter}
              placeholder={
                mode === 'prompt'
                  ? '请输入你的问题，或点击🎤语音输入...'
                  : '请输入需要进行 Token 统计的内容...'
              }
              style={{
                borderRadius: 8,
                border: '1px solid #e2e8f0',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.2s ease',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#1677ff';
                e.target.style.boxShadow = '0 0 0 2px rgba(22, 119, 255, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.05)';
              }}
            />

            <Flex justify="space-between" align="center" wrap="wrap" gap={8} style={{ marginTop: 12 }}>
              <Space size={8} wrap>
                {mode === 'prompt' ? (
                  <Tag color="blue" style={{ borderRadius: 6, padding: '2px 10px' }}>{promptTypeLabelMap[promptType] || promptType}</Tag>
                ) : (
                  <Tag color="purple" style={{ borderRadius: 6, padding: '2px 10px' }}>统计模式</Tag>
                )}
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Enter 发送，Shift+Enter 换行
                </Text>
                {autoSpeak && (
                  <Tag color="green" icon={<SoundOutlined />} style={{ fontSize: 11, borderRadius: 6, padding: '2px 8px' }}>
                    实时播报已开启
                  </Tag>
                )}
              </Space>

              <Space>
                {/* 语音输入按钮 - 升级版 */}
                <Button
                  icon={isRecording ? <StopOutlined /> : <AudioOutlined />}
                  onClick={isRecording ? stopVoiceRecognition : startVoiceRecognition}
                  danger={isRecording}
                  type={isRecording ? 'primary' : 'default'}
                  style={{
                    borderRadius: 10,
                    height: 38,
                    paddingLeft: 16,
                    paddingRight: 16,
                    fontWeight: 500,
                    transition: 'all 0.3s ease',
                    ...(isRecording ? {
                      background: 'linear-gradient(135deg, #ff4d4f, #ff7875)',
                      border: 'none',
                      boxShadow: '0 4px 16px rgba(255,77,79,0.4)',
                    } : {}),
                  }}
                  className="btn-hover"
                >
                  {isRecording ? '停止录音' : '🎤 语音'}
                </Button>

                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  loading={loading}
                  onClick={handleSend}
                  style={{
                    borderRadius: 10,
                    height: 38,
                    paddingLeft: 20,
                    paddingRight: 20,
                    fontWeight: 500,
                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                    border: 'none',
                    boxShadow: '0 4px 16px rgba(102,126,234,0.4)',
                    transition: 'all 0.3s ease',
                  }}
                  className="btn-hover"
                >
                  发送
                </Button>
              </Space>
            </Flex>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default AIAssistantFloat;