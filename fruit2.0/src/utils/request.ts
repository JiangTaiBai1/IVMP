// src/utils/request.ts
import React from "react";
import axios from "axios";
import { getAntdMessage, getAntdModal } from "./antdAppState";

// 获取本地 token
const getToken = () => {
  const token = localStorage.getItem("token") || "";
  const userInfoStr = localStorage.getItem("userInfo");
  const userInfo = userInfoStr ? JSON.parse(userInfoStr) : null;

  console.log('===== Token 检查 =====');
  console.log('localStorage.getItem("token"):', token ? '存在' : '不存在');
  console.log('token 长度:', token.length);
  console.log('token 值:', token.substring(0, 50) + '...');
  console.log('userInfo:', userInfo);
  console.log('=======================');

  return token;
};

// 读取环境变量的后端地址（Vite: import.meta.env.VITE_APP_BACKEND_URL）
function getEnvBackendUrl(): string | null {
  // 首先尝试通过 Vite 的 import.meta.env 获取（放在 try/catch 内以兼容不同打包器）
  try {
    // @ts-ignore - 在支持的运行时会存在 import.meta
    const meta: any = import.meta;
    if (meta && meta.env && meta.env.VITE_APP_BACKEND_URL) {
      return String(meta.env.VITE_APP_BACKEND_URL) || null;
    }
  } catch (e) {
    // ignore - 某些环境/工具链对 import.meta 的访问可能抛出
  }
  // Node/process fallback (when executed in node/electron)
  try {
    // @ts-ignore
    if (typeof process !== 'undefined' && process.env && process.env.VITE_APP_BACKEND_URL) {
      // @ts-ignore
      return String(process.env.VITE_APP_BACKEND_URL) || null;
    }
  } catch (e) { }
  // window global fallback (some setups expose env there)
  try {
    // @ts-ignore
    if (typeof window !== 'undefined' && (window as any)._env_ && (window as any)._env_.VITE_APP_BACKEND_URL) {
      // @ts-ignore
      return String((window as any)._env_.VITE_APP_BACKEND_URL) || null;
    }
  } catch (e) { }
  return null;
}

// 运行时覆盖与本地切换：
// 1) localStorage.BACKEND_OVERRIDE = 'http://localhost:8080' 会优先使用该地址
// 2) localStorage.USE_LOCAL_BACKEND = 'true' 会使用默认本地地址 'http://localhost:8080'
export function setBackendOverride(url: string | null) {
  if (url) {
    localStorage.setItem('BACKEND_OVERRIDE', url);
  } else {
    localStorage.removeItem('BACKEND_OVERRIDE');
  }
}

function resolveBaseUrl(): string {
  // =============================================
  // 架构说明：
  //
  // 开发环境 (pnpm dev → import.meta.env.DEV=true)：
  //   返回相对路径 "/prod-api"，所有请求走 dev server proxy
  //   proxy 在 .umirc.ts 中配置，target 读取 UMI_APP_BACKEND_URL
  //
  // 生产环境 (pnpm build → import.meta.env.DEV=false)：
  //   返回完整 URL，读取 .env.production 中的 VITE_APP_BACKEND_URL
  //   生产环境没有 dev proxy，必须直连后端
  //
  // 切换方式：
  //   开发：修改 .env.development 中 UMI_APP_BACKEND_URL，重启 pnpm dev
  //   生产：修改 .env.production 中 VITE_APP_BACKEND_URL，重新 pnpm build
  // =============================================

  // 运行时覆盖（调试用，优先级最高，浏览器控制台执行后刷新即可）
  try {
    const override = localStorage.getItem('BACKEND_OVERRIDE');
    if (override && override.length > 0) {
      console.log('[request] 使用运行时 BACKEND_OVERRIDE：', override);
      return override;
    }
  } catch (e) { }

  // 判断是否开发环境：开发服务器端口为 8000，或 hostname 为 localhost
  const isDev =
    (typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' ||
       window.location.port === '8000'));

  if (isDev) {
    console.log('[request] 开发环境 → 相对路径 /prod-api（走 dev server proxy）');
    return '/prod-api';
  }

  // 生产环境：必须配置 VITE_APP_BACKEND_URL，否则报错
  const envUrl = getEnvBackendUrl();
  if (envUrl) {
    console.log('[request] 生产环境 → VITE_APP_BACKEND_URL：', envUrl);
    return envUrl;
  }

  console.error('[request] 未配置 VITE_APP_BACKEND_URL！请在 .env.production 中设置后端地址。');
  console.error('[request] 示例：VITE_APP_BACKEND_URL=http://your-server:8080/prod-api');
  // 开发阶段回退到相对路径（依赖 proxy），生产构建时应确保已配置
  return '/prod-api';
}

// 创建 axios 实例，baseURL 由 resolveBaseUrl 决定（支持运行时切换）
const service = axios.create({
  baseURL: resolveBaseUrl(),
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8',
  },
});

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    const token = getToken();
    console.log('请求拦截器 - URL:', config.url, 'Token:', token ? '存在' : '不存在', 'Token值:', token);

    // 统一标准：除认证/验证码外，其它请求都补齐 /xm 前缀
    // 目标效果：最终请求 URL 形如 /prod-api/xm/**（dev）或 http://xxx/prod-api/xm/**（prod）
    if (typeof config.url === "string" && config.url.startsWith("/")) {
      const isAbsoluteUrl = /^https?:\/\//i.test(config.url);
      const isAuthOrCaptcha = /^\/(login|getInfo|getRouters|logout|captchaImage)(\b|\/|\?)/.test(config.url);
      const hasXmPrefix = config.url.startsWith("/xm/");

      if (!isAbsoluteUrl && !isAuthOrCaptcha && !hasXmPrefix) {
        config.url = `/xm${config.url}`;
      }
    }

    // 登录接口不需要 token，避免传递过期 token 导致认证失败
    const isLoginRequest = typeof config.url === "string" && /\/(xm\/)?login(\b|\/|\?)/.test(config.url);
    const isCaptchaRequest = typeof config.url === "string" && /\/(xm\/)?captchaImage(\b|\/|\?)/.test(config.url);

    // 若依/RuoYi 的 token 不一定是 JWT；只要有 token，就按 Bearer 传递（除登录/验证码）
    if (token && !isLoginRequest && !isCaptchaRequest) {
      const authHeader = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
      config.headers.Authorization = authHeader;
      console.log("已添加Authorization头:", authHeader);
    }

    // 统一处理分页参数
    if (config.method?.toUpperCase() === "GET" && config.params) {
      const { pageNum = 1, pageSize = 10, ...rest } = config.params;
      config.params = {
        pageNum: Number(pageNum),
        pageSize: Number(pageSize),
        ...rest,
      };
    }
    return config;
  },
  (error) => {
    console.error("请求拦截器错误：", error);
    // getAntdMessage().error("请求发送失败，请检查网络");
    return Promise.reject(error);
  },
);

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    console.log("========== 响应拦截器开始 ==========");
    console.log("请求URL:", response.config.url);
    console.log("HTTP状态码:", response.status);
    console.log("响应数据:", response.data);
    console.log("====================================");

    // 导出类接口直接返回二进制内容，避免再走业务码解析。
    if (response.config.responseType === 'blob') {
      return response.data;
    }

    const { data } = response;

    // 处理mock数据格式
    if (data.success !== undefined) {
      if (data.success) {
        return data.data;
      } else {
        // getAntdMessage().error(data.message || "请求失败");
        return Promise.reject(new Error(data.message || "请求失败"));
      }
    }

    // 处理真实后端API格式
    if (data.code === 200) {
      // 检查是否包含错误信息
      const errorMessage = data.msg || data.message || "";
      if (errorMessage.includes("error") || errorMessage.includes("Error") || errorMessage.includes("exception") || errorMessage.includes("Exception")) {
        // 显示错误信息
        let errorMsg = "请求失败";
        if (errorMessage.includes("operation_type")) {
          errorMsg = "记录登录日志失败，但登录成功";
        } else {
          errorMsg = errorMessage;
        }
        // getAntdMessage().error(errorMsg);
        console.error("响应数据错误：", {
          url: response.config.url,
          code: data.code,
          msg: errorMessage
        });
        // 仍然返回数据，确保流程继续
        return data.data || data;
      }

      // 对于验证码和登录接口，直接返回data对象
      if (response.config.url?.includes('/captchaImage') || response.config.url?.includes('/login')) {
        return data;
      }
      // 对于分页接口，返回list和total
      if (data.rows) {
        return { list: data.rows, total: data.total };
      } else if (data.data && data.data.rows) {
        return { list: data.data.rows, total: data.data.total };
      }
      // 对于其他接口，返回data.data或data
      return data.data || data;
    }

    // 当HTTP状态码为200但业务码不为200时，直接抛出错误
    // 这表示后端处理了请求但业务逻辑失败（如数据验证失败、数据库错误等）
    if (response.status === 200) {
      const errorMessage = data.msg || data.message || "操作失败";
      console.error("HTTP状态码200但业务码不为200：", {
        url: response.config.url,
        status: response.status,
        code: data.code,
        msg: errorMessage
      });
      // getAntdMessage().error(errorMessage);
      return Promise.reject(new Error(errorMessage));
    }

    // 检查是否为重复字段错误
    console.log("HTTP状态码不是200，进入错误处理逻辑");
    const errorMessage = data.msg || data.message || "";
    console.log('响应错误信息:', errorMessage);

    let errorMsg = "请求失败";
    if (errorMessage.includes("Duplicate entry") || (errorMessage.includes("SQLIntegrityConstraintViolationException") && !errorMessage.includes("operation_type"))) {
      // 更准确地识别错误类型，检查约束名
      if (errorMessage.includes("uk_xm_sys_user_account") || errorMessage.includes("xm_sys_user.uk_xm_sys_user_account")) {
        errorMsg = "该登录账号已被使用，请使用其他账号";
      } else if (errorMessage.includes("uk_xm_sys_user_phone") || errorMessage.includes("xm_sys_user.uk_xm_sys_user_phone")) {
        errorMsg = "该手机号已被使用，请使用其他手机号";
      } else if (errorMessage.includes("uk_xm_sys_user_user_name") || errorMessage.includes("xm_sys_user.uk_xm_sys_user_user_name")) {
        errorMsg = "该姓名已被使用，请使用其他姓名";
      } else if (errorMessage.includes("account")) {
        errorMsg = "该登录账号已被使用，请使用其他账号";
      } else if (errorMessage.includes("phone")) {
        errorMsg = "该手机号已被使用，请使用其他手机号";
      } else if (errorMessage.includes("user_name") || errorMessage.includes("userName")) {
        errorMsg = "该姓名已被使用，请使用其他姓名";
      } else {
        errorMsg = "数据重复，请检查输入信息";
      }
    } else if (errorMessage.includes("operation_type")) {
      // 操作日志相关错误，存储到 localStorage 在首页显示
      errorMsg = "记录登录日志失败：operation_type 字段不能为空，但登录成功";
      // 存储错误信息到 localStorage，在首页显示
      localStorage.setItem('loginErrorInfo', JSON.stringify({
        title: '登录日志记录失败',
        message: errorMessage,
        time: new Date().toLocaleString()
      }));
      // 仍然返回数据，确保登录流程继续
      return data;
    } else if (data.code === 401) {
      errorMsg = "未登录或Token过期，请重新登录";
      localStorage.removeItem("token");
      localStorage.removeItem("userInfo");
      getAntdModal().confirm({
        title: "登录过期",
        content: "您的登录状态已过期，请重新登录",
        onOk: () => (window.location.href = "/Login"),
      });
    } else {
      errorMsg = data.msg || "请求失败";
    }

    // getAntdMessage().error(errorMsg);
    console.error("响应数据错误：", {
      url: response.config.url,
      code: data.code,
      msg: errorMessage
    });
    return Promise.reject(new Error(errorMessage));
  },
  (error) => {
    const status = error.response?.status;
    const responseData = error.response?.data;
    let errMsg = "系统错误，请稍后重试";

    console.error("响应拦截器错误：", error);
    console.error("错误详情：", {
      status,
      url: error.config?.url,
      responseData,
      message: error.message,
      stack: error.stack
    });

    switch (status) {
      case 401:
        errMsg = "未登录或Token过期，请重新登录";
        localStorage.removeItem("token");
        localStorage.removeItem("userInfo");
        getAntdModal().confirm({
          title: "登录过期",
          content: "您的登录状态已过期，请重新登录",
          onOk: () => (window.location.href = "/Login"),
        });
        break;
      case 403:
        errMsg = "无权限访问，请联系管理员";
        break;
      case 404:
        errMsg = "接口不存在（后端路径错误）";
        break;
      case 500:
        // 检查是否为重复字段错误
        console.log('500错误完整信息:', error);
        console.log('500错误response:', error.response);
        console.log('500错误responseData:', responseData);

        // 直接使用 error.message，因为错误消息似乎直接存储在这里
        const errorMessage = error.message || "";
        console.log('500错误信息:', errorMessage);

        if (errorMessage.includes("Duplicate entry") || (errorMessage.includes("SQLIntegrityConstraintViolationException") && !errorMessage.includes("operation_type"))) {
          // 更准确地识别错误类型，检查约束名
          if (errorMessage.includes("uk_xm_sys_user_account") || errorMessage.includes("xm_sys_user.uk_xm_sys_user_account")) {
            errMsg = "该登录账号已被使用，请使用其他账号";
          } else if (errorMessage.includes("uk_xm_sys_user_phone") || errorMessage.includes("xm_sys_user.uk_xm_sys_user_phone")) {
            errMsg = "该手机号已被使用，请使用其他手机号";
          } else if (errorMessage.includes("uk_xm_sys_user_user_name") || errorMessage.includes("xm_sys_user.uk_xm_sys_user_user_name")) {
            errMsg = "该姓名已被使用，请使用其他姓名";
          } else if (errorMessage.includes("account")) {
            errMsg = "该登录账号已被使用，请使用其他账号";
          } else if (errorMessage.includes("phone")) {
            errMsg = "该手机号已被使用，请使用其他手机号";
          } else if (errorMessage.includes("user_name") || errorMessage.includes("userName")) {
            errMsg = "该姓名已被使用，请使用其他姓名";
          } else {
            errMsg = "数据重复，请检查输入信息";
          }
        } else if (errorMessage.includes("operation_type")) {
          // 操作日志相关错误，存储到 localStorage 在首页显示
          errMsg = "记录登录日志失败：operation_type 字段不能为空，但登录成功";
          // 存储错误信息到 localStorage，在首页显示
          localStorage.setItem('loginErrorInfo', JSON.stringify({
            title: '登录日志记录失败',
            message: errorMessage,
            time: new Date().toLocaleString()
          }));
          // 仍然返回成功，确保登录流程继续
          return Promise.resolve({ success: true, data: null });
        } else {
          errMsg = "服务器错误（联系后端）";
        }

        console.log('最终错误消息:', errMsg);
        break;
      default:
        errMsg = responseData?.msg || responseData?.message || error.message || errMsg;
    }

    // getAntdMessage().error(errMsg);
    return Promise.reject(error);
  },
);

export default service;

