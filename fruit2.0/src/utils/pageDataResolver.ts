import baseApi from '@/services/xm/baseApi';
import financeApi from '@/services/xm/financeApi';
import harvestingApi from '@/services/xm/harvestingApi';
import orderApi from '@/services/xm/orderApi';
import partnerApi from '@/services/xm/partnerApi';
import salaryApi from '@/services/xm/salaryApi';
import { exportSortingTasks } from '@/services/sorting';
import sortingApi from '@/services/xm/sortingApi';
import taskApi from '@/services/xm/taskApi';
import userApi from '@/services/xm/userApi';
import {
  captureCurrentPageData,
  createCapturedPageTable,
  type CapturedPageData,
  type CapturedPageTable,
} from '@/utils/pageDataCapture';

const DEFAULT_PAGE_SIZE = 500;
const MAX_PAGE_COUNT = 100;

type DatasetLoader = () => Promise<any>;

interface DatasetDefinition {
  name: string;
  load: DatasetLoader;
}

interface ProviderLoadResult {
  tables: CapturedPageTable[];
  notes: string[];
  analysisFile?: File;
}

interface PageDataProvider {
  pattern: RegExp;
  load: (match: RegExpMatchArray) => Promise<ProviderLoadResult>;
}

const extractListPayload = (response: any) => {
  if (Array.isArray(response)) {
    return {
      list: response,
      total: response.length,
    };
  }

  const list =
    response?.list ||
    response?.rows ||
    response?.records ||
    response?.data?.list ||
    response?.data?.rows ||
    response?.data?.records ||
    [];

  const normalizedList = Array.isArray(list) ? list : [];
  const total = Number(
    response?.total ||
    response?.data?.total ||
    normalizedList.length,
  );

  return {
    list: normalizedList,
    total: Number.isFinite(total) ? total : normalizedList.length,
  };
};

const fetchAllPages = async (
  requestPage: (params: { pageNum: number; pageSize: number }) => Promise<any>,
  pageSize: number = DEFAULT_PAGE_SIZE,
) => {
  const allRows: any[] = [];
  let expectedTotal = Number.POSITIVE_INFINITY;

  for (let pageNum = 1; pageNum <= MAX_PAGE_COUNT && allRows.length < expectedTotal; pageNum += 1) {
    const response = await requestPage({ pageNum, pageSize });
    const { list, total } = extractListPayload(response);

    if (pageNum === 1) {
      expectedTotal = total || list.length;
    }

    allRows.push(...list);

    if (list.length < pageSize) {
      break;
    }
  }

  return allRows;
};

const toTable = (name: string, data: any) => {
  if (Array.isArray(data)) {
    return createCapturedPageTable(name, data, { source: 'api' });
  }

  if (data && typeof data === 'object') {
    return createCapturedPageTable(name, [data], { source: 'api' });
  }

  return createCapturedPageTable(name, [{ value: data ?? null }], { source: 'api' });
};

const loadDatasets = async (datasets: DatasetDefinition[]): Promise<ProviderLoadResult> => {
  const settledResults = await Promise.allSettled(datasets.map(dataset => dataset.load()));
  const tables: CapturedPageTable[] = [];
  const notes: string[] = [];

  settledResults.forEach((result, index) => {
    const dataset = datasets[index];

    if (result.status === 'fulfilled') {
      tables.push(toTable(dataset.name, result.value));
      return;
    }

    const reason = result.reason instanceof Error ? result.reason.message : '未知错误';
    notes.push(`${dataset.name} 拉取失败: ${reason}`);
  });

  return { tables, notes };
};

const getExportFileExtension = (blob: Blob) => {
  if (blob.type.includes('csv')) {
    return 'csv';
  }

  return 'xlsx';
};

const createExportFile = (blob: Blob, baseName: string) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const extension = getExportFileExtension(blob);
  const mimeType = blob.type || (extension === 'csv'
    ? 'text/csv;charset=utf-8'
    : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

  return new File([blob], `${baseName}-${timestamp}.${extension}`, { type: mimeType });
};

const providers: PageDataProvider[] = [
  {
    pattern: /^\/order\/detail\/([^/]+)$/,
    load: async (match) => {
      const orderId = decodeURIComponent(match[1]);
      return loadDatasets([
        { name: '订单详情', load: () => orderApi.getOrderDetail(orderId) },
        { name: '订单明细', load: () => fetchAllPages((params) => orderApi.getItemList({ orderId, order_id: orderId, ...params })) },
        { name: '收货记录', load: () => fetchAllPages((params) => orderApi.getReceiveList({ orderId, order_id: orderId, ...params })) },
        { name: '物流记录', load: () => fetchAllPages((params) => orderApi.getLogisticsList({ orderId, order_id: orderId, ...params })) },
      ]);
    },
  },
  {
    pattern: /^\/order\/receive$/,
    load: async () => loadDatasets([
      { name: '收货记录', load: () => fetchAllPages(orderApi.getReceiveList) },
      { name: '订单列表', load: () => fetchAllPages(orderApi.getOrderList) },
      { name: '物流记录', load: () => fetchAllPages(orderApi.getLogisticsList) },
    ]),
  },
  {
    pattern: /^\/order\/logistics$/,
    load: async () => loadDatasets([
      { name: '物流记录', load: () => fetchAllPages(orderApi.getLogisticsList) },
      { name: '收货记录', load: () => fetchAllPages(orderApi.getReceiveList) },
      { name: '订单列表', load: () => fetchAllPages(orderApi.getOrderList) },
    ]),
  },
  {
    pattern: /^\/order\/inventory$/,
    load: async () => loadDatasets([
      { name: '果品库存', load: () => fetchAllPages(baseApi.getFruitInventoryList) },
      { name: '损耗记录', load: () => fetchAllPages(baseApi.getLossRecordList) },
      { name: '补货申请', load: () => fetchAllPages(baseApi.getReplenishList) },
      { name: '耗材使用记录', load: () => fetchAllPages(baseApi.getUsageList) },
    ]),
  },
  {
    pattern: /^\/order(?:\/list)?$/,
    load: async () => loadDatasets([
      { name: '订单列表', load: () => fetchAllPages(orderApi.getOrderList) },
    ]),
  },
  {
    pattern: /^\/system$/,
    load: async () => loadDatasets([
      { name: '角色列表', load: () => fetchAllPages(userApi.getRoleList) },
      { name: '权限列表', load: () => fetchAllPages(userApi.getPermissionList) },
      { name: '审计日志', load: () => fetchAllPages(baseApi.getLogList) },
    ]),
  },
  {
    pattern: /^\/staff\/list$/,
    load: async () => loadDatasets([
      { name: '员工列表', load: () => fetchAllPages(userApi.getUserListDetail) },
      { name: '角色列表', load: () => fetchAllPages(userApi.getRoleList) },
    ]),
  },
  {
    pattern: /^\/cooperation$/,
    load: async () => loadDatasets([
      { name: '合作方列表', load: () => fetchAllPages(partnerApi.getPartnerList) },
      { name: '主任务列表', load: () => fetchAllPages(taskApi.getTaskList) },
      { name: '合作方任务', load: () => fetchAllPages(partnerApi.getPartnerTaskList) },
      { name: '合作方结算', load: () => fetchAllPages(partnerApi.getSettlementList) },
    ]),
  },
  {
    pattern: /^\/finance\/records$/,
    load: async () => loadDatasets([
      { name: '财务台账', load: () => fetchAllPages(financeApi.getLedgerList) },
      { name: '任务列表', load: () => fetchAllPages(taskApi.getTaskList) },
    ]),
  },
  {
    pattern: /^\/finance\/salary$/,
    load: async () => loadDatasets([
      { name: '工资记录', load: () => fetchAllPages(salaryApi.getSalaryRecordList) },
      { name: '员工列表', load: () => fetchAllPages(userApi.getUserList) },
    ]),
  },
  {
    pattern: /^\/finance\/salary-rules$/,
    load: async () => loadDatasets([
      { name: '薪资规则', load: () => fetchAllPages(financeApi.getSalaryConfigList) },
      { name: '角色列表', load: () => fetchAllPages(userApi.getRoleList) },
    ]),
  },
  {
    pattern: /^\/finance\/partner-settlement$/,
    load: async () => loadDatasets([
      { name: '合作方结算', load: () => fetchAllPages(financeApi.getSettlementList) },
      { name: '合作方列表', load: () => fetchAllPages(partnerApi.getPartnerList) },
      { name: '合作方任务', load: () => fetchAllPages(partnerApi.getPartnerTaskList) },
    ]),
  },
  {
    pattern: /^\/finance\/simple-profit-analysis$/,
    load: async () => loadDatasets([
      { name: '财务台账', load: () => fetchAllPages(financeApi.getLedgerList) },
      { name: '月度盈亏汇总', load: () => financeApi.getLedgerSummary({}) },
    ]),
  },
  {
    pattern: /^\/factory\/packing\/index$/,
    load: async () => {
      const [datasetResult, exportResult] = await Promise.allSettled([
        loadDatasets([
          { name: '分果任务', load: () => fetchAllPages(sortingApi.getTaskList) },
          { name: '分果结果', load: () => fetchAllPages(sortingApi.getResultList) },
          { name: '质检复核', load: () => fetchAllPages(sortingApi.getReviewList) },
          { name: '分果等级配置', load: () => fetchAllPages(sortingApi.getGradeList) },
        ]),
        exportSortingTasks({}),
      ]);

      const notes: string[] = [];
      let tables: CapturedPageTable[] = [];
      let analysisFile: File | undefined;

      if (datasetResult.status === 'fulfilled') {
        tables = datasetResult.value.tables;
        notes.push(...datasetResult.value.notes);
      } else {
        const reason = datasetResult.reason instanceof Error ? datasetResult.reason.message : '未知错误';
        notes.push(`分果任务真实数据拉取失败: ${reason}`);
      }

      if (exportResult.status === 'fulfilled') {
        analysisFile = createExportFile(exportResult.value, 'sorting-task-export');
        notes.push('分析上传文件已对齐为分果任务列表导出文件。');
      } else {
        const reason = exportResult.reason instanceof Error ? exportResult.reason.message : '未知错误';
        notes.push(`分果任务导出文件获取失败，已回退为通用分析工作簿: ${reason}`);
      }

      return { tables, notes, analysisFile };
    },
  },
  {
    pattern: /^\/factory\/packing\/salaryCalculate$/,
    load: async () => loadDatasets([
      { name: '分果任务', load: () => fetchAllPages(sortingApi.getTaskList) },
      { name: '员工列表', load: () => fetchAllPages(userApi.getUserList) },
    ]),
  },
  {
    pattern: /^\/factory\/packing\/packingManage$/,
    load: async () => loadDatasets([
      { name: '分果任务', load: () => fetchAllPages(sortingApi.getTaskList) },
      { name: '分果等级配置', load: () => fetchAllPages(sortingApi.getGradeList) },
      { name: '员工列表', load: () => fetchAllPages(userApi.getUserList) },
    ]),
  },
  {
    pattern: /^\/factory\/harvest\/orderManage$/,
    load: async () => loadDatasets([
      { name: '采摘计划', load: () => fetchAllPages(taskApi.getPlanList) },
      { name: '任务列表', load: () => fetchAllPages(taskApi.getTaskList) },
      { name: '员工列表', load: () => fetchAllPages(userApi.getUserList) },
    ]),
  },
  {
    pattern: /^\/factory\/harvest\/assignment$/,
    load: async () => loadDatasets([
      { name: '采摘计划', load: () => fetchAllPages(taskApi.getPlanList) },
      { name: '任务列表', load: () => fetchAllPages(taskApi.getTaskList) },
      { name: '员工列表', load: () => fetchAllPages(userApi.getUserList) },
    ]),
  },
  {
    pattern: /^\/factory\/harvest\/view$/,
    load: async () => loadDatasets([
      { name: '采摘计划', load: () => fetchAllPages(taskApi.getPlanList) },
    ]),
  },
  {
    pattern: /^\/harvesting-manager\/resource-dispatch-tasks$/,
    load: async () => loadDatasets([
      { name: '采摘计划', load: () => fetchAllPages(harvestingApi.getPlanList) },
      { name: '采摘任务', load: () => fetchAllPages(harvestingApi.getHarvestingList) },
      { name: '地块资源', load: () => fetchAllPages(harvestingApi.getLandPlotList) },
      { name: '无人机设备', load: () => fetchAllPages(harvestingApi.getDeviceList) },
      { name: '员工列表', load: () => fetchAllPages(harvestingApi.getUserList) },
    ]),
  },
  {
    pattern: /^\/harvesting-manager\/report-history$/,
    load: async () => loadDatasets([
      { name: '日报记录', load: () => fetchAllPages(harvestingApi.getDailyReportList) },
      { name: '采摘计划', load: () => fetchAllPages(harvestingApi.getPlanList) },
      { name: '采摘任务', load: () => fetchAllPages(harvestingApi.getHarvestingList) },
    ]),
  },
  {
    pattern: /^\/harvesting-manager\/employee\/list$/,
    load: async () => loadDatasets([
      { name: '员工列表', load: () => fetchAllPages(userApi.getUserListDetail) },
      { name: '角色列表', load: () => fetchAllPages(userApi.getRoleList) },
    ]),
  },
  {
    pattern: /^\/dashboard$/,
    load: async () => loadDatasets([
      { name: '首页 KPI', load: () => harvestingApi.getDashboardKpi({}) },
      { name: '首页趋势', load: () => harvestingApi.getDashboardTrend({}) },
    ]),
  },
];

export const resolveCurrentPageData = async (): Promise<CapturedPageData> => {
  const pagePath = `${window.location.pathname}${window.location.search}`;
  const matchedProvider = providers.find(provider => provider.pattern.test(window.location.pathname));

  if (!matchedProvider) {
    return captureCurrentPageData();
  }

  const match = window.location.pathname.match(matchedProvider.pattern);
  if (!match) {
    return captureCurrentPageData();
  }

  try {
    const { tables, notes, analysisFile } = await matchedProvider.load(match);

    if (tables.length === 0) {
      const fallbackCapture = captureCurrentPageData();
      if (fallbackCapture.tables.length > 0) {
        return {
          ...fallbackCapture,
          notes: [...notes, '当前路由未拉到真实接口数据，已回退为页面表格视图。'],
          analysisFile,
        };
      }
    }

    return {
      pageTitle: document.title || '当前页面',
      pagePath,
      capturedAt: new Date().toISOString(),
      tables,
      totalRows: tables.reduce((sum, table) => sum + table.rowCount, 0),
      source: 'api',
      notes,
      analysisFile,
    };
  } catch (error: any) {
    const fallbackCapture = captureCurrentPageData();
    if (fallbackCapture.tables.length > 0) {
      return {
        ...fallbackCapture,
        notes: [error?.message || '真实数据源拉取失败，已回退为页面表格视图。'],
      };
    }

    throw error;
  }
};