import {
  TaskType,
  HarvestingTask,
  PlanSchemes,
  ActualData,
} from "@/types/harvesting";

/**
 * 生成带前缀的任务ID（默认使用task-前缀）
 * 随机串采用32位UUID截短为18位，保证唯一性且符合varchar32规范
 * @param type 任务类型，默认使用task-
 * @returns 格式：task-xxxxxxxxxxxxxxxxxx
 */
export function generateTaskId(type: string = "task"): string {
  // 生成32位UUID，去除横杠后截短为18位，避免ID过长
  const randomStr = crypto.randomUUID().replace(/-/g, "").substring(0, 18);
  // 拼接前缀，最终ID长度约22位，符合varchar32要求
  return `${type}-${randomStr}`;
}

/**
 * JSON序列化：对象转字符串（用于存储planSchemes/actualData到后端）
 * 做空值/非对象兜底，避免后端解析失败
 * @param data 待序列化对象
 * @returns 标准JSON字符串
 */
export function serializeJson(data: any): string {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "{}";
  }
  // 过滤undefined，替换为null
  return JSON.stringify(data, (_, value) =>
    value === undefined ? null : value,
  );
}

/**
 * JSON解析：字符串转指定类型对象（用于读取后端planSchemes/actualData）
 * 做解析异常兜底，避免页面崩溃
 * @param str 后端返回的JSON字符串
 * @returns 解析后的指定类型对象
 */
export function parseJson<T = any>(str: string): T {
  if (!str || str === "{}" || str === "null") {
    return {} as T;
  }
  try {
    return JSON.parse(str) as T;
  } catch (error) {
    console.error(`JSON解析失败：${error}，原始字符串：${str}`);
    return {} as T;
  }
}

/**
 * 从任务ID自动判断任务类型（通过前缀pred-/act-）
 * @param taskId 任务ID（pred-xxx/act-xxx）
 * @returns 任务类型pred/act | null（ID格式错误返回null）
 */
export function getTaskTypeById(taskId: string): TaskType | null {
  if (!taskId || typeof taskId !== "string") return null;
  if (taskId.startsWith("pred-")) return "pred";
  if (taskId.startsWith("act-")) return "act";
  return null;
}

/**
 * 计算预测值与实际值的偏差率（保留2位小数）
 * @param pred 预测值（规划方案值）
 * @param actual 实际值（执行反馈值）
 * @returns 偏差率(%)
 */
export function calculateDriftRate(pred: number, actual: number): number {
  if (pred === 0) return actual === 0 ? 0 : 100.0;
  return Number(((Math.abs(actual - pred) / pred) * 100).toFixed(2));
}

/**
 * 校验任务ID是否符合规范
 * @param taskId 任务ID
 * @returns 布尔值：是否符合pred-随机串/act-随机串规则
 */
export function validateTaskId(taskId: string): boolean {
  if (!taskId) return false;
  // 正则匹配：前缀pred-/act- + 至少8位随机串（字母+数字）
  const reg = /^(pred|act)-[0-9a-fA-F]{8,}$/;
  return reg.test(taskId);
}

/**
 * 解析任务列表：统一处理JSON字段+ID校验+字段映射
 * @param list 后端返回的原始任务列表
 * @returns 格式化后的HarvestingTask数组
 */
export function formatTaskList(list: any[]): HarvestingTask[] {
  return list.map((item) => {
    // ID校验，不符合则控制台警告
    if (!validateTaskId(item.taskId)) {
      console.warn(`任务ID格式不规范：${item.taskId}，请检查后端生成规则`);
    }
    
    // 从taskId前缀推断任务类型
    const taskType = getTaskTypeById(item.taskId) || "pred";
    
    // 尝试从remark字段中解析额外数据
    let extraData = {};
    if (item.remark) {
      try {
        extraData = parseJson(item.remark);
      } catch (error) {
        console.warn("解析remark字段失败：", error);
      }
    }
    
    return {
      ...item,
      // 字段映射
      taskId: item.taskId,
      taskType: taskType,
      taskName: extraData.taskName || item.taskName || `采摘任务_${taskType === "pred" ? "预测" : "实际"}`,
      manager: extraData.manager || item.manager || item.reportUserName || "未设置",
      managerId: extraData.managerId || item.managerId || item.reportUserId || "",
      area: extraData.area || item.area || item.harvestArea || "",
      priority: extraData.priority || item.priority || "中",
      estimatedWeight: extraData.estimatedWeight || item.estimatedWeight || 0,
      status: item.status || item.taskStatus || "待处理",
      createTime: item.createTime || item.reportTime || "",
      archiveTime: item.archiveTime || "",
      relationTaskId: item.relationTaskId || "",
      planId: item.planId || "",
      // 解析规划方案（优先从extraData中获取）
      planSchemes: extraData.planSchemes || parseJson<PlanSchemes>(item.planSchemes),
      // 解析实际执行数据（优先从extraData中获取）
      actualData: extraData.actualData || parseJson<ActualData>(item.actualData),
    } as HarvestingTask;
  });
}
