import request from '@/utils/request';

// 生成任务ID
const generateTaskId = () => {
  const prefix = 'TASK';
  const timestamp = Date.now().toString().slice(-6);
  return `${prefix}${timestamp}`;
};

// 统一的主任务创建服务
export const createMainTask = async (taskData: any) => {
  // 确保所有必需字段都有值
  // 格式化日期为后端期望的格式：yyyy-MM-dd HH:mm:ss
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const defaultTaskData = {
    taskId: generateTaskId(),
    taskName: '默认任务',
    taskType: 'OTHER',
    taskQuantity: 1,  // 默认任务量
    taskStatus: '待分配',
    createTime: formatDate(new Date()),
    ...taskData
  };
  
  return await request.post('/task', defaultTaskData);
};

export default {
  createMainTask
};