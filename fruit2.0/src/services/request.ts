// src/services/request.ts
// 统一服务层请求封装：复用 src/utils/request.ts 的 axios 实例与拦截器

import type { AxiosRequestConfig } from "axios";
import service from "@/utils/request";

type Params = Record<string, any> | undefined;

type GetArg =
  | Params
  | (AxiosRequestConfig & {
      params?: any;
    });

const looksLikeAxiosConfig = (arg: any): arg is AxiosRequestConfig => {
  if (!arg || typeof arg !== "object") return false;
  return (
    "params" in arg ||
    "headers" in arg ||
    "responseType" in arg ||
    "timeout" in arg ||
    "signal" in arg
  );
};

export const request = {
  get: <T = any>(url: string, paramsOrConfig?: GetArg): Promise<T> => {
    if (looksLikeAxiosConfig(paramsOrConfig)) {
      return service.get(url, paramsOrConfig);
    }
    return service.get(url, { params: paramsOrConfig });
  },

  post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    return service.post(url, data, config);
  },

  put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    return service.put(url, data, config);
  },

  delete: <T = any>(url: string, paramsOrConfig?: GetArg): Promise<T> => {
    if (looksLikeAxiosConfig(paramsOrConfig)) {
      return service.delete(url, paramsOrConfig);
    }
    return service.delete(url, { params: paramsOrConfig });
  },
};

export default service;
