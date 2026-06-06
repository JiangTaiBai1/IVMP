import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Card,
  Row,
  Col,
  Form,
  InputNumber,
  Select,
  Button,
  Space,
  Tabs,
  Divider,
  message,
  Spin,
  Empty,
  Badge,
  Progress,
  Statistic,
  Tag,
  Calendar,
  Modal,
  Descriptions,
  Tooltip,
  Switch,
  Typography,
  DatePicker,
} from 'antd';
import {
  ArrowUpOutlined,
  BarChartOutlined,
  SearchOutlined,
  HistoryOutlined,
  ScheduleOutlined,
  StarOutlined,
  LockOutlined,
  UnlockOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  ReloadOutlined,
  DatabaseOutlined,
  AlertOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  UserOutlined,
  TeamOutlined,
  TruckOutlined,
  BoxOutlined,
  CalendarOutlined,
  RedoOutlined,
  UndoOutlined,
  MinusOutlined,
  CloseOutlined,
  MoonOutlined,
  SunOutlined,
  MonitorOutlined,
} from '@ant-design/icons';
const { Text } = Typography;
// // import { useDebounce } from 'ahooks';
import dayjs from 'dayjs';
import xmApi from '@/services/xm';
import { serializeJson } from '@/utils/harvestingUtil';
import { calculateResult, onRunPrediction } from './utils/helpers';
import { handlePredict, calculateReversePrediction, validatePredictionConsistency, extractFeatures } from './utils/prediction';
import { handleHistorySearch, handleHistoryReset, calculateTaskStats } from './utils/history';
import { useTheme } from './hooks/useTheme';
import { useStats } from './hooks/useStats';
import { useSalaryConfigs } from './hooks/useSalaryConfigs';
import { useWeather } from './hooks/useWeather';
import { useBackendData } from './hooks/useBackendData';
import { usePrediction } from './hooks/usePrediction';
import { usePlanManagement } from './hooks/usePlanManagement';
import { useHistory } from './hooks/useHistory';
import { fetchHarvestingManagers } from './services/taskService';
import { useExtractFeatures, useResourcePredictor } from './services/predictionService';
import { SmartPredictionResult, PlanRecommendationCard, ReversePredictionResultCard } from './components/PredictionResults';
import { StatsCards, TaskProgressTracking, AutomationProcessFlow } from './components/Dashboard';
import { ModelPerformanceMonitor, EffectMonitoringCard, LearningCenterModal, MonitoringCard } from './components/models';
import { SmartPredictionForm, ReversePredictionForm, ForwardPredictionForm, ReversePredictionCard } from './components/forms';

import { DayDifferenceModal, DetailModal } from './components/modals';
import { HistoryList } from './components/tables';
import { useTasks } from './hooks/useTasks';
import { useModelParameters } from './hooks/useModelParameters';
import { useLearningCenter } from './hooks/useLearningCenter';
import { usePredictions } from './hooks/usePredictions';
import { useDebounce } from './hooks/useDebounce';

const { Option } = Select;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;

// 环境因子配置
const envFactors = {
  terrain: [
    { label: '平原', key: 'plain', coefficient: 1 },
    { label: '丘陵', key: 'hilly', coefficient: 1.3 },
    { label: '山地', key: 'mountainous', coefficient: 1.6 },
  ],
  weather: [
    { label: '晴天', key: 'sunny', coefficient: 1 },
    { label: '多云', key: 'cloudy', coefficient: 1.1 },
    { label: '雨天', key: 'rainy', coefficient: 1.4 },
  ],
};

// 资源定额配置
const resourceQuota = {
  unitWeights: {
    large: 0.3,
    mid: 0.2,
    small: 0.1,
  },
  workerEfficiency: 25, // 每人每天采摘量(kg)
  droneEfficiency: 100, // 每架无人机每天采摘量(kg)
  truckCapacity: 500, // 每辆卡车容量(kg)
  boxCapacity: 10, // 每个箱子容量(kg)
};

export default function OrderManage() {
  // 状态管理
  const [loading, setLoading] = useState(false);
  const [forceUpdate, setForceUpdate] = useState(0);
  const [isReversePrediction, setIsReversePrediction] = useState(false);
  const [isSmartPrediction, setIsSmartPrediction] = useState(false);
  const [smartPredictionScenario, setSmartPredictionScenario] = useState('targetYield');
  const [smartPredictionForm] = Form.useForm();
  const [dayDifferenceData, setDayDifferenceData] = useState({
    userSpecifiedDays: 0,
    forwardAvgDays: 0,
    forwardResults: null,
    values: null,
  });

  // 防抖函数
  const { debounce } = useDebounce();



  // 使用自定义hooks
  const {
    plans,
    filteredPlans,
    setFilteredPlans,
    harvestingManagers,
    pagination,
    loading: taskLoading,
    fetchTaskList,
    handleTableChange
  } = useTasks();

  const {
    modelParameters,
    originalParameters,
    applyingParameters,
    parameterImpact,
    parameterSuggestion,
    accuracyChange,
    driftDetectionChange,
    speedChange,
    handleParameterChange,
    handleParameterAfterChange,
    applyParameters,
    resetParameters
  } = useModelParameters();

  const {
    showLearningCenter,
    hasVisitedLearningCenter,
    learningCenterStartTime,
    hasScrolledToBottom,
    canCloseLearningCenter,
    openLearningCenter,
    closeLearningCenter,
    handleScrollToBottom
  } = useLearningCenter();

  // 加载状态 ref，用于防止重复请求
  const isLoadingRef = useRef(false);

  // 使用主题hook
  const { darkMode, setDarkMode, theme } = useTheme();

  // 使用特征工程hook
  const extractFeatures = useExtractFeatures(envFactors, resourceQuota);

  // 使用机器学习预测器hook
  const resourcePredictor = useResourcePredictor(plans, extractFeatures);

  // 使用统计数据hook
  const stats = useStats(plans);

  // 使用安全的默认值
  const safeStats = {
    completedTasks: stats?.completedTasks ?? stats?.archivedPlans ?? 0,
    totalWorkers: stats?.totalWorkers ?? 0,
    avgEfficiency: stats?.avgEfficiency ?? 0,
    availableCapacity: stats?.availableCapacity ?? 0,
    pendingPlans: stats?.pendingPlans ?? 0,
    inProgressPlans: stats?.activePlans ?? stats?.inProgressPlans ?? 0,
  };

  // 使用计划管理hook
  const { addPlan, updatePlan, deletePlan } = usePlanManagement(
    setLoading,
    handleTableChange,
    fetchTaskList
  );

  // 使用历史记录hook
  const {
    currentHistory,
    setCurrentHistory,
    showHistorySearch,
    onHistorySearch,
    onHistoryReset,
    onHistoryView,
    onHistoryEdit,
    onHistoryDelete,
    toggleHistorySearch
  } = useHistory(
    plans,
    setFilteredPlans,
    handleTableChange
  );

  // 页面可见性变化时重新加载数据
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log('页面变为可见，重新加载数据');
        fetchTaskList();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchTaskList]);

  // 强制重新渲染以更新倒计时显示
  useEffect(() => {
    if (!showLearningCenter || canCloseLearningCenter) return;

    const timer = setInterval(() => {
      setForceUpdate(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [showLearningCenter, canCloseLearningCenter]);

  const [form] = Form.useForm();
  const [historySearchForm] = Form.useForm();
  const [planResult, setPlanResult] = useState<{
    f: any;
    b: any;
    r: any;
  } | null>(null);
  const [selectedKey, setSelectedKey] = useState<string>('r');
  const [editablePlan, setEditablePlan] = useState<any>(null);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null); // 修改为string类型，对应taskId
  const [modalState, setModalState] = useState({
    detail: false,
    dayDifference: false,
  });

  // 使用薪资配置hook
  const { salaryConfigs, loadingSalaryConfigs, fetchSalaryConfigs } = useSalaryConfigs();

  // 使用天气数据hook
  const { weatherForecast, loadingWeather, fetchWeatherData, fetchWeatherDataByDateRange } = useWeather();

  // 使用后端数据hook
  const { backendData, loadingBackendData, fetchBackendData } = useBackendData();

  // 使用预测hook
  const { runSmartPrediction, smartPredictionResult, setSmartPredictionResult, reversePredictionResult, loading: predictionLoading } = usePredictions();
  const { handlePredict, debouncedPredict, calculateReversePrediction } = usePrediction(
    setLoading,
    form,
    setIsReversePrediction,
    setDayDifferenceData,
    setModalState,
    setPlanResult,
    setEditablePlan,
    setSelectedKey,
    setSmartPredictionResult,
    undefined,  // onPredictionRecorded
    fetchTaskList,  // 传递fetchTaskList用于刷新任务列表
    setFilteredPlans,  // 传递setFilteredPlans用于重置筛选列表
    handleTableChange  // 传递handleTableChange用于重置分页
  );

  // 初始化加载任务列表和负责人列表
  useEffect(() => {
    fetchTaskList();
    fetchHarvestingManagers();
    fetchSalaryConfigs();
    fetchWeatherData();
  }, [fetchTaskList, fetchHarvestingManagers, fetchSalaryConfigs, fetchWeatherData]);

  return (
    <div
      style={{
        minHeight: '100vh',
        padding: '24px',
        background: darkMode
          ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
          : 'linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%)'
      }}
    >
      {/* 页面头部 */}
      <div style={{
        marginBottom: 32,
        padding: '24px 32px',
        background: darkMode ? 'rgba(255,255,255,0.05)' : '#ffffff',
        borderRadius: 16,
        boxShadow: darkMode
          ? '0 4px 20px rgba(0,0,0,0.3)'
          : '0 2px 16px rgba(0,0,0,0.06)',
        backdropFilter: 'blur(10px)'
      }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Space direction="vertical" size={4}>
              <h1 style={{
                margin: 0,
                fontSize: 28,
                fontWeight: 700,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.5px'
              }}>
                采摘规划智能预测
              </h1>
              <Text type="secondary" style={{ fontSize: 14 }}>
                基于真实数据的智能预测系统，优化资源配置与采摘计划
              </Text>
            </Space>
          </Col>
          <Col>
            <Space size={12}>
              <Tooltip title={darkMode ? '切换到亮色模式' : '切换到暗色模式'}>
                <Switch
                  checked={darkMode}
                  onChange={setDarkMode}
                  checkedChildren={<MoonOutlined />}
                  unCheckedChildren={<SunOutlined />}
                  style={{
                    background: darkMode ? '#667eea' : undefined
                  }}
                />
              </Tooltip>
              <Button
                icon={<ReloadOutlined />}
                onClick={() => fetchTaskList()}
                loading={taskLoading}
              >
                刷新数据
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      {/* 统计卡片区域 - 使用真实数据 */}
      <StatsCards
        stats={{
          availableCapacity: safeStats.availableCapacity,
          pendingPlans: safeStats.pendingPlans,
          activePlans: safeStats.inProgressPlans,
          archivedPlans: safeStats.completedTasks,
          avgPrecision: 0.85
        }}
        theme={theme}
        darkMode={darkMode}
      />

      {/* 主要内容区域 - 优化布局 */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        {/* 智能预测配置 */}
        <Col xs={24} sm={12} md={12} lg={12} xl={12}>
          <div style={{
            boxShadow: darkMode
              ? '0 4px 20px rgba(0,0,0,0.3)'
              : '0 2px 16px rgba(0,0,0,0.08)',
            borderRadius: 16,
            background: darkMode ? 'rgba(255,255,255,0.05)' : '#ffffff',
            border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            height: '100%',
            padding: '24px'
          }}>
            <div style={{ marginBottom: 24 }}>
              <Space>
                <DatabaseOutlined style={{ fontSize: 18, color: '#667eea' }} />
                <span style={{
                  color: theme.textPrimary,
                  fontSize: 16,
                  fontWeight: 600
                }}>
                  智能预测配置
                </span>
                <Badge
                  count={isSmartPrediction ? '智能模式' : '常规模式'}
                  style={{
                    background: isSmartPrediction
                      ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                      : 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
                  }}
                />
              </Space>
              <div style={{ marginTop: 12 }}>
                <Space wrap>
                  <Button
                    type={isSmartPrediction ? 'primary' : 'default'}
                    icon={<BarChartOutlined />}
                    onClick={() => { setIsSmartPrediction(true); setPlanResult(null); }}
                    style={isSmartPrediction ? {
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      border: 'none'
                    } : undefined}
                  >
                    智能预测
                  </Button>
                  <Button
                    type={!isSmartPrediction ? 'primary' : 'default'}
                    icon={<ReloadOutlined />}
                    onClick={() => { setIsSmartPrediction(false); }}
                  >
                    常规预测
                  </Button>
                  <Button
                    type={isReversePrediction ? 'primary' : 'default'}
                    icon={<RedoOutlined />}
                    onClick={() => setIsReversePrediction(!isReversePrediction)}
                    danger={isReversePrediction}
                  >
                    {isReversePrediction ? '正向' : '逆向'}
                  </Button>
                </Space>
              </div>
            </div>
            <div style={{ height: 'calc(100% - 80px)' }}>
              {isSmartPrediction ? (
                <SmartPredictionForm
                  form={smartPredictionForm}
                  smartPredictionScenario={smartPredictionScenario}
                  onScenarioChange={setSmartPredictionScenario}
                  onFinish={(values) => {
                    handlePredict(values, salaryConfigs, weatherForecast, smartPredictionScenario);
                  }}
                  onValuesChange={(values) => {
                    if (values.dateRange && values.dateRange[0] && values.dateRange[1]) {
                      const startDate = dayjs(values.dateRange[0]).format('YYYY-MM-DD');
                      const endDate = dayjs(values.dateRange[1]).format('YYYY-MM-DD');
                      fetchWeatherDataByDateRange(startDate, endDate);
                    }
                  }}
                  loading={loading}
                  loadingWeather={loadingWeather}
                  weatherForecast={weatherForecast}
                  theme={theme}
                />
              ) : isReversePrediction ? (
                <ReversePredictionForm
                  form={form}
                  onFinish={calculateReversePrediction}
                  loading={loading}
                  theme={theme}
                />
              ) : (
                <ForwardPredictionForm
                  form={form}
                  onRunPrediction={(values) => {
                    if (!resourceQuota?.unitWeights) return;
                    onRunPrediction(
                      values,
                      undefined,
                      setPlanResult,
                      setEditablePlan,
                      setSelectedKey,
                      resourcePredictor,
                      extractFeatures,
                      envFactors,
                      resourceQuota,
                      editingPlanId
                    );
                  }}
                  envFactors={envFactors}
                  resourceQuota={resourceQuota}
                  harvestingManagers={harvestingManagers || []}
                  fruitQuantityResult={null}
                  submitting={loading}
                  message={message}
                  theme={theme}
                />
              )}
            </div>
          </div>
        </Col>

        {/* 右侧：预测结果 */}
        <Col xs={24} sm={12} md={12} lg={12} xl={12}>
          {/* 预测结果卡片 */}
          <Card
            title={
              <Space>
                <BarChartOutlined style={{
                  fontSize: 16,
                  color: smartPredictionResult ? '#52c41a' : '#1890ff'
                }} />
                <span style={{ color: theme.textPrimary, fontWeight: 600 }}>
                  {smartPredictionResult ? '智能预测结果' : '预测结果'}
                </span>
              </Space>
            }
            style={{
              boxShadow: darkMode
                ? '0 4px 20px rgba(0,0,0,0.3)'
                : '0 2px 16px rgba(0,0,0,0.08)',
              borderRadius: 16,
              background: darkMode ? 'rgba(255,255,255,0.05)' : '#ffffff',
              border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              height: '100%'
            }}
            bodyStyle={{
              background: 'transparent',
              color: theme.textPrimary,
              padding: '24px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <div style={{ flex: 1 }}>
              {isSmartPrediction && smartPredictionResult ? (
                <SmartPredictionResult
                  smartPredictionResult={smartPredictionResult}
                  theme={theme}
                />
              ) : !isSmartPrediction && planResult ? (
                <PlanRecommendationCard
                  planResult={planResult}
                  selectedKey={selectedKey}
                  editablePlan={editablePlan || {}}
                  editingPlanId={editingPlanId}
                  form={form}
                  envFactors={envFactors}
                  theme={theme}
                  loading={loading}
                  onSelectPlan={setSelectedKey}
                  onUpdateEditablePlan={setEditablePlan}
                  onUpdatePlanResult={setPlanResult}
                  onGenerateSchedule={() => message.info('排班功能开发中')}
                  onSendPlan={() => message.info('下发功能开发中')}
                  onExecutePlan={() => addPlan(editablePlan)}
                />
              ) : (
                <Empty
                  description="暂无预测结果，请先配置参数并运行预测"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  style={{ padding: '60px 0', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                />
              )}
            </div>
          </Card>
        </Col>
      </Row>

      {/* 机器学习模型性能监控 */}
      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24}>
          <Card
            title={
              <Space>
                <MonitorOutlined style={{ fontSize: 18, color: '#1890ff' }} />
                <span style={{ color: theme.textPrimary, fontSize: 16, fontWeight: 600 }}>机器学习模型性能监控</span>
              </Space>
            }
            style={{
              boxShadow: darkMode
                ? '0 4px 20px rgba(0,0,0,0.3)'
                : '0 2px 16px rgba(0,0,0,0.08)',
              borderRadius: 16,
              background: darkMode ? 'rgba(255,255,255,0.05)' : '#ffffff',
              border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
            }}
            bodyStyle={{
              background: 'transparent',
              color: theme.textPrimary,
              padding: '24px'
            }}
          >
            <ModelPerformanceMonitor
              driftCounter={0}
              modelParameters={modelParameters}
              originalParameters={originalParameters}
              applyingParameters={applyingParameters}
              onParameterChange={handleParameterChange}
              onParameterAfterChange={handleParameterAfterChange}
              onApplyParameters={applyParameters}
              onResetParameters={resetParameters}
              onOpenLearningCenter={openLearningCenter}
              theme={theme}
            />
          </Card>
        </Col>
      </Row>

      {/* 自动化流程 */}
      {planResult && (
        <div style={{ marginTop: 24 }}>
          <AutomationProcessFlow visible={!!planResult} />
        </div>
      )}

      {/* 历史记录列表 - 使用真实数据 */}
      <div style={{ marginTop: 24 }}>
        <HistoryList
          plans={plans}
          filteredPlans={filteredPlans}
          showHistorySearch={showHistorySearch}
          harvestingManagers={harvestingManagers}
          pagination={pagination}
          theme={theme}
          darkMode={darkMode}
          historySearchForm={historySearchForm}
          onToggleSearch={toggleHistorySearch}
          onHistorySearch={onHistorySearch}
          onHistoryReset={onHistoryReset}
          onTableChange={handleTableChange}
          onHistoryView={onHistoryView}
          onHistoryEdit={onHistoryEdit}
          onHistoryDelete={onHistoryDelete}
        />
      </div>

      {/* 模态框 */}
      <LearningCenterModal
        visible={showLearningCenter}
        onClose={closeLearningCenter}
        hasScrolledToBottom={hasScrolledToBottom}
        canClose={canCloseLearningCenter}
        onScrollToBottom={handleScrollToBottom}
        theme={theme}
        darkMode={darkMode}
      />

      <DetailModal
        visible={modalState.detail}
        currentHistory={currentHistory}
        onCancel={() => setModalState((s) => ({ ...s, detail: false }))}
      />

      <DayDifferenceModal
        visible={modalState.dayDifference}
        data={dayDifferenceData}
        onOk={(selectedKey) => {
          setPlanResult(dayDifferenceData.forwardResults);
          setEditablePlan(dayDifferenceData.forwardResults[selectedKey]);
          setSelectedKey(selectedKey);
          setModalState((s) => ({ ...s, dayDifference: false }));
        }}
        onCancel={() => setModalState((s) => ({ ...s, dayDifference: false }))}
      />
    </div>
  );
}
