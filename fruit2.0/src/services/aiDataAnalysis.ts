import {
  AI_ANALYSIS_DEBUG_UPLOAD_ONLY,
  AI_ANALYSIS_HTTP_BASE_URL,
  AI_ANALYSIS_WS_BASE_URL,
} from '@/config/env';
import * as XLSX from 'xlsx';
import type { CapturedPageData } from '@/utils/pageDataCapture';

export interface PageAnalysisSyncResult {
  userId: string;
  fileName: string;
  capture: CapturedPageData;
  skippedUpload?: boolean;
}

interface StreamAnalysisOptions {
  userId: string;
  userText: string;
  onChunk: (fullText: string, chunkText: string) => void;
  onFinish: (finalText: string) => void;
  onError: (error: Error) => void;
}

const getStoredUserInfo = () => {
  const rawUserInfo = localStorage.getItem('userInfo');
  if (!rawUserInfo) {
    return null;
  }

  try {
    return JSON.parse(rawUserInfo);
  } catch {
    return null;
  }
};

export const getAnalysisUserId = () => {
  const userInfo = getStoredUserInfo();
  const candidates = [
    userInfo?.user_id,
    userInfo?.userId,
    userInfo?.id,
    userInfo?.account,
    userInfo?.user_name,
  ];

  const matchedUserId = candidates.find(candidate => String(candidate || '').trim());
  if (!matchedUserId) {
    throw new Error('未获取到用户 ID，请先登录后再使用智能分析。');
  }

  return String(matchedUserId);
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('token') || '';
  if (!token) {
    return undefined;
  }

  return {
    Authorization: token.startsWith('Bearer ') ? token : `Bearer ${token}`,
  };
};

const END_MARKER_REGEXP = /\s*(?:\[END\]|END)\s*$/i;

const stripEndMarker = (value: string) => value.replace(END_MARKER_REGEXP, '').trimEnd();

const hasEndMarker = (value: string) => END_MARKER_REGEXP.test(value.trim());

const extractChunkText = (payload: string) => {
  const trimmedPayload = payload.trim();
  if (!trimmedPayload) {
    return '';
  }

  try {
    const parsed = JSON.parse(trimmedPayload);
    const content = parsed?.response ?? parsed?.message ?? parsed?.content ?? parsed?.answer ?? parsed?.data;
    return typeof content === 'string' ? stripEndMarker(content) : stripEndMarker(trimmedPayload);
  } catch {
    return stripEndMarker(payload);
  }
};

const summarizeCaptureForConsole = (capture: CapturedPageData) => ({
  pageTitle: capture.pageTitle,
  pagePath: capture.pagePath,
  capturedAt: capture.capturedAt,
  source: capture.source,
  totalRows: capture.totalRows,
  notes: capture.notes || [],
  tables: capture.tables.map((table) => ({
    name: table.name,
    rowCount: table.rowCount,
    source: table.source,
    headers: table.headers,
    sampleRows: table.rows.slice(0, 3),
  })),
});

const parseFileForConsole = async (file: File) => {
  if (file.type.includes('csv') || file.name.toLowerCase().endsWith('.csv')) {
    const text = await file.text();
    const rows = text
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => line.split(','));

    return {
      fileType: 'csv',
      rows: rows.slice(0, 10),
      totalRows: rows.length,
    };
  }

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });

  return {
    fileType: 'xlsx',
    sheetNames: workbook.SheetNames,
    sheets: workbook.SheetNames.map((sheetName) => {
      const worksheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: null });

      return {
        sheetName,
        rowCount: rows.length,
        headers: rows.length > 0 ? Object.keys(rows[0]) : [],
        sampleRows: rows.slice(0, 10),
      };
    }),
  };
};

const logUploadPayload = async (file: File, userId: string, capture: CapturedPageData) => {
  const formDataPreview = [
    { key: 'file', value: { name: file.name, size: file.size, type: file.type } },
    { key: 'id', value: userId },
  ];
  const parsedFilePreview = await parseFileForConsole(file).catch((error) => ({
    parseError: error instanceof Error ? error.message : '文件解析失败',
  }));

  console.groupCollapsed('[AI 分析调试] 上传数据预览');
  console.log('debugUploadOnly:', AI_ANALYSIS_DEBUG_UPLOAD_ONLY);
  console.log('requestUrl:', `${AI_ANALYSIS_HTTP_BASE_URL}/upload-auto`);
  console.log('formData:', formDataPreview);
  console.log('file:', file);
  console.log('parsedFilePreview:', parsedFilePreview);
  console.log('captureSummary:', summarizeCaptureForConsole(capture));
  console.groupEnd();
};

export const uploadAnalysisWorkbook = async (file: File, userId: string, capture: CapturedPageData) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('id', userId);

  await logUploadPayload(file, userId, capture);

  if (AI_ANALYSIS_DEBUG_UPLOAD_ONLY) {
    console.log('🔍 [数据分析-上传] 调试模式，跳过实际上传');
    return {
      userId,
      fileName: file.name,
      capture,
      skippedUpload: true,
    } satisfies PageAnalysisSyncResult;
  }

  const uploadUrl = `${AI_ANALYSIS_HTTP_BASE_URL}/upload-auto`;
  console.log('🔍 [数据分析-上传] 请求地址:', uploadUrl);
  console.log('🔍 [数据分析-上传] 文件名:', file.name, '大小:', file.size);

  const response = await fetch(uploadUrl, {
    method: 'POST',
    body: formData,
    headers: getAuthHeaders(),
  });

  console.log('🔍 [数据分析-上传] 响应状态:', response.status, response.statusText);

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    console.error('🔍 [数据分析-上传] 错误响应:', errorText);
    throw new Error(errorText || `页面数据上传失败: ${response.status}`);
  }

  const responseText = await response.text().catch(() => '');
  console.log('🔍 [数据分析-上传] 响应内容:', responseText || '(空)');

  return {
    userId,
    fileName: file.name,
    capture,
  } satisfies PageAnalysisSyncResult;
};

const deriveWsBase = () => {
  // 开发环境 AI_ANALYSIS_WS_BASE_URL 为空，从当前页面地址派生（走 .umirc.ts WS 代理）
  if (typeof window === 'undefined') return AI_ANALYSIS_WS_BASE_URL;
  if (AI_ANALYSIS_WS_BASE_URL) return AI_ANALYSIS_WS_BASE_URL;
  const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return `${protocol}://${window.location.host}`;
};

export const connectAnalysisStream = ({ userId, userText, onChunk, onFinish, onError }: StreamAnalysisOptions) => {
  const wsBase = deriveWsBase();
  const endpoint = '/data/dis';
  const wsUrl = `${wsBase}${endpoint}`;
  
  console.log('🔍 [数据分析-WS] 连接地址:', wsUrl);
  console.log('🔍 [数据分析-WS] 发送 payload:', { userId, actions: userText });
  
  const socket = new WebSocket(wsUrl);
  const initialPayload = JSON.stringify({
    userId,
    actions: userText,
  });

  let finalText = '';
  let completed = false;
  let manuallyClosed = false;
  let timeoutHandle: NodeJS.Timeout | null = null;
  let hasReceivedData = false;

  // 设置超时控制（60秒，更长的超时时间）
  const setupTimeout = () => {
    if (timeoutHandle) clearTimeout(timeoutHandle);
    timeoutHandle = setTimeout(() => {
      if (!completed && !manuallyClosed) {
        console.error('🔍 [数据分析-WS] 超时（60秒无响应）');
        completed = true;
        onError(new Error('数据分析流超时，请稍后重试。'));
        socket.close();
      }
    }, 60000);
  };

  // 清除超时
  const clearTimeoutHandle = () => {
    if (timeoutHandle) {
      clearTimeout(timeoutHandle);
      timeoutHandle = null;
    }
  };

  const handleMessagePayload = async (payload: string) => {
    hasReceivedData = true;
    setupTimeout(); // 重置超时

    const trimmedPayload = payload.trim();
    
    // 检查多种 END 标记格式
    const isEndMarker = /^\s*\[?END\]?\s*$/i.test(trimmedPayload);
    
    if (isEndMarker) {
      completed = true;
      clearTimeoutHandle();
      onFinish(finalText.trim() || '分析完成，但服务端未返回正文。');
      socket.close();
      return;
    }

    const chunkText = extractChunkText(payload);
    if (!chunkText) {
      // 空数据但有 END 标记
      if (hasEndMarker(payload)) {
        completed = true;
        clearTimeoutHandle();
        onFinish(finalText.trim() || '分析完成，但服务端未返回正文。');
        socket.close();
      }
      return;
    }

    finalText += chunkText;
    onChunk(finalText, chunkText);

    // 检查是否有 END 标记
    if (hasEndMarker(payload)) {
      completed = true;
      clearTimeoutHandle();
      onFinish(finalText.trim());
      socket.close();
    }
  };

  socket.onopen = () => {
    console.log('🔍 [数据分析-WS] 连接成功，准备发送请求');
    try {
      setupTimeout();
      socket.send(initialPayload);
      console.log('🔍 [数据分析-WS] 请求已发送');
    } catch (error) {
      console.error('🔍 [数据分析-WS] 发送请求失败:', error);
      clearTimeoutHandle();
      onError(error instanceof Error ? error : new Error('发送分析请求失败'));
    }
  };

  socket.onmessage = async (event) => {
    console.log('🔍 [数据分析-WS] 收到消息，类型:', typeof event.data);
    try {
      if (typeof event.data === 'string') {
        console.log('🔍 [数据分析-WS] 消息内容:', event.data.substring(0, 200), event.data.length > 200 ? '...' : '');
        await handleMessagePayload(event.data);
        return;
      }

      if (event.data instanceof Blob) {
        console.log('🔍 [数据分析-WS] 消息是 Blob 类型');
        const text = await event.data.text();
        await handleMessagePayload(text);
      }
    } catch (error) {
      console.error('🔍 [数据分析-WS] 解析消息失败:', error);
      clearTimeoutHandle();
      onError(error instanceof Error ? error : new Error('解析数据分析流失败'));
    }
  };

  socket.onerror = (error) => {
    console.error('🔍 [数据分析-WS] 连接错误:', error);
    if (!completed && !manuallyClosed) {
      clearTimeoutHandle();
      onError(new Error('数据分析流连接失败，请稍后重试。'));
    }
  };

  socket.onclose = (event) => {
    console.log('🔍 [数据分析-WS] 连接关闭，code:', event.code, 'reason:', event.reason, 'hasReceivedData:', hasReceivedData);
    clearTimeoutHandle();
    
    if (!completed && !manuallyClosed) {
      // 如果收到过数据，则认为分析完成
      if (hasReceivedData && finalText.trim()) {
        console.log('🔍 [数据分析-WS] 连接提前关闭，但已收到数据，视为完成');
        completed = true;
        onFinish(finalText.trim());
        return;
      }
      
      console.error('🔍 [数据分析-WS] 连接异常中断，未收到有效数据');
      onError(new Error('数据分析流已中断，请重新发起提问。'));
    }
  };

  return () => {
    manuallyClosed = true;
    clearTimeoutHandle();
    if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
      socket.close();
    }
  };
};