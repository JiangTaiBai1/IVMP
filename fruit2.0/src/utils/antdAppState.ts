import { message as staticMessage, Modal as staticModal } from "antd";

type AntdAppApis = {
  message?: any;
  modal?: any;
  notification?: any;
};

let apis: AntdAppApis = {};

export const setAntdAppApis = (next: AntdAppApis) => {
  apis = next || {};
};

export const getAntdMessage = () => {
  return apis.message || staticMessage;
};

export const getAntdModal = () => {
  return apis.modal || staticModal;
};
