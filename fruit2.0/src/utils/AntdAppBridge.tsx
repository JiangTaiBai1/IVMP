import React, { useEffect } from "react";
import { App } from "antd";
import { setAntdAppApis } from "./antdAppState";

const AntdAppBridge: React.FC = () => {
  const apis = App.useApp();

  useEffect(() => {
    setAntdAppApis(apis as any);
  }, [apis]);

  return null;
};

export default AntdAppBridge;
