// src/utils/auth.ts
/**
 * 从localStorage获取token
 */
export function getToken() {
  return localStorage.getItem("token") || "";
}

/**
 * 设置token到localStorage
 */
export function setToken(token: string) {
  return localStorage.setItem("token", token);
}

/**
 * 移除localStorage中的token
 */
export function removeToken() {
  return localStorage.removeItem("token");
}
