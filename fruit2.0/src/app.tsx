import React, { lazy, Suspense } from "react";
import { App as AntdApp } from "antd";
import AntdAppBridge from "@/utils/AntdAppBridge";
import DigitalHuman from "./components/DigitalHuman";
import { logout } from "@/utils/authUtils";

const AIAssistantFloat = lazy(() => import("./components/AIAssistantFloat"));

const LOGIN_PATH = "/login";
const publicPaths = [LOGIN_PATH, "/"];

const normalizePath = (pathname = "") => pathname.toLowerCase();

const isPublicPath = (pathname: string) => {
  const normalizedPathname = normalizePath(pathname);

  return publicPaths.some((path) => {
    const normalizedPath = normalizePath(path);

    if (normalizedPath === "/") {
      return normalizedPathname === "/" || normalizedPathname === "";
    }

    return (
      normalizedPathname === normalizedPath ||
      normalizedPathname.startsWith(`${normalizedPath}/`)
    );
  });
};

export function onRouteChange({ location }: any) {
  const pathname = location?.pathname || "";

  if (isPublicPath(pathname)) {
    return true;
  }

  const token = localStorage.getItem("token");
  const userInfoStr = localStorage.getItem("userInfo");

  if (!token || !userInfoStr) {
    if (normalizePath(pathname) !== LOGIN_PATH) {
      window.location.replace(LOGIN_PATH);
    }

    return false;
  }

  return true;
}

export async function getInitialState() {
  try {
    const userInfoStr = localStorage.getItem("userInfo");
    const userInfo = userInfoStr ? JSON.parse(userInfoStr) : null;
    const displayName = userInfo?.user_name || userInfo?.account || "未登录";

    return {
      name: displayName,
      userInfo,
    };
  } catch (error) {
    console.error("getInitialState error:", error);

    return {
      name: "未登录",
      userInfo: null,
    };
  }
}

export const layout = () => {
  return {
    logo: "https://www.logosc.cn/uploads/icon/2020/11/04/252ca448-672f-4ac9-bbc7-9952bd179625.png",
    title: "果蔬产销一体化系统",
    onLogoClick: (e: any) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }

      return false;
    },
    onTitleClick: (e: any) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }

      return false;
    },
    menuItemClick: () => true,
    logout: () => {
      logout();
    },
  };
};

const handleDigitalHumanClick = () => {
  window.openAIAssistant?.();
};

export function rootContainer(container: React.ReactNode) {
  return (
    <AntdApp>
      <AntdAppBridge />
      {container}
      <Suspense fallback={null}>
        <AIAssistantFloat />
      </Suspense>
      <DigitalHuman
        size={150}
        onClick={handleDigitalHumanClick}
        enableVoiceAssistant={false}
        autoStartVoiceAssistant={false}
      />
      <style>{`
        .ant-pro-global-header-logo,
        .ant-pro-global-header-logo a,
        .ant-pro-global-header-logo img,
        .ant-pro-global-header-logo h1,
        .ant-pro-sider-logo,
        .ant-pro-sider-logo a,
        .ant-pro-sider-logo img,
        .ant-pro-sider-logo h1 {
          pointer-events: none !important;
          cursor: default !important;
        }
      `}</style>
    </AntdApp>
  );
}
