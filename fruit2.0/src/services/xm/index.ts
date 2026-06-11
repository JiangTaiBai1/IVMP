// src/services/xm/index.ts
// 使用默认导入的方式导入API模块
import harvestingApi from "./harvestingApi";
import userApi from "./userApi";
import orderApi from "./orderApi";
import taskApi from "./taskApi";
import salaryApi from "./salaryApi";
import baseApi from "./baseApi";
import partnerApi from "./partnerApi";
import sortingApi from "./sortingApi";

// Re-export the CRUD factory for use outside the xm module
export { createCrudApi } from "./crudFactory";
export type { CrudApi, CrudApiOptions } from "./crudFactory";

// 统一导出所有子模块 API
export default {
  harvestingApi,
  userApi,
  orderApi,
  taskApi,
  salaryApi,
  baseApi,
  partnerApi,
  sortingApi,
};
