import request from "@/utils/request";

/**
 * 分果厂管理模块API服务
 * 包含分果任务管理、合作方任务分配、分果结果上报、粗分任务、质检复核、合作方对账结算等功能
 */
export const sortingFactoryApi = {
  // ============ 分果任务管理 ============
  /**
   * 获取分果任务列表
   * @param {Object} params - 查询参数
   * @returns {Promise} - 返回任务列表数据
   */
  getSortingTaskList: (params: any) => {
    return request.get("/sorting/task/list", { params });
  },

  /**
   * 创建分果任务
   * @param {Object} data - 任务数据
   * @returns {Promise} - 返回创建结果
   */
  createSortingTask: (data: any) => {
    return request.post("/sorting/task", data);
  },

  /**
   * 分配分果任务
   * @param {Object} data - 分配数据
   * @returns {Promise} - 返回分配结果
   */
  assignSortingTask: (data: any) => {
    return request.put("/sorting/task/assign", data);
  },

  /**
   * 更新分果任务
   * @param {Object} data - 更新数据
   * @returns {Promise} - 返回更新结果
   */
  updateSortingTask: (data: any) => {
    return request.put("/sorting/task", data);
  },

  /**
   * 删除分果任务
   * @param {string} taskIds - 任务ID，多个ID用逗号分隔
   * @returns {Promise} - 返回删除结果
   */
  deleteSortingTask: (taskIds: string) => {
    return request.delete(`/sorting/task/${taskIds}`);
  },

  // ============ 合作方任务分配 ============
  /**
   * 获取合作方任务列表
   * @param {Object} params - 查询参数
   * @returns {Promise} - 返回任务列表数据
   */
  getPartnerTaskList: (params: any) => {
    return request.get("/partner/task/list", { params });
  },

  /**
   * 分配合作方任务
   * @param {Object} data - 分配数据
   * @returns {Promise} - 返回分配结果
   */
  assignPartnerTask: (data: any) => {
    return request.post("/partner/task/assign", data);
  },

  /**
   * 更新合作方任务
   * @param {Object} data - 更新数据
   * @returns {Promise} - 返回更新结果
   */
  updatePartnerTask: (data: any) => {
    return request.put("/partner/task", data);
  },

  /**
   * 取消合作方任务
   * @param {string} ids - 任务ID，多个ID用逗号分隔
   * @returns {Promise} - 返回取消结果
   */
  cancelPartnerTask: (ids: string) => {
    return request.delete(`/partner/task/${ids}`);
  },

  // ============ 分果结果上报 ============
  /**
   * 获取分果结果列表
   * @param {Object} params - 查询参数
   * @returns {Promise} - 返回结果列表数据
   */
  getSortingResultList: (params: any) => {
    return request.get("/sorting/result/list", { params });
  },

  /**
   * 创建分果结果
   * @param {Object} data - 结果数据
   * @returns {Promise} - 返回创建结果
   */
  createSortingResult: (data: any) => {
    return request.post("/sorting/result", data);
  },

  /**
   * 更新分果结果
   * @param {Object} data - 更新数据
   * @returns {Promise} - 返回更新结果
   */
  updateSortingResult: (data: any) => {
    return request.put("/sorting/result", data);
  },

  /**
   * 删除分果结果
   * @param {string} ids - 结果ID，多个ID用逗号分隔
   * @returns {Promise} - 返回删除结果
   */
  deleteSortingResult: (ids: string) => {
    return request.delete(`/sorting/result/${ids}`);
  },

  // ============ 粗分任务 (机器操作员) ============
  /**
   * 获取粗分任务列表
   * @param {Object} params - 查询参数
   * @returns {Promise} - 返回任务列表数据
   */
  getRoughList: (params: any) => {
    return request.get("/rough/list", { params });
  },

  /**
   * 创建粗分任务
   * @param {Object} data - 任务数据
   * @returns {Promise} - 返回创建结果
   */
  createRough: (data: any) => {
    return request.post("/rough", data);
  },

  /**
   * 获取粗分任务汇总
   * @param {string} taskId - 任务ID
   * @returns {Promise} - 返回汇总数据
   */
  getRoughSummary: (taskId: string) => {
    return request.get(`/rough/summary/${taskId}`);
  },

  // ============ 质检复核 ============
  /**
   * 获取质检复核列表
   * @param {Object} params - 查询参数
   * @returns {Promise} - 返回复核列表数据
   */
  getReviewList: (params: any) => {
    return request.get("/sorting/review/list", { params });
  },

  /**
   * 创建质检复核记录
   * @param {Object} data - 复核数据
   * @returns {Promise} - 返回创建结果
   */
  createReview: (data: any) => {
    return request.post("/sorting/review", data);
  },

  /**
   * 更新质检复核记录
   * @param {Object} data - 更新数据
   * @returns {Promise} - 返回更新结果
   */
  updateReview: (data: any) => {
    return request.put("/sorting/review", data);
  },

  // ============ 合作方对账结算 ============
  /**
   * 获取结算列表
   * @param {Object} params - 查询参数
   * @returns {Promise} - 返回结算列表数据
   */
  getSettlementList: (params: any) => {
    return request.get("/partner/settlement/list", { params });
  },

  /**
   * 生成结算单
   * @param {Object} data - 生成数据
   * @returns {Promise} - 返回生成结果
   */
  generateSettlement: (data: any) => {
    return request.post("/partner/settlement/generate", data);
  },

  /**
   * 确认结算
   * @param {Object} data - 确认数据
   * @returns {Promise} - 返回确认结果
   */
  confirmSettlement: (data: any) => {
    return request.post("/partner/settlement/confirm", data);
  },

  /**
   * 付款确认
   * @param {Object} data - 付款数据
   * @returns {Promise} - 返回付款结果
   */
  paySettlement: (data: any) => {
    return request.post("/partner/settlement/pay", data);
  },

  /**
   * 厂长确认分果任务完成（待确认 → 已完成）
   * @param {Object} data - 确认数据
   * @returns {Promise} - 返回确认结果
   */
  confirmSortingTask: (data: any) => {
    return request.post("/sorting/task/confirm-complete", data);
  },

  // ============ 分果聚合视图 ============
  /**
   * 获取分果聚合视图
   * @param {string} taskId - 任务ID
   * @returns {Promise} - 返回聚合视图数据
   */
  getSortingFullView: (taskId: string) => {
    return request.get(`/sorting/full/${taskId}`);
  },
};
