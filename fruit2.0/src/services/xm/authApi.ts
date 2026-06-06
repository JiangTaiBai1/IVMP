// src/services/xm/authApi.ts
import request from "@/utils/request";

// 认证接口封装
export const authApi = {
  // 登录
  login: (data: { account: string; password: string; code?: string; uuid?: string }) => {
    const payload: any = {
      // RuoYi 标准字段
      username: data.account,
      password: data.password,
      code: data.code,
      uuid: data.uuid,
      // 兼容后端若仍使用 account 字段
      account: data.account,
    };
    return request({
      // 统一标准：/prod-api/xm/user/login（拦截器自动补齐 /xm 前缀）
      url: "/user/login",
      method: "post",
      data: payload,
    });
  },

  // 登出
  logout: () => {
    return request({
      url: "/user/logout",
      method: "get",
    });
  },
};