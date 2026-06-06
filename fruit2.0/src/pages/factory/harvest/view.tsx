import GlobalHeader from '@/components/GlobalHeader';
import xmApi from '@/services/xm';
import { generateTaskId, serializeJson, parseJson } from '@/utils/harvestingUtil';
import { getPersistPlans } from './utils';

import {
    AlertOutlined,
    ArrowLeftOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    DownloadOutlined,
    EyeOutlined,
    HistoryOutlined,
    ReloadOutlined,
    SafetyCertificateOutlined,
    SearchOutlined,
} from '@ant-design/icons';
import {
    Badge,
    Button,
    Card,
    Col,
    Descriptions,
    Divider,
    Empty,
    Input,
    message,
    Modal,
    Row,
    Select,
    Skeleton,
    Space,
    Statistic,
    Table,
    Tag,
    Typography,
} from 'antd';
import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import './view.css';

// Import new components
import AnimatedNumber from './components/AnimatedNumber';
import TimelineView from './components/TimelineView';
import MiniDashboard from './components/MiniDashboard';
import EnhancedTable from './components/EnhancedTable';
import FloatingActions from './components/FloatingActions';
import ResourceComparisonChart from './components/ResourceComparisonChart';
import DeviationHeatmap from './components/DeviationHeatmap';
import EnvironmentGauge from './components/EnvironmentGauge';
import CommandPalette from './components/CommandPalette';
import TimeMachine from './components/TimeMachine';
import ResourceHeatmap from './components/ResourceHeatmap';
import ComparisonMode from './components/ComparisonMode';
import ParticleBackground from './components/ParticleBackground';

const { Text, Title } = Typography;
const { Option } = Select;

// 环境数据类型（从localStorage读取，没有则用默认）
interface EnvFactors {
    weather: Array<{
        coefficient: number;
        label?: string;
    }>;
    terrain?: Array<{
        coefficient: number;
        label?: string;
    }>;
}

interface ResourceQuota {
    cost: { workerDay: number };
    efficiency: { picking: number; packing: number };
}

// 存储键名
const ENV_STORAGE_KEY = 'pick_env_factors';
const RESOURCE_STORAGE_KEY = 'pick_resource_quota';

// 读取环境系数
const getEnvFactors = (): EnvFactors => {
    try {
        const data = localStorage.getItem(ENV_STORAGE_KEY);
        return data
            ? JSON.parse(data)
            : {
                weather: [{ coefficient: 1.0, label: '晴天' }],
                terrain: [{ coefficient: 1.0, label: '平原' }],
            };
    } catch (error) {
        console.error('读取环境系数失败:', error);
        return {
            weather: [{ coefficient: 1.0, label: '晴天' }],
            terrain: [{ coefficient: 1.0, label: '平原' }],
        };
    }
};

// 读取资源配额
const getResourceQuota = (): ResourceQuota => {
    try {
        const data = localStorage.getItem(RESOURCE_STORAGE_KEY);
        return data
            ? JSON.parse(data)
            : {
                cost: { workerDay: 240 },
                efficiency: { picking: 15, packing: 20 },
            };
    } catch (error) {
        console.error('读取资源配额失败:', error);
        return {
            cost: { workerDay: 240 },
            efficiency: { picking: 15, packing: 20 },
        };
    }
};

const View: React.FC = () => {
    // 核心状态 - 读取真实数据
    const [plans, setPlans] = useState<any[]>([]);
    const [envFactors, setEnvFactors] = useState<EnvFactors>(getEnvFactors());
    const [resourceQuota, setResourceQuota] = useState<ResourceQuota>(
        getResourceQuota(),
    );

    // UI状态
    const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
    const [viewType, setViewType] = useState<'all' | 'detail'>('all');
    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [isLoading, setIsLoading] = useState(false);
    const [exportModalVisible, setExportModalVisible] = useState(false);
    const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
    const [comparisonMode, setComparisonMode] = useState(false);
    
    // 分页状态
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [total, setTotal] = useState(0);

    // 加载状态 ref，用于防止重复请求
    const isLoadingRef = useRef(false);

    // 获取任务列表（优化：支持分页）
    const fetchTaskList = useCallback(async (page = currentPage, size = pageSize) => {
        if (isLoadingRef.current) return;

        isLoadingRef.current = true;
        setIsLoading(true);
        try {
            // 传递分页参数
            const res = await xmApi.taskApi.getPlanList({
                pageNum: page,
                pageSize: size,
            });

            // 解析每个计划的 JSON 字符串字段
            const parsedList = (res.list || res.records || res.data || []).map((plan: any) => {
                console.log('规划查看页面 - 正在处理计划:', JSON.stringify(plan, null, 2));

                // 解析数据 - 直接从后端返回的字段读取
                console.log('规划查看页面 - 从后端字段读取数据');
                
                // 从后端字段创建 inputData
                const parsedInputData = {
                    large: plan.fruitLarge || 0,
                    mid: plan.fruitMid || 0,
                    small: plan.fruitSmall || 0,
                    terrainLabel: plan.terrainFactor || '平原'
                };
                console.log('规划查看页面 - 从后端字段创建 inputData:', parsedInputData);

                // 从后端字段创建 schemes
                const parsedPlanSchemes = {
                    recommended: {
                        workers: plan.recommendWorkers || 0,
                        drones: plan.recommendDrones || 0,
                        trucks: plan.recommendTrucks || 0,
                        boxes: plan.recommendBoxes || 0,
                        days: plan.recommendDays || 1,
                        weight: plan.estimatedWeight || 0
                    }
                };
                console.log('规划查看页面 - 从后端字段创建 schemes:', parsedPlanSchemes);

                // 从后端字段创建 additionalData
                const additionalData = {
                    taskName: plan.taskName || plan.name || plan.demandContent || `采摘计划_${plan.planId}`,
                    harvestArea: plan.harvestArea || '未指定',
                    priority: plan.priority || '中',
                    manager: plan.manager || plan.managerName || '未指定',
                    managerId: plan.managerId || plan.principalId || '',
                    estimatedWeight: plan.estimatedWeight || 0
                };

                // 7. 增加调试信息
                console.log('规划查看页面 - 最终解析结果:');
                console.log('  - parsedInputData:', parsedInputData);
                console.log('  - parsedPlanSchemes:', parsedPlanSchemes);
                console.log('  - additionalData:', additionalData);

                // 查找并格式化时间字段（只保留日期）
                let createTime = plan.planCreateTime || plan.reportTime || plan.createTime || '';
                if (createTime) {
                    try {
                        let date: Date;
                        if (createTime.includes('T')) {
                            date = new Date(createTime);
                        } else if (createTime.includes('-') && !createTime.includes('/')) {
                            date = new Date(createTime.replace(/-/g, '/'));
                        } else {
                            date = new Date(createTime);
                        }
                        if (!isNaN(date.getTime())) {
                            const year = date.getFullYear();
                            const month = String(date.getMonth() + 1).padStart(2, '0');
                            const day = String(date.getDate()).padStart(2, '0');
                            createTime = `${year}-${month}-${day}`;
                        }
                    } catch (e) {
                        console.warn('时间格式化失败:', createTime);
                    }
                }

                // 确保任务名称有默认值
                const taskName = plan.taskName || plan.name || plan.demandContent || `采摘计划_${plan.planId}`;

                // 处理状态字段（后端使用 planStatus）
                const backendStatus = plan.planStatus || plan.taskStatus || plan.status;
                // 映射后端状态到前端状态
                const statusMap: Record<string, string> = {
                    '已下达': '待执行',
                    '执行中': '执行中',
                    '已完成': '已归档',
                    '草稿': '待执行',
                    '待执行': '待执行',
                    '待处理': '待执行',
                    '已归档': '已归档',
                };
                const status = statusMap[backendStatus] || '待执行';

                // 根据principalId设置managerName
                let managerName = (additionalData as any).manager || plan.manager || plan.managerName;
                if (!managerName) {
                    if (plan.principalId === 'CZZF001') {
                        managerName = '张明';
                    } else if (plan.principalId === 'CZZF002') {
                        managerName = '李华';
                    } else {
                        managerName = '未分配';
                    }
                }

                return {
                    ...plan,
                    taskId: plan.planId,
                    task_id: plan.planId,
                    planId: plan.planId,
                    plan_id: plan.planId,
                    id: plan.planId,
                    taskName: (additionalData as any).taskName || taskName,
                    name: (additionalData as any).taskName || taskName,
                    createTime: createTime,
                    status: status,
                    planSchemes: parsedPlanSchemes,
                    schemes: parsedPlanSchemes,
                    actualData: plan.actualData ? (typeof plan.actualData === 'string' ? parseJson(plan.actualData) : plan.actualData) : undefined,
                    inputData: parsedInputData || (plan.inputData ? (typeof plan.inputData === 'string' ? parseJson(plan.inputData) : plan.inputData) : undefined),
                    harvestArea: (additionalData as any).harvestArea || plan.harvestArea || plan.area || '未指定',
                    area: (additionalData as any).harvestArea || plan.harvestArea || plan.area || '未指定',
                    manager: managerName,
                    priority: (additionalData as any).priority || plan.priority || '中',
                    estimatedWeight: (additionalData as any).estimatedWeight || plan.estimatedWeight || 0,
                    principalId: plan.principalId,
                    remark: plan.remark || '',
                    desc: plan.remark || '',
                    executeRemark: plan.executeRemark || ''
                };
            });

            setPlans(parsedList);
            setTotal(res.total || res.count || parsedList.length);
            console.log('规划查看页面加载成功');
        } catch (error) {
            console.error('加载计划列表失败：', error);
            message.error('加载计划列表失败，请稍后重试');
            setPlans([]);
            setTotal(0);
        } finally {
            setIsLoading(false);
            isLoadingRef.current = false;
        }
    }, [currentPage, pageSize]);

    // 初始化加载任务列表
    useEffect(() => {
        fetchTaskList();
    }, [fetchTaskList]);

    // 页面可见性变化时重新加载数据
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                console.log('规划查看页面变为可见，重新加载数据');
                fetchTaskList();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [fetchTaskList]);

    // 键盘快捷键监听
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Ctrl/Cmd + K 打开命令面板
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                setCommandPaletteOpen(true);
            }
            // ESC 关闭命令面板
            if (e.key === 'Escape') {
                setCommandPaletteOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // 当前选中的规划（增加空值校验）
    const currentDetail = useMemo(
        () =>
            selectedPlanId
                ? plans.find((p: any) => p.task_id === selectedPlanId || p.id === selectedPlanId)
                : null,
        [selectedPlanId, plans],
    );

    // 统计数据
    const stats = useMemo(() => {
        const total = plans.length;
        const todo = plans.filter((t) => t.status === '待执行').length;
        const doing = plans.filter((t) => t.status === '执行中').length;
        const done = plans.filter((t) => t.status === '已完成' || t.status === '已归档').length;
        const totalWeight = plans.reduce((sum, t) => sum + t.estimatedWeight, 0);
        const avgWeight = total > 0 ? (totalWeight / total).toFixed(2) : 0;

        // 计算今日可用运力：累加所有"待处理"和"执行中"任务的推荐人力
        const activePlans = plans.filter((t) =>
            t.status === '待执行' || t.status === '执行中'
        );
        const availableCapacity = activePlans.reduce((sum, t) => {
            const workers =
                Number(t.schemes?.recommended?.workers) ||
                Number(t.planSchemes?.recommended?.workers) ||
                Number(t.schemes?.workers) ||
                Number(t.planSchemes?.workers) || 0;
            return sum + workers;
        }, 0);

        // 模型准确率（示例值，根据实际情况调整）
        // 基于已归档任务的人力偏差计算真实精度
        const archivedTasks = plans.filter(
            (p) => p.status === '已归档' && p.actualData?.feedbackStatus,
        );
        let modelAccuracy = 97.4; // 默认值

        if (archivedTasks.length > 0) {
            const totalDeviation = archivedTasks.reduce((acc, r) => {
                const recommendedWorkers = r.planSchemes?.recommended?.workers || r.schemes?.recommended?.workers || 0;
                const workerDeviation = Math.abs(
                    r.actualData!.usedWorkers - recommendedWorkers,
                );
                return acc + workerDeviation;
            }, 0);
            const avgWorkerDeviation = totalDeviation / archivedTasks.length;
            // 精度 = 100% - 平均偏差率（按人力偏差占比估算，避免负数）
            modelAccuracy = Math.max(0, 100 - avgWorkerDeviation * 2);
            modelAccuracy = Number(modelAccuracy.toFixed(1)); // 保留1位小数
        } else {
            modelAccuracy = 97.4; // 默认值
        }
        const modelPrecision = modelAccuracy; // 使用与模型准确率相同的值

        return { total, todo, doing, done, totalWeight, avgWeight, availableCapacity, modelAccuracy, modelPrecision };
    }, [plans]);

    // 筛选列表（增加数据校验）
    const filteredPlans = useMemo(() => {
        // 先过滤掉无效数据
        const validPlans = plans.filter((plan) => plan && plan.task_id);

        return validPlans.filter((plan: any) => {
            const matchSearch = searchText
                ? (plan.task_id && plan.task_id.toString().includes(searchText)) ||
                (plan.taskName &&
                    plan.taskName.toLowerCase().includes(searchText.toLowerCase())) ||
                (plan.harvestArea &&
                    plan.harvestArea.toLowerCase().includes(searchText.toLowerCase())) ||
                (plan.manager &&
                    plan.manager.toLowerCase().includes(searchText.toLowerCase()))
                : true;

            // 状态映射：统一适配（增加默认值）
            const planStatus = plan.status || '待执行';
            const matchStatus =
                statusFilter === 'all'
                    ? true
                    : statusFilter === '待执行'
                        ? planStatus === '待执行'
                        : statusFilter === '执行中'
                            ? planStatus === '执行中'
                            : statusFilter === '已归档'
                                ? planStatus === '已完成' || planStatus === '已归档'
                                : true;

            return matchSearch && matchStatus;
        });
    }, [plans, searchText, statusFilter]);

    // 计算偏差率（增加空值校验）
    const calculateDeviation = useCallback((pred: number, actual: number) => {
        pred = Number(pred) || 0;
        actual = Number(actual) || 0;

        if (pred === 0) return '0.0';
        const deviation = Math.abs((actual - pred) / pred) * 100;
        return deviation.toFixed(1);
    }, []);

    // 查看详情（增加空值校验）
    const handleViewDetail = useCallback((id: string) => {
        if (!id) return;

        setIsLoading(true);
        setTimeout(() => {
            setSelectedPlanId(id);
            setViewType('detail');
            setIsLoading(false);
        }, 300);
    }, []);

    // 返回列表
    const handleBack = useCallback(() => {
        setSelectedPlanId(null);
        setViewType('all');
    }, []);

    // 下发规划给采摘总负责人
    const handleIssue = useCallback(async (record: any) => {
        const planId = record.planId || record.id;
        if (!planId) return;
        Modal.confirm({
            title: '确认下发规划',
            content: `确定将规划「${record.taskName || planId}」下发给采摘总负责人吗？`,
            okText: '确认下发',
            cancelText: '取消',
            onOk: async () => {
                try {
                    await xmApi.taskApi.updatePlan({
                        planId,
                        planStatus: '已下达',
                    });
                    message.success('规划已下发，采摘总负责人将收到通知');
                    fetchTaskList();
                } catch (err) {
                    message.error('下发失败');
                }
            },
        });
    }, [fetchTaskList]);

    // 导出真实数据（增加空值校验）
    const handleExport = useCallback(
        (plan?: any) => {
            try {
                setIsLoading(true);
                const exportData = plan
                    ? [plan].filter(Boolean)
                    : filteredPlans.filter(Boolean);

                if (exportData.length === 0) {
                    message.warning('暂无有效数据可导出');
                    setIsLoading(false);
                    setExportModalVisible(false);
                    return;
                }

                const blob = new Blob(
                    [`\uFEFF${JSON.stringify(exportData, null, 2)}`],
                    {
                        type: 'application/json;charset=utf-8;',
                    },
                );
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);

                const fileName = plan
                    ? `规划_${plan.planId}_${(plan.taskName || '未知任务').replace(
                        /\//g,
                        '-',
                    )}.json`
                    : `采摘规划列表_${new Date()
                        .toLocaleDateString()
                        .replace(/\//g, '-')}.json`;

                link.download = fileName;
                link.click();
                URL.revokeObjectURL(link.href);

                message.success(
                    plan
                        ? `规划【${plan.taskName || '未知任务'}】已导出`
                        : `共导出 ${exportData.length} 条规划数据`,
                );
            } catch (error) {
                message.error('导出失败：' + (error as Error).message);
            } finally {
                setIsLoading(false);
                setExportModalVisible(false);
            }
        },
        [filteredPlans],
    );

    // 表格列定义
    const columns = useMemo(
        () => [
            {
                title: '规划编号',
                dataIndex: 'planId',
                key: 'planId',
                render: (planId: string) => <Text code>{planId || '未知'}</Text>,
                width: 160,
            },
            {
                title: '任务名称',
                dataIndex: 'taskName',
                key: 'taskName',
                render: (taskName: string) => taskName || '未命名任务',
                width: 200,
            },
            {
                title: '产区',
                dataIndex: 'harvestArea',
                key: 'harvestArea',
                render: (harvestArea: string) => harvestArea || '未知区域',
                width: 100,
            },
            {
                title: '负责人',
                dataIndex: 'manager',
                key: 'manager',
                render: (manager: string) => (
                    <Tag color="blue" size="small">
                        {manager || '未分配'}
                    </Tag>
                ),
                width: 100,
            },
            {
                title: '预计产量',
                dataIndex: 'estimatedWeight',
                key: 'estimatedWeight',
                render: (w: number) => `${Number(w) || 0} kg`,
                width: 100,
            },
            {
                title: '优先级',
                dataIndex: 'priority',
                key: 'priority',
                render: (p: '高' | '中' | '低') => {
                    const priority = ['高', '中', '低'].includes(p) ? p : '中';
                    return (
                        <Tag
                            color={
                                priority === '高' ? 'red' : priority === '中' ? 'blue' : 'green'
                            }
                            size="small"
                        >
                            {priority}
                        </Tag>
                    );
                },
                width: 80,
            },
            {
                title: '状态',
                dataIndex: 'status',
                key: 'status',
                render: (s: string) => {
                    const status = ['待执行', '执行中', '已完成', '已归档'].includes(s)
                        ? s
                        : '待执行';

                    const statusMap = {
                        待执行: { text: '待执行', status: 'default', color: 'default' },
                        执行中: {
                            text: '执行中',
                            status: 'processing',
                            color: 'processing',
                        },
                        已完成: { text: '已完成', status: 'success', color: 'success' },
                        已归档: { text: '已归档', status: 'success', color: 'success' },
                    };
                    const map = statusMap[status as keyof typeof statusMap];

                    return (
                        <Badge
                            status={map.status}
                            text={
                                <Tag color={map.color} size="small">
                                    {map.text}
                                </Tag>
                            }
                        />
                    );
                },
                width: 100,
            },
            {
                title: '创建时间',
                dataIndex: 'createTime',
                key: 'createTime',
                render: (time: string) => (
                    <Text type="secondary" style={{ fontSize: 11 }}>
                        {time ? time.split(' ')[0] : '未知时间'}
                    </Text>
                ),
                width: 100,
                sorter: (a: any, b: any) => new Date(b.createTime || 0).getTime() - new Date(a.createTime || 0).getTime(),
                defaultSortOrder: 'descend',
            },
            {
                title: '操作',
                key: 'action',
                width: 180,
                render: (_: any, record: any) => (
                    <Space size="small">
                        <Button
                            type="primary"
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => handleViewDetail(record.planId || record.id)}
                            disabled={!record.planId && !record.id}
                        >
                            查看详情
                        </Button>
                        <Button
                            icon={<DownloadOutlined />}
                            size="small"
                            onClick={() => handleExport(record)}
                            disabled={!record.planId && !record.id}
                        >
                            导出
                        </Button>
                        {/* 下发按钮：仅草稿/待执行状态可下发 */}
                        {(record.status === '待执行' || record.planStatus === '草稿') && (
                            <Button
                                size="small"
                                type="primary"
                                style={{ background: '#52c41a', borderColor: '#52c41a' }}
                                onClick={() => handleIssue(record)}
                            >
                                下发
                            </Button>
                        )}
                    </Space>
                ),
            },
        ],
        [handleViewDetail, handleExport, handleIssue],
    );

    // 渲染详情页
    const renderDetailView = useCallback(() => {
        console.log('当前详情页数据:', currentDetail);
        if (isLoading) return <Skeleton active />;
        if (!currentDetail) return <Empty description="暂无规划信息" />;

        const predWorkers =
            Number(currentDetail.schemes?.recommended?.workers) ||
            Number(currentDetail.planSchemes?.recommended?.workers) ||
            Number(currentDetail.schemes?.workers) ||
            Number(currentDetail.planSchemes?.workers) || 0;
        const actualWorkers = Number(currentDetail.actualData?.usedWorkers) || 0;
        const workerDeviation = calculateDeviation(predWorkers, actualWorkers);

        const predDrones =
            Number(currentDetail.schemes?.recommended?.drones) ||
            Number(currentDetail.planSchemes?.recommended?.drones) ||
            Number(currentDetail.schemes?.drones) ||
            Number(currentDetail.planSchemes?.drones) || 0;
        const actualDrones = Number(currentDetail.actualData?.usedDrones) || 0;
        const droneDeviation = calculateDeviation(predDrones, actualDrones);

        const predTrucks =
            Number(currentDetail.schemes?.recommended?.trucks) ||
            Number(currentDetail.planSchemes?.recommended?.trucks) ||
            Number(currentDetail.schemes?.trucks) ||
            Number(currentDetail.planSchemes?.trucks) || 0;
        const actualTrucks = Number(currentDetail.actualData?.usedTrucks) || 0;
        const truckDeviation = calculateDeviation(predTrucks, actualTrucks);

        return (
            <div style={{ padding: 16 }}>
                <Button
                    icon={<ArrowLeftOutlined />}
                    onClick={handleBack}
                    style={{ marginBottom: 16 }}
                    block={window.innerWidth < 576}
                >
                    返回列表
                </Button>
                <Card
                    title={`规划详情 - ${currentDetail.id}【${currentDetail.name || currentDetail.taskName || '未命名任务'
                        }】`}
                    extra={[
                        <Button
                            key="export"
                            icon={<DownloadOutlined />}
                            size="small"
                            onClick={() => handleExport(currentDetail)}
                        >
                            导出详情
                        </Button>,
                    ]}
                >
                    <Descriptions
                        bordered
                        column={{ xs: 1, sm: 2, md: 3 }}
                        size="small"
                        style={{ marginBottom: 16 }}
                    >
                        <Descriptions.Item label="任务名称">
                            {currentDetail.name || currentDetail.taskName || '未命名任务'}
                        </Descriptions.Item>
                        <Descriptions.Item label="所属区域">
                            {currentDetail.area || currentDetail.harvestArea || '未知区域'}
                        </Descriptions.Item>
                        <Descriptions.Item label="负责人">
                            <Tag color="blue">{currentDetail.manager || '未分配'}</Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="创建时间">
                            {currentDetail.createTime || currentDetail.planCreateTime || '未知时间'}
                        </Descriptions.Item>
                        <Descriptions.Item label="开始执行时间">
                            {currentDetail.startTime || '未开始'}
                        </Descriptions.Item>
                        <Descriptions.Item label="归档时间">
                            {currentDetail.archiveTime || '未归档'}
                        </Descriptions.Item>
                        <Descriptions.Item label="预计总重">
                            {Number(currentDetail.estimatedWeight) || 0} kg
                        </Descriptions.Item>
                        <Descriptions.Item label="优先级">
                            <Tag
                                color={
                                    currentDetail.priority === '高'
                                        ? 'red'
                                        : currentDetail.priority === '中'
                                            ? 'blue'
                                            : 'green'
                                }
                            >
                                {currentDetail.priority || '中'}
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="任务状态">
                            <Tag
                                color={
                                    currentDetail.status === '已归档'
                                        ? 'success'
                                        : currentDetail.status === '执行中'
                                            ? 'processing'
                                            : 'default'
                                }
                            >
                                {currentDetail.status === '待处理' || currentDetail.status === '待执行'
                                    ? '待执行'
                                    : currentDetail.status === '执行中'
                                        ? '执行中'
                                        : '已归档'}
                            </Tag>
                        </Descriptions.Item>
                    </Descriptions>

                    <Divider>果实数量统计</Divider>
                    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                        <Col xs={8} sm={6} md={4}>
                            <Statistic
                                title="大果数量"
                                value={Number(currentDetail.inputData?.large || currentDetail.fruitLarge) || 0}
                                suffix="个"
                                valueStyle={{ color: '#fa8c16' }}
                            />
                        </Col>
                        <Col xs={8} sm={6} md={4}>
                            <Statistic
                                title="中果数量"
                                value={Number(currentDetail.inputData?.mid || currentDetail.fruitMid) || 0}
                                suffix="个"
                                valueStyle={{ color: '#1890ff' }}
                            />
                        </Col>
                        <Col xs={8} sm={6} md={4}>
                            <Statistic
                                title="小果数量"
                                value={Number(currentDetail.inputData?.small || currentDetail.fruitSmall) || 0}
                                suffix="个"
                                valueStyle={{ color: '#52c41a' }}
                            />
                        </Col>
                        <Col xs={24} sm={6} md={4}>
                            <Statistic
                                title="总果数"
                                value={
                                    (Number(currentDetail.inputData?.large || currentDetail.fruitLarge) || 0) +
                                    (Number(currentDetail.inputData?.mid || currentDetail.fruitMid) || 0) +
                                    (Number(currentDetail.inputData?.small || currentDetail.fruitSmall) || 0)
                                }
                                suffix="个"
                                valueStyle={{ color: '#722ed1' }}
                            />
                        </Col>
                    </Row>

                    <Divider>资源规划（推荐）</Divider>
                    <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                        <Col xs={24} sm={12} md={8}>
                            <Statistic
                                title="规划人力"
                                value={predWorkers}
                                suffix="人"
                            />
                            {currentDetail.actualData && (
                                <div style={{ marginTop: 8, fontSize: 12 }}>
                                    <Text type="secondary">
                                        实际: {Number(currentDetail.actualData.usedWorkers) || 0} 人
                                        (偏差: {workerDeviation}%)
                                    </Text>
                                    <Tag
                                        color={Number(workerDeviation) > 10 ? 'orange' : 'green'}
                                        size="small"
                                        style={{ marginLeft: 4 }}
                                    >
                                        {Number(workerDeviation) > 10 ? (
                                            <AlertOutlined />
                                        ) : (
                                            <CheckCircleOutlined />
                                        )}
                                    </Tag>
                                </div>
                            )}
                        </Col>
                        <Col xs={24} sm={12} md={8}>
                            <Statistic
                                title="规划无人机"
                                value={predDrones}
                                suffix="架"
                            />
                            {currentDetail.actualData && (
                                <div style={{ marginTop: 8, fontSize: 12 }}>
                                    <Text type="secondary">
                                        实际: {Number(currentDetail.actualData.usedDrones) || 0} 架
                                        (偏差: {droneDeviation}%)
                                    </Text>
                                    <Tag
                                        color={Number(droneDeviation) > 10 ? 'orange' : 'green'}
                                        size="small"
                                        style={{ marginLeft: 4 }}
                                    >
                                        {Number(droneDeviation) > 10 ? (
                                            <AlertOutlined />
                                        ) : (
                                            <CheckCircleOutlined />
                                        )}
                                    </Tag>
                                </div>
                            )}
                        </Col>
                        <Col xs={24} sm={12} md={8}>
                            <Statistic
                                title="规划车辆"
                                value={predTrucks}
                                suffix="辆"
                            />
                            {currentDetail.actualData && (
                                <div style={{ marginTop: 8, fontSize: 12 }}>
                                    <Text type="secondary">
                                        实际: {Number(currentDetail.actualData.usedTrucks) || 0} 辆
                                        (偏差: {truckDeviation}%)
                                    </Text>
                                    <Tag
                                        color={Number(truckDeviation) > 10 ? 'orange' : 'green'}
                                        size="small"
                                        style={{ marginLeft: 4 }}
                                    >
                                        {Number(truckDeviation) > 10 ? (
                                            <AlertOutlined />
                                        ) : (
                                            <CheckCircleOutlined />
                                        )}
                                    </Tag>
                                </div>
                            )}
                        </Col>
                        <Col xs={24} sm={12} md={8}>
                            <Statistic
                                title="规划包材"
                                value={
                                    Number(currentDetail.schemes?.recommended?.boxes) ||
                                    Number(currentDetail.planSchemes?.recommended?.boxes) ||
                                    Number(currentDetail.schemes?.boxes) ||
                                    Number(currentDetail.planSchemes?.boxes) || 0
                                }
                                suffix="个"
                            />
                            {currentDetail.actualData && (
                                <div style={{ marginTop: 8, fontSize: 12 }}>
                                    <Text type="secondary">
                                        实际: {Number(currentDetail.actualData.usedBoxes) || 0} 个
                                    </Text>
                                </div>
                            )}
                        </Col>
                        <Col xs={24} sm={12} md={8}>
                            <Statistic
                                title="规划工期"
                                value={
                                    Number(currentDetail.schemes?.recommended?.days) ||
                                    Number(currentDetail.planSchemes?.recommended?.days) ||
                                    Number(currentDetail.schemes?.days) ||
                                    Number(currentDetail.planSchemes?.days) || 1
                                }
                                suffix="天"
                            />
                            {currentDetail.actualData && (
                                <div style={{ marginTop: 8, fontSize: 12 }}>
                                    <Text type="secondary">
                                        实际: {Number(currentDetail.actualData.usedDays) || 0} 天
                                    </Text>
                                </div>
                            )}
                        </Col>
                        <Col xs={24} sm={12} md={8}>
                            <Statistic
                                title="规划产量"
                                value={
                                    currentDetail.schemes?.recommended?.weight ||
                                    currentDetail.planSchemes?.recommended?.weight ||
                                    currentDetail.schemes?.weight ||
                                    currentDetail.planSchemes?.weight || '0'
                                }
                                suffix="kg"
                            />
                        </Col>
                    </Row>

                    {currentDetail.actualData && (
                        <>
                            <Divider>实际执行数据</Divider>
                            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                                <Col xs={24} sm={12} md={8}>
                                    <Statistic
                                        title="实际人力"
                                        value={Number(currentDetail.actualData.usedWorkers) || 0}
                                        suffix="人"
                                        valueStyle={{ color: '#f5222d' }}
                                    />
                                </Col>
                                <Col xs={24} sm={12} md={8}>
                                    <Statistic
                                        title="实际无人机"
                                        value={Number(currentDetail.actualData.usedDrones) || 0}
                                        suffix="架"
                                        valueStyle={{ color: '#f5222d' }}
                                    />
                                </Col>
                                <Col xs={24} sm={12} md={8}>
                                    <Statistic
                                        title="实际车辆"
                                        value={Number(currentDetail.actualData.usedTrucks) || 0}
                                        suffix="辆"
                                        valueStyle={{ color: '#f5222d' }}
                                    />
                                </Col>
                                <Col xs={24} sm={12} md={8}>
                                    <Statistic
                                        title="实际包材"
                                        value={Number(currentDetail.actualData.usedBoxes) || 0}
                                        suffix="个"
                                        valueStyle={{ color: '#f5222d' }}
                                    />
                                </Col>
                                <Col xs={24} sm={12} md={8}>
                                    <Statistic
                                        title="实际工期"
                                        value={Number(currentDetail.actualData.usedDays) || 0}
                                        suffix="天"
                                        valueStyle={{ color: '#f5222d' }}
                                    />
                                </Col>
                                <Col xs={24} sm={12} md={8}>
                                    <Statistic
                                        title="实际用时"
                                        value={Number(currentDetail.actualData.usedTime) || 0}
                                        suffix="小时"
                                        valueStyle={{ color: '#f5222d' }}
                                    />
                                </Col>
                            </Row>

                            {currentDetail.actualData.driftReason && (
                                <div
                                    style={{
                                        marginBottom: 16,
                                        padding: 12,
                                        background: '#fff7e6',
                                        borderRadius: 8,
                                    }}
                                >
                                    <Text strong style={{ fontSize: 12 }}>
                                        偏差原因说明：
                                    </Text>
                                    <Text
                                        style={{ fontSize: 12, display: 'block', marginTop: 4 }}
                                    >
                                        {currentDetail.actualData.driftReason}
                                    </Text>
                                </div>
                            )}
                        </>
                    )}

                    <Divider>环境影响分析</Divider>
                    <Card
                        title={
                            <Space>
                                <SafetyCertificateOutlined /> 环境系数参考
                                {!localStorage.getItem(ENV_STORAGE_KEY) && (
                                    <Tag size="small" color="warning">
                                        默认值
                                    </Tag>
                                )}
                            </Space>
                        }
                        style={{ marginTop: 16 }}
                        bodyStyle={{ background: '#fff7e6', borderRadius: 8 }}
                    >
                        <Row gutter={16}>
                            <Col xs={24} sm={12}>
                                <Statistic
                                    title="天气系数"
                                    value={Number(envFactors.weather?.[0]?.coefficient) || 1.0}
                                    precision={2}
                                    valueStyle={{ fontSize: 16 }}
                                />
                                <Text
                                    type="secondary"
                                    style={{ fontSize: 11, display: 'block', marginTop: 4 }}
                                >
                                    {envFactors.weather?.[0]?.label || '晴天'} (
                                    {Number(envFactors.weather?.[0]?.coefficient) || 1.0}x)
                                </Text>
                            </Col>
                            <Col xs={24} sm={12}>
                                <Statistic
                                    title="地形系数"
                                    value={Number(envFactors.terrain?.[0]?.coefficient) || 1.0}
                                    precision={2}
                                    valueStyle={{ fontSize: 16 }}
                                />
                                <Text
                                    type="secondary"
                                    style={{ fontSize: 11, display: 'block', marginTop: 4 }}
                                >
                                    {envFactors.terrain?.[0]?.label || '平原'} (
                                    {Number(envFactors.terrain?.[0]?.coefficient) || 1.0}x)
                                </Text>
                            </Col>
                        </Row>
                        <Divider style={{ margin: '12px 0' }} />
                        <div style={{ fontSize: 12 }}>
                            <Text strong>采摘效率参考：</Text>
                            <Space
                                size="middle"
                                style={{ display: 'block', marginTop: 8, flexWrap: 'wrap' }}
                            >
                                <Text>
                                    人工采摘：{Number(resourceQuota.efficiency?.picking) || 15}{' '}
                                    kg/h
                                </Text>
                                <Text>
                                    包装效率：{Number(resourceQuota.efficiency?.packing) || 20}{' '}
                                    kg/h
                                </Text>
                                <Text>
                                    人工日成本：{Number(resourceQuota.cost?.workerDay) || 240}{' '}
                                    元/人·天
                                </Text>
                            </Space>
                            {!localStorage.getItem(RESOURCE_STORAGE_KEY) && (
                                <Text
                                    type="secondary"
                                    style={{ fontSize: 11, display: 'block', marginTop: 4 }}
                                >
                                    注：以上为默认效率值，可在系统设置中修改
                                </Text>
                            )}
                        </div>
                    </Card>

                    {currentDetail.desc && (
                        <>
                            <Divider>执行备注</Divider>
                            <div
                                style={{ padding: 12, background: '#f0f8ff', borderRadius: 8 }}
                            >
                                <Text>{currentDetail.desc}</Text>
                            </div>
                        </>
                    )}

                    <TimelineView plan={currentDetail} />

                    {currentDetail.actualData && (
                        <>
                            <ResourceComparisonChart plan={currentDetail} />
                            <DeviationHeatmap plan={currentDetail} />
                        </>
                    )}

                    <EnvironmentGauge envFactors={envFactors} />

                    <TimeMachine plan={currentDetail} />
                </Card>
            </div>
        );
    }, [
        isLoading,
        currentDetail,
        handleBack,
        calculateDeviation,
        envFactors,
        resourceQuota,
        handleExport,
    ]);

    // 主渲染
    return (
        <>
            <ParticleBackground />

            <div
                className="page-content"
                style={{
                    padding:
                        window.innerWidth < 576 ? 12 : window.innerWidth < 768 ? 16 : 24,
                    background: 'transparent',
                    minHeight: '100vh',
                    position: 'relative',
                    zIndex: 1,
                }}
            >
                <Title
                    level={4}
                    style={{ marginBottom: 24, display: 'flex', alignItems: 'center' }}
                >
                    <HistoryOutlined style={{ marginRight: 8 }} />
                    采摘规划查看
                </Title>

                <MiniDashboard stats={stats} />

                {viewType === 'all' && <ResourceHeatmap plans={filteredPlans} />}

                {comparisonMode && (
                    <ComparisonMode
                        plans={filteredPlans}
                        onCompare={(selected) => console.log('Comparing:', selected)}
                        onClose={() => setComparisonMode(false)}
                    />
                )}

                {viewType === 'all' ? (
                    <Card
                        title={
                            <Space>
                                <Text>规划列表</Text>
                                <Tag color="blue" size="small">
                                    {filteredPlans.length}/{plans.length}
                                </Tag>
                            </Space>
                        }
                        extra={
                            <Space wrap>
                                <Input
                                    placeholder="搜索编号/名称/产区/负责人"
                                    prefix={<SearchOutlined />}
                                    value={searchText}
                                    onChange={(e) => {
                                        setSearchText(e.target.value);
                                        setCurrentPage(1);
                                        fetchTaskList(1, pageSize);
                                    }}
                                    style={{
                                        width: window.innerWidth < 576 ? '100%' : 240,
                                        marginBottom: window.innerWidth < 576 ? 8 : 0,
                                    }}
                                />
                                <Select
                                    placeholder="筛选状态"
                                    value={statusFilter}
                                    onChange={(value) => {
                                        setStatusFilter(value);
                                        setCurrentPage(1);
                                        fetchTaskList(1, pageSize);
                                    }}
                                    style={{
                                        width: window.innerWidth < 576 ? '100%' : 120,
                                        marginBottom: window.innerWidth < 576 ? 8 : 0,
                                    }}
                                >
                                    <Option value="all">全部</Option>
                                    <Option value="待执行">待执行</Option>
                                    <Option value="执行中">执行中</Option>
                                    <Option value="已归档">已归档</Option>
                                </Select>
                                <Button
                                    icon={<ReloadOutlined />}
                                    onClick={() => {
                                        setSearchText('');
                                        setStatusFilter('all');
                                        fetchTaskList();
                                    }}
                                >
                                    重置/刷新
                                </Button>
                                <Button
                                    icon={<DownloadOutlined />}
                                    onClick={() => setExportModalVisible(true)}
                                    disabled={filteredPlans.length === 0}
                                >
                                    导出全部
                                </Button>
                                <Button
                                    onClick={() => setComparisonMode(true)}
                                    disabled={filteredPlans.length < 2}
                                >
                                    对比模式
                                </Button>
                            </Space>
                        }
                    >
                        {filteredPlans.length === 0 ? (
                            <Empty description="暂无规划数据，请先在规划/分配页面创建任务" />
                        ) : (
                            <Table
                                columns={columns}
                                dataSource={plans}
                                rowKey={(record) => record.task_id || record.id}
                                pagination={{
                                    current: currentPage,
                                    pageSize: pageSize,
                                    total: total,
                                    showSizeChanger: true,
                                    showTotal: (total) => `共 ${total} 条规划数据`,
                                    pageSizeOptions: ['10', '20', '50', '100'],
                                    onChange: (page, size) => {
                                        setCurrentPage(page);
                                        setPageSize(size);
                                        fetchTaskList(page, size);
                                    },
                                    onShowSizeChange: (current, size) => {
                                        setCurrentPage(1);
                                        setPageSize(size);
                                        fetchTaskList(1, size);
                                    },
                                }}
                                loading={isLoading}
                                scroll={{ x: 1400 }}
                            />
                        )}
                    </Card>
                ) : (
                    renderDetailView()
                )}

                <Modal
                    title="导出规划数据"
                    open={exportModalVisible}
                    onOk={() => handleExport()}
                    onCancel={() => setExportModalVisible(false)}
                    confirmLoading={isLoading}
                    width={window.innerWidth < 576 ? '90%' : 400}
                >
                    <Text>确认导出 {filteredPlans.length} 条真实规划数据？</Text>
                    <div style={{ marginTop: 12 }}>
                        <Tag color="info" size="small">
                            导出格式：JSON（UTF-8编码）
                        </Tag>
                        <Text type="secondary" style={{ marginLeft: 8 }}>
                            包含所有真实的任务信息、资源规划和执行数据
                        </Text>
                    </div>
                </Modal>

                <CommandPalette
                    isOpen={commandPaletteOpen}
                    onClose={() => setCommandPaletteOpen(false)}
                    plans={filteredPlans}
                    onSearch={(query) => setSearchText(query)}
                    onFilter={(status) => setStatusFilter(status === 'all' ? 'all' : status === '待处理' ? '待执行' : status === '已归档' ? '已归档' : status)}
                    onExport={() => setExportModalVisible(true)}
                    onRefresh={() => fetchTaskList()}
                    onViewChange={(view) => {
                        if (view === 'all') setViewType('all');
                        else if (view === 'detail') setViewType('detail');
                        else if (view.startsWith('detail-')) {
                            const id = view.replace('detail-', '');
                            setSelectedPlanId(id);
                            setViewType('detail');
                        }
                    }}
                />

                <FloatingActions
                    onExport={() => handleExport()}
                    onRefresh={() => fetchTaskList()}
                    onFullscreen={() => {
                        if (!document.fullscreenElement) {
                            document.documentElement.requestFullscreen();
                        } else {
                            document.exitFullscreen();
                        }
                    }}
                    notificationCount={stats.todo}
                />

                <style>{`
      @media (max-width: 576px) {
        .ant-table-cell {
          padding: 8px 4px !important;
          font-size: 12px !important;
        }
        .ant-btn-sm {
          padding: 0 8px !important;
        }
        .ant-statistic-content {
          font-size: 14px !important;
        }
      }
      
      .ant-table-tbody > tr:hover > td {
        background: #f0f8ff !important;
      }
    `}</style>
            </div>
        </>
    );
};
export default View;

