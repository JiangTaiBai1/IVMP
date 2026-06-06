// Type definitions for assignment module
// 统一使用 camelCase，与 Java 后端 Jackson 序列化输出一致

export interface PersistPlan {
    taskId: string;                 // 任务ID (xm_task.task_id)
    planId: string;                 // 关联规划ID (xm_task_plan.plan_id)
    name: string;                   // 任务名称
    harvestArea: string;            // 采摘区域
    harvestRoute?: string;          // 采摘路线
    droneId?: string;               // 无人机ID
    operatorId?: string;            // 操作员ID
    salaryStandard: number;         // 薪资标准
    laborFee?: number;              // 劳务费
    taskStatus: '待执行' | '执行中' | '已完成' | '已归档';  // 任务状态
    reportUserId: string;           // 上报人ID
    reportTime: string;             // 上报时间
    startTime?: string;             // 开始时间
    endTime?: string;               // 结束时间
    remark?: string;                // 备注
    planData?: string;              // 完整任务数据（JSON格式）
    executeRemark?: string;         // 执行备注
    estimatedOutput: number;        // 预期重量
    priority: string;               // 优先级
    manager: string;                // 负责人
    inputData: {
        large: number;
        mid: number;
        small: number;
    };
    schemes: {
        recommended: {
            workers: number;
            drones: number;
            trucks: number;
            boxes: number;
            days: number;
            weight: string;
        };
    };
    actualData?: {
        usedWorkers: number;
        usedDrones: number;
        usedTrucks: number;
        usedBoxes: number;
        usedDays: number;
        usedTime: number;
        driftReason?: string;
        feedbackStatus: boolean;
    };
    createTime: string;             // 创建时间
    archiveTime?: string;           // 归档时间
    date?: string;                  // 任务日期
}

export interface PackingTask {
    detailId: string;               // 详情ID (xm_task_packing.detail_id)
    taskId: string;                 // 关联任务ID
    packingSpec: string;            // 打包规格
    packingQuantity: number;        // 打包数量
    consumableType: string;         // 耗材类型
    completeTime?: string;          // 完成时间
    recordUserId: string;           // 记录人ID
}

export interface PackingBox {
    boxId: string;                  // 箱ID (xm_packing_box.box_id)
    taskId: string;                 // 关联任务ID
    boxCode: string;                // 箱码/箱号
    packingSpec?: string;           // 打包规格
    quantity?: number;              // 装箱数量
    netWeight?: number;             // 净重
    grossWeight?: number;           // 毛重
    currentHolderUserId?: string;   // 当前持有人ID
    boxStatus: string;              // 箱状态
    packTime?: string;              // 打包时间
    remark?: string;                // 备注
    createTime: string;             // 创建时间
    updateTime: string;             // 更新时间
}

export interface PaginationState {
    todo: { current: number; pageSize: number };
    doing: { current: number; pageSize: number };
    done: { current: number; pageSize: number };
}

export type StatusKey = 'todo' | 'doing' | 'done';

export type TaskStatus = '待执行' | '执行中' | '已完成' | '已归档';
export type BoxStatus = 'PACKED' | 'HANDED_OVER' | 'IN_TRANSIT' | 'DELIVERED';