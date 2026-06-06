import request from '@/utils/request';

const STATUS_LABEL_MAP: Record<string, string> = {
  PENDING: '待分配',
  ASSIGNED: '待分配',
  IN_PROGRESS: '进行中',
  COMPLETED: '已完成',
  QUALITY_CHECK: '进行中',
  APPROVED: '已完成',
  REJECTED: '待分配',
  EXCEPTION: '进行中',
  待处理: '待分配',
  待分配: '待分配',
  执行中: '进行中',
  进行中: '进行中',
  已完成: '已完成',
};

const GRADE_ID_MAP: Record<string, string> = {
  GRADE001: 'GRADE_A',
  GRADE002: 'GRADE_B',
  GRADE003: 'GRADE_C',
  GRADE004: 'GRADE_D',
  GRADE005: 'SUBSTANDARD',
};

const createEmptyGradeDistribution = () => ({
  GRADE_A: 0,
  GRADE_B: 0,
  GRADE_C: 0,
  GRADE_D: 0,
  SUBSTANDARD: 0,
});

const extractListPayload = (response: any) => {
  if (Array.isArray(response)) {
    return {
      list: response,
      total: response.length,
    };
  }

  const nested = response?.data || response?.result || {};
  const list =
    response?.list ||
    response?.rows ||
    response?.records ||
    nested?.list ||
    nested?.rows ||
    nested?.records ||
    nested?.data ||
    [];

  const total =
    response?.total ||
    response?.count ||
    nested?.total ||
    nested?.count ||
    (Array.isArray(list) ? list.length : 0);

  return {
    list: Array.isArray(list) ? list : [],
    total: Number(total || 0),
  };
};

const normalizeTaskListParams = (params?: any) => {
  if (!params) {
    return params;
  }

  return {
    ...params,
    taskId: params.taskId,
    fruitType: params.fruitType,
    batchNo: params.batchNo,
    sortStatus: params.sortStatus,
    assignUserId: params.assignUserId,
  };
};

const normalizeResultListParams = (params?: any) => {
  if (!params) {
    return params;
  }

  return {
    ...params,
    taskId: params.taskId,
    gradeId: params.gradeId,
  };
};

const normalizeTaskStatus = (status?: string) => STATUS_LABEL_MAP[status || ''] || status || '待分配';

const normalizeSortingTask = (item: any) => ({
  ...item,
  taskId: item.taskId || item.id || '',
  fruitType: item.fruitType || item.fruit || '-',
  batchNo: item.batchNo || item.batch || '-',
  sortStatus: normalizeTaskStatus(item.sortStatus || item.taskStatus || item.status),
  assignUserId: item.assignUserId || item.principalId || '-',
  startTime: item.startTime || null,
  endTime: item.endTime || null,
  remark: item.remark || item.note || '',
});

const normalizeSortingResult = (item: any) => ({
  ...item,
  resultId: item.resultId || item.id || '',
  taskId: item.taskId || '',
  gradeId: item.gradeId || item.grade || 'GRADE001',
  quantity: Number(item.quantity || item.count || 0),
  weight: Number(item.weight || item.sortedWeight || 0),
  badWeight: Number(item.badWeight || item.lossWeight || 0),
  recordUserId: item.recordUserId || '-',
  recordTime: item.recordTime || null,
  remark: item.remark || item.note || '',
});

const summarizeTasks = (list: any[]) => {
  const total = list.length;
  const completed = list.filter((item) => item.sortStatus === '已完成').length;
  const inProgress = list.filter((item) => item.sortStatus === '进行中').length;
  const pending = total - completed - inProgress;

  return { total, completed, inProgress, pending };
};

const summarizeResults = (list: any[]) => {
  const gradeDistribution = createEmptyGradeDistribution();
  let totalWeight = 0;
  let sortedWeight = 0;

  list.forEach((item) => {
    const weight = Number(item.weight || 0);
    const badWeight = Number(item.badWeight || 0);
    const gradeKey = GRADE_ID_MAP[item.gradeId || ''] || item.gradeId || 'GRADE_A';

    totalWeight += weight + badWeight;
    sortedWeight += weight;

    if (Object.prototype.hasOwnProperty.call(gradeDistribution, gradeKey)) {
      gradeDistribution[gradeKey as keyof typeof gradeDistribution] += weight;
    }
  });

  return {
    totalWeight,
    sortedWeight,
    gradeDistribution,
  };
};

export const getSortingTaskList = async (params?: any) => {
  const response: any = await request.get('/sorting/task/list', { params: normalizeTaskListParams(params) });
  const { list, total } = extractListPayload(response);

  return {
    list: list.map(normalizeSortingTask),
    total,
  };
};

export const getSortingTaskDetail = (id: string) => {
  return request.get(`/sorting/task/${id}`);
};

export const getSortingStatistics = async () => {
  const [taskData, resultData] = await Promise.all([
    getSortingTaskList({ pageNum: 1, pageSize: 1000 }),
    getSortingResultList({ pageNum: 1, pageSize: 1000 }),
  ]);

  return {
    ...summarizeTasks(taskData.list),
    ...resultData.summary,
    resultCount: resultData.total,
  };
};

export const getSortingResultList = async (params?: any) => {
  const response: any = await request.get('/sorting/result/list', { params: normalizeResultListParams(params) });
  const { list, total } = extractListPayload(response);
  const normalizedList = list.map(normalizeSortingResult);

  return {
    list: normalizedList,
    total,
    summary: summarizeResults(normalizedList),
  };
};

export const createSortingTask = (data: any) => {
  return request.post('/sorting/task', data);
};

export const updateSortingTask = (data: any) => {
  return request.put('/sorting/task', data);
};

export const deleteSortingTask = (id: string) => {
  return request.delete(`/sorting/task/${id}`);
};

export const assignTaskToSorter = (id: string, data: any) => {
  return request.put('/sorting/task/assign', {
    taskId: id,
    assignUserId: data.sorterId,
  });
};

export const assignTaskToPartner = (id: string, data: any) => {
  return request.put('/sorting/task/assign', {
    taskId: id,
    assignUserId: data.partnerId,
  });
};

export const acceptTask = (id: string) => {
  return request.post(`/sorting/task/${id}/accept`);
};

export const startSorting = (id: string) => {
  return request.put('/sorting/task', { taskId: id, taskStatus: 'IN_PROGRESS' });
};

export const recordSortingResult = (id: string, data: any) => {
  return request.post('/sorting/result', {
    taskId: id,
    ...data,
  });
};

export const completeSortingTask = (id: string, data: any) => {
  return request.put('/sorting/task', { taskId: id, taskStatus: 'COMPLETED' });
};

export const submitQualityCheck = (id: string, data: any) => {
  return request.post('/sorting/review', {
    taskId: id,
    ...data,
  });
};

export const reportException = (id: string, data: any) => {
  return request.post('/sorting/task', {
    taskId: id,
    ...data,
  });
};

export const handleException = (id: string, data: any) => {
  return request.put('/sorting/task', {
    taskId: id,
    ...data,
  });
};

export const exportSortingTasks = (params?: any) => {
  return request.post('/sorting/task/export', params, { responseType: 'blob' });
};
