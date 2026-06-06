import GlobalHeader from '@/components/GlobalHeader';
import { DataProvider, useData } from '@/contexts/DataContext';
import xmApi from '@/services/xm';
import { generateTaskId, serializeJson, parseJson } from '@/utils/harvestingUtil';
import {
    CheckCircleOutlined,
    DeleteOutlined,
    EditOutlined,
    ExportOutlined,
    ImportOutlined,
    PlusOutlined,
    ReloadOutlined,
    SearchOutlined,
    UserOutlined,
    EyeOutlined,
    ClockCircleOutlined,
    TeamOutlined,
    SendOutlined,
    ThunderboltOutlined,
} from '@ant-design/icons';

import {
    Avatar,
    Badge,
    Button,
    Card,
    Col,
    Divider,
    Empty,
    Form,
    Input,
    InputNumber,
    message,
    Modal,
    Pagination,
    Progress,
    Row,
    Select,
    Space,
    Statistic,
    Tag,
    Typography,
    Tooltip,
    Descriptions,
    Checkbox,
} from 'antd';
import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

// Import types
import { PersistPlan, PaginationState, StatusKey, TaskStatus } from './types';

// Import constants
import { STATUS_CONFIG, PAGE_SIZE } from './constants';

// Import utilities
import { getPersistPlans, savePersistPlans, generateId, convertToCSV, parseCSV, getLastUpdateTime, setLastUpdateTime } from './utils';

// Import components
import TaskColumn from './components/TaskColumn';
import TaskDetailDrawer from './components/TaskDetailDrawer';
import BatchActions from './components/BatchActions';
import LoadingSkeleton from './components/LoadingSkeleton';
import DataVisualization from './components/DataVisualization';

import './assignment.css';

const { Text, Title } = Typography;
const { Option } = Select;

const Assignment: React.FC = () => {
    const [plans, setPlans] = useState<any[]>([]);
    const [harvestManagers, setHarvestManagers] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPlan, setEditingPlan] = useState<any | null>(null);
    const [searchText, setSearchText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [form] = Form.useForm();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedTasks, setSelectedTasks] = useState<any[]>([]);
    const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState<any | null>(null);
    const [backendLoadTime, setBackendLoadTime] = useState<number>(0);

    // 加载状态 ref，用于防止重复请求
    const isLoadingRef = useRef(false);

    // 为每个状态列表维护独立的页码
    const [pagination, setPagination] = useState<PaginationState>({
        todo: { current: 1, pageSize: PAGE_SIZE },
        doing: { current: 1, pageSize: PAGE_SIZE },
        done: { current: 1, pageSize: PAGE_SIZE },
    });

    // 获取采摘负责人列表（与 OrderManage.tsx 保持一致）
    const fetchHarvestManagers = useCallback(async () => {
        try {
            // 先尝试获取用户详细列表（包含角色信息）
            let allUsers: any[] = [];

            try {
                const resDetail = await xmApi.userApi.getUserListDetail({ pageNum: 1, pageSize: 100 });
                allUsers = resDetail.list || resDetail.records || resDetail.data || [];
            } catch (err) {
                console.log('getUserListDetail 失败，尝试 getUserList');
                // 如果详细列表失败，尝试普通用户列表
                const res = await xmApi.userApi.getUserList({ pageNum: 1, pageSize: 100 });
                allUsers = res.list || res.records || res.data || [];
            }

            // 只根据userId精确匹配采摘总负责人
            const harvestingManagers = allUsers.filter((user: any) => {
                const userId = String(user.userId || user.id || '');
                return userId === 'CZZF001' || userId === 'CZZF002';
            });

            // 如果找到了就显示，否则直接显示备选数据
            if (harvestingManagers.length > 0) {
                setHarvestManagers(harvestingManagers);
            } else {
                // 直接使用已知的两个采摘总负责人
                setHarvestManagers([
                    {
                        userId: 'CZZF001',
                        userName: '张明',
                        role: '采摘总负责人'
                    },
                    {
                        userId: 'CZZF002',
                        userName: '李华',
                        role: '采摘总负责人'
                    }
                ]);
            }
        } catch (error) {
            console.error('加载采摘负责人列表失败：', error);
            // 如果失败，直接使用已知的两个采摘总负责人
            setHarvestManagers([
                {
                    userId: 'CZZF001',
                    userName: '张明',
                    role: '采摘总负责人'
                },
                {
                    userId: 'CZZF002',
                    userName: '李华',
                    role: '采摘总负责人'
                }
            ]);
        }
    }, []);

    // 获取任务列表 - 只从数据库加载数据，不使用 localStorage
    const fetchTaskList = useCallback(async (forceReload: boolean = false) => {
        if (isLoadingRef.current) return;

        isLoadingRef.current = true;
        setIsLoading(true);
        try {
            // 获取所有数据（设置足够大的 pageSize）
            const res = await xmApi.taskApi.getPlanList({
                pageNum: 1,
                pageSize: 1000,
            });

            const currentBackendLoadTime = Date.now();
            setBackendLoadTime(currentBackendLoadTime);

            // 解析每个计划的 JSON 字符串字段
            const rawList = (res.list || res.records || res.data || []);
            console.log('任务分配页面 - 从后端获取的原始列表:', rawList);

            const parsedList = rawList.map((plan: any) => {
                console.log('任务分配页面 - 正在处理计划:', JSON.stringify(plan, null, 2));

                // 直接从顶层字段读取数据
                console.log('从顶层字段读取数据');
                const parsedInputData = {
                    large: plan.fruitLarge || 0,
                    mid: plan.fruitMid || 0,
                    small: plan.fruitSmall || 0,
                    terrainLabel: plan.harvestArea || plan.terrainFactor || '平原',
                    weather: plan.weatherForecast || '晴天'
                };

                const parsedPlanSchemes = {
                    recommended: {
                        workers: plan.recommendWorkers || 0,
                        drones: plan.recommendDrones || 0,
                        trucks: plan.recommendTrucks || 0,
                        boxes: plan.recommendBoxes || 0,
                        days: plan.recommendDays || 1,
                        weight: plan.estimatedWeight ? plan.estimatedWeight.toString() : '0'
                    }
                };

                const additionalData = {
                    taskName: plan.demandContent || plan.planName || '',
                    harvestArea: plan.harvestArea || '未指定',
                    priority: plan.priority || '中',
                    manager: plan.managerName || '',
                    managerId: plan.principalId || '',
                    estimatedWeight: plan.estimatedWeight || 0
                };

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

                // 处理状态字段（后端使用 planStatus）
                const backendStatus = plan.planStatus || '草稿';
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
                let managerName = additionalData.manager || plan.managerName;
                if (!managerName) {
                    if (plan.principalId === 'CZZF001' || additionalData.managerId === 'CZZF001') {
                        managerName = '张明';
                    } else if (plan.principalId === 'CZZF002' || additionalData.managerId === 'CZZF002') {
                        managerName = '李华';
                    } else {
                        managerName = '未分配';
                    }
                }

                // 确保任务名称有默认值
                const taskName = additionalData.taskName || plan.demandContent || plan.planName || `采摘计划_${plan.planId}`;

                return {
                    ...plan,
                    taskId: plan.planId, // 使用 planId 作为 taskId
                    planId: plan.planId,
                    id: plan.planId,
                    taskName: taskName,
                    createTime: createTime,
                    status: status,
                    planSchemes: parsedPlanSchemes,
                    schemes: parsedPlanSchemes,
                    inputData: parsedInputData,
                    harvestArea: additionalData.harvestArea || plan.harvestArea || '未指定',
                    area: additionalData.harvestArea || plan.harvestArea || '未指定',
                    manager: managerName,
                    priority: additionalData.priority || plan.priority || '中',
                    estimatedWeight: additionalData.estimatedWeight || plan.totalTaskQuantity || plan.estimatedWeight || 0,
                    principalId: additionalData.managerId || plan.principalId,
                    executeRemark: typeof plan.executeRemark === 'string' && plan.executeRemark.startsWith('{') ? '' : plan.executeRemark
                };
            });

            setPlans(parsedList);
            message.success('计划列表加载成功');
        } catch (error) {
            console.error('加载计划列表失败：', error);
            message.error('加载计划列表失败，请稍后重试');
            setPlans([]);
        } finally {
            setIsLoading(false);
            isLoadingRef.current = false;
        }
    }, []);

    // 格式化日期时间
    const formatDateTime = (date: Date): string => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };

    // 更新规划 - 只保存到数据库，使用实际存在的字段
    const updatePlan = async (planId: string, updateData: any) => {
        setIsLoading(true);
        try {
            console.log('========== 开始更新计划 ==========');
            console.log('传入的 planId:', planId);
            console.log('传入的 updateData (JSON):', JSON.stringify(updateData, null, 2));

            // 找到当前计划
            const currentPlan = plans.find((p: any) => String(p.planId) === String(planId));
            console.log('当前计划状态:', currentPlan?.planStatus);
            console.log('当前计划前端状态:', currentPlan?.status);

            // 状态映射：前端状态 → 后端状态
            const frontendToBackendStatusMap: Record<string, string> = {
                '待执行': '已下达',
                '执行中': '执行中',
                '已归档': '已完成',
            };

            const backendStatus = updateData.status ? frontendToBackendStatusMap[updateData.status] : undefined;
            console.log('要设置的前端状态:', updateData.status);
            console.log('映射后的后端状态:', backendStatus);

            // 获取当前用户信息
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const currentUserId = userInfo.userId || 'czzf_zhangming';

            // 构建后端数据 - 包括所有可能的字段
            // 确保 managerId 是有效的
            console.log('=== 开始验证 principal_id ===');
            console.log('1. 原始 updateData.managerId:', updateData.managerId);
            console.log('2. 类型:', typeof updateData.managerId);

            // 定义有效的用户ID列表（后端 xm_sys_user 表中存在的用户）
            const validUserIds = ['CZZF001', 'CZZF002'];
            console.log('3. 有效的用户ID列表:', validUserIds);

            const managerIdStr = String(updateData.managerId);
            console.log('4. 转换后的 managerIdStr:', managerIdStr);

            // 初步选择 effectivePrincipalId
            let effectivePrincipalId = managerIdStr && managerIdStr !== '0' && managerIdStr !== 'null' ? updateData.managerId : currentUserId;
            console.log('5. 当前用户ID (currentUserId):', currentUserId);
            console.log('6. 初步选择的 effectivePrincipalId:', effectivePrincipalId);

            // 检查该ID是否在有效的用户ID列表中
            const effectivePrincipalIdStr = String(effectivePrincipalId);
            const isValidUserId = validUserIds.includes(effectivePrincipalIdStr);
            console.log('7. 用户ID是否有效:', isValidUserId);

            // 如果用户ID无效，使用默认的 'CZZF001'
            if (!isValidUserId) {
                console.log('8. 用户ID无效，使用默认值: CZZF001');
                effectivePrincipalId = 'CZZF001';
            }

            console.log('9. 最终使用的 effectivePrincipalId:', effectivePrincipalId);
            console.log('=== 验证 principal_id 结束 ===');

            const backendData = {
                planId: planId,
                planName: updateData.taskName,
                demandContent: updateData.taskName, // 需求内容
                totalTaskQuantity: updateData.estimatedWeight, // 总任务量（产量）
                principalId: effectivePrincipalId, // 使用有效的负责人ID
                planStatus: backendStatus, // 状态
                harvestArea: updateData.area || updateData.harvestArea,
                priority: updateData.priority,
                managerName: updateData.manager,
                manager: updateData.manager, // 同时更新 manager 字段
                fruitLarge: updateData.fruitLarge || updateData.inputData?.large || 0,
                fruitMid: updateData.fruitMid || updateData.inputData?.mid || 0,
                fruitSmall: updateData.fruitSmall || updateData.inputData?.small || 0,
                estimatedWeight: updateData.estimatedWeight,
                terrainFactor: updateData.terrainFactor || updateData.inputData?.terrainLabel || updateData.area || updateData.harvestArea || '平原',
                weatherForecast: updateData.weatherForecast || '晴天',
                recommendWorkers: updateData.recommendWorkers || updateData.planSchemes?.recommended?.workers || 0,
                recommendDrones: updateData.recommendDrones || updateData.planSchemes?.recommended?.drones || 0,
                recommendTrucks: updateData.recommendTrucks || updateData.planSchemes?.recommended?.trucks || 0,
                recommendPackers: updateData.recommendPackers || Math.ceil((updateData.estimatedWeight || 0) / 100) || 0,
                recommendShippers: updateData.recommendShippers || Math.ceil((updateData.estimatedWeight || 0) / 150) || 0,
                recommendBoxes: updateData.recommendBoxes || updateData.planSchemes?.recommended?.boxes || 0,
                recommendDays: updateData.recommendDays || updateData.planSchemes?.recommended?.days || 1,
                estimatedTotal: updateData.estimatedTotal || updateData.estimatedWeight,
                estimatedLoad: updateData.estimatedLoad || updateData.estimatedWeight,
                startTime: updateData.startTime,
                endTime: updateData.endTime,
                archiveTime: updateData.archiveTime,
                executeRemark: updateData.executeRemark,
            };

            // 过滤掉 undefined 值
            const filteredData = Object.fromEntries(
                Object.entries(backendData).filter(([_, value]) => value !== undefined)
            );

            console.log('发送到后端的数据 (JSON):', JSON.stringify(filteredData, null, 2));

            // 更新后端
            const response = await xmApi.taskApi.updatePlan(filteredData);
            console.log('后端响应 (JSON):', JSON.stringify(response, null, 2));
            console.log('数据已保存到后端');
            message.success('计划更新成功');

            // 重新加载数据
            console.log('开始重新加载数据...');
            await fetchTaskList(true);
            console.log('数据重新加载完成');
            console.log('========== 更新计划结束 ==========');
        } catch (error) {
            console.error('========== 更新计划失败 ==========');
            console.error('错误详情：', error);
            message.error('更新计划失败，请重试');
        } finally {
            setIsLoading(false);
        }
    };

    // 初始化加载任务列表和负责人列表
    useEffect(() => {
        fetchTaskList();
        fetchHarvestManagers();
    }, [fetchTaskList, fetchHarvestManagers]);

    // 页面可见性变化时重新加载数据 - 只从数据库加载
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                console.log('页面变为可见，从后端重新加载数据');
                fetchTaskList(true);
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [fetchTaskList]);

    // 统计数据
    const stats = useMemo(() => {
        const total = plans.length;
        const todo = plans.filter((t) => t.status === '待执行').length;
        const doing = plans.filter((t) => t.status === '执行中').length;
        const done = plans.filter((t) => t.status === '已归档').length;
        const totalWeight = plans.reduce((sum, t) => sum + t.estimatedWeight, 0);
        const avgWeight = total > 0 ? (totalWeight / total).toFixed(2) : 0;
        return { total, todo, doing, done, totalWeight, avgWeight };
    }, [plans]);

    // 过滤任务
    const filteredPlans = useMemo(() => {
        if (!searchText) return plans;
        const kw = searchText.toLowerCase();
        return plans.filter(
            (t) =>
                t.taskName.toLowerCase().includes(kw) ||
                t.manager.toLowerCase().includes(kw) ||
                t.priority.toLowerCase().includes(kw) ||
                t.harvestArea.toLowerCase().includes(kw),
        );
    }, [plans, searchText]);

    // 处理分页变化
    const handlePaginationChange = useCallback((statusKey: StatusKey, page: number) => {
        setPagination((prev) => ({
            ...prev,
            [statusKey]: { ...prev[statusKey], current: page },
        }));
    }, []);

    // 处理任务选择
    const handleTaskSelect = useCallback((task: PersistPlan, checked: boolean) => {
        setSelectedTasks(prev => {
            if (checked) {
                return [...prev, task];
            } else {
                return prev.filter(t => t.id !== task.id);
            }
        });
    }, []);

    // 清空选择
    const handleClearSelection = useCallback(() => {
        setSelectedTasks([]);
    }, []);

    // 批量删除任务
    const handleBatchDelete = useCallback(async (ids: string[]) => {
        setIsLoading(true);
        try {
            // 逐个删除每个任务
            for (const taskId of ids) {
                await xmApi.taskApi.deletePlan(taskId);
            }

            // 重新加载任务列表
            await fetchTaskList(true);
            message.success('任务删除成功');

            // 重置所有分页
            setPagination({
                todo: { current: 1, pageSize: PAGE_SIZE },
                doing: { current: 1, pageSize: PAGE_SIZE },
                done: { current: 1, pageSize: PAGE_SIZE },
            });
        } catch (error) {
            console.error('批量删除任务失败：', error);
            message.error('删除任务失败，请重试');
        } finally {
            setIsLoading(false);
        }
    }, [fetchTaskList]);

    // 批量更新任务状态
    const handleBatchStatusUpdate = useCallback(async (tasks: PersistPlan[]) => {
        setIsLoading(true);
        try {
            // 逐个更新每个任务的状态
            for (const taskToUpdate of tasks) {
                const nextStatus = taskToUpdate.status === '待执行' ? '执行中' :
                    taskToUpdate.status === '执行中' ? '已归档' : '已归档';

                // 状态映射
                const statusMap: Record<string, string> = {
                    '待处理': '已下达',
                    '待执行': '已下达',
                    '执行中': '执行中',
                    '已归档': '已完成',
                };

                const backendData = {
                    planId: taskToUpdate.planId || taskToUpdate.taskId,
                    planStatus: statusMap[nextStatus],
                };

                // 更新后端
                await xmApi.taskApi.updatePlan(backendData);
            }

            // 重新加载任务列表
            await fetchTaskList(true);
            message.success('任务状态更新成功');

            // 重置所有分页
            setPagination({
                todo: { current: 1, pageSize: PAGE_SIZE },
                doing: { current: 1, pageSize: PAGE_SIZE },
                done: { current: 1, pageSize: PAGE_SIZE },
            });
        } catch (error) {
            console.error('批量更新任务状态失败：', error);
            message.error('更新任务状态失败，请重试');
        } finally {
            setIsLoading(false);
        }
    }, [fetchTaskList]);

    // 处理任务详情查看
    const handleTaskDetail = useCallback((task: PersistPlan) => {
        setSelectedTask(task);
        setIsDetailDrawerOpen(true);
    }, []);

    // 导出数据
    const handleExport = useCallback(() => {
        try {
            setIsLoading(true);
            const headers = {
                id: '任务ID',
                name: '任务名称',
                manager: '负责人',
                priority: '优先级',
                status: '任务状态',
                estimatedWeight: '预期产出(kg)',
                area: '作业区域',
                large: '大果数量',
                mid: '中果数量',
                small: '小果数量',
                workers: '推荐人力',
                drones: '推荐无人机',
                trucks: '推荐车辆',
                boxes: '推荐包材',
                days: '推荐工期',
                desc: '执行备注',
                createTime: '创建时间',
                date: '任务日期',
            };
            const csv = convertToCSV(plans, headers);
            const blob = new Blob([`\uFEFF${csv}`], {
                type: 'text/csv;charset=utf-8;',
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `采摘任务详情_${new Date()
                .toLocaleDateString()
                .replace(/\//g, '-')}.csv`;
            a.click();
            URL.revokeObjectURL(url);
            message.success('导出完整任务详情成功');
        } catch (e) {
            message.error('导出失败');
        } finally {
            setIsLoading(false);
        }
    }, [plans]);

    // 导入数据
    const handleImport = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsLoading(true);
        const reader = new FileReader();

        reader.onload = (ev) => {
            try {
                const csvText = ev.target?.result as string;
                const rows = parseCSV(csvText);

                if (!rows.length) {
                    message.warning('文件中无有效数据');
                    setIsLoading(false);
                    e.target.value = '';
                    return;
                }

                console.log('解析出的完整任务数据:', rows);
                const newPlans = [...getPersistPlans()];
                let successCount = 0;

                rows.forEach((row) => {
                    try {
                        const newPlan: PersistPlan = {
                            task_id: generateId(), // 使用修复后的ID生成逻辑
                            taskName: row['任务名称'] || row['name'] || `采摘任务-${Date.now()}`,
                            manager: row['负责人'] || row['manager'] || '未分配',
                            priority: row['优先级'] || row['priority'] || '中',
                            status: (row['任务状态'] || row['status'] || '待处理') as
                                | '待处理'
                                | '执行中'
                                | '已归档',
                            estimatedWeight: Number(
                                row['预期产出(kg)'] || row['estimatedWeight'] || 0,
                            ),
                            harvestArea: row['作业区域'] || row['area'] || '未指定',
                            inputData: {
                                large: Number(row['大果数量'] || row['large'] || 0),
                                mid: Number(row['中果数量'] || row['mid'] || 0),
                                small: Number(row['小果数量'] || row['small'] || 0),
                            },
                            schemes: {
                                recommended: {
                                    workers: Number(row['推荐人力'] || row['workers'] || 0),
                                    drones: Number(row['推荐无人机'] || row['drones'] || 0),
                                    trucks: Number(row['推荐车辆'] || row['trucks'] || 0),
                                    boxes: Number(row['推荐包材'] || row['boxes'] || 0),
                                    days: Number(row['推荐工期'] || row['days'] || 1),
                                    weight:
                                        row['预期产出(kg)'] || row['estimatedWeight'] || '0.00',
                                },
                            },
                            createTime: row['创建时间'] || new Date().toLocaleString(),
                            date:
                                row['任务日期'] ||
                                row['date'] ||
                                new Date().toISOString().split('T')[0],
                            remark: row['执行备注'] || row['desc'] || '',
                        };

                        newPlans.push(newPlan);
                        successCount++;
                    } catch (rowError) {
                        console.error('单行数据解析失败:', row, rowError);
                    }
                });

                savePersistPlans(newPlans);
                setPlans(newPlans);
                // 导入数据后重置分页
                setPagination({
                    todo: { current: 1, pageSize: PAGE_SIZE },
                    doing: { current: 1, pageSize: PAGE_SIZE },
                    done: { current: 1, pageSize: PAGE_SIZE },
                });
                message.success(
                    `导入完成：成功 ${successCount} 条 / 总计 ${rows.length} 条`,
                );
            } catch (err) {
                console.error('导入失败:', err);
                message.error('导入失败！请检查文件格式');
            } finally {
                setIsLoading(false);
                e.target.value = '';
            }
        };

        reader.readAsText(file, 'GBK');
    }, []);

    // 提交表单（增强数据持久化）
    const handleFormSubmit = useCallback(
        async (values: any) => {
            try {
                setIsLoading(true);

                // 验证 principal_id
                if (!values.managerId) {
                    message.error('请选择负责人');
                    return;
                }

                // 确保 managerId 是有效的
                const validManagerIds = harvestManagers.map((m: any) => String(m.userId || m.id));
                const effectiveManagerId = validManagerIds.includes(String(values.managerId)) ? values.managerId : 'czzf_zhangming';

                // 验证用户是否存在
                const userExists = harvestManagers.some((user: any) =>
                    String(user.userId || user.id) === String(effectiveManagerId)
                );
                if (!userExists) {
                    message.error('选择的负责人无效，请重新选择');
                    return;
                }

                const planId = editingPlan ? (editingPlan.planId || editingPlan.taskId) : Date.now().toString();
                const totalWeight = (values.large || 0) + (values.mid || 0) + (values.small || 0);

                const now = new Date();
                const year = now.getFullYear();
                const month = String(now.getMonth() + 1).padStart(2, '0');
                const day = String(now.getDate()).padStart(2, '0');
                const hours = String(now.getHours()).padStart(2, '0');
                const minutes = String(now.getMinutes()).padStart(2, '0');
                const seconds = String(now.getSeconds()).padStart(2, '0');
                const currentTimeStandard = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

                // 状态映射
                const statusMap: Record<string, string> = {
                    '待处理': '已下达',
                    '待执行': '已下达',
                    '执行中': '执行中',
                    '已归档': '已完成',
                };

                // 直接使用 managerId 查找对应的 manager 对象
                const managerObj = harvestManagers.find((m: any) =>
                    String(m.userId || m.id) === String(effectiveManagerId)
                );
                const managerName = managerObj?.userName || managerObj?.name || values.person || '待指定';

                // 构建完整的数据对象
                const fullDataToSave = {
                    inputData: {
                        large: values.large || 0,
                        mid: values.mid || 0,
                        small: values.small || 0,
                    },
                    schemes: {
                        recommended: {
                            workers: values.workers || 0,
                            drones: values.drones || 0,
                            trucks: values.trucks || 0,
                            boxes: values.boxes || 0,
                            days: values.days || 1,
                            weight: (values.weight || totalWeight || 0).toString(),
                        }
                    },
                    taskName: values.title || `手动分配任务_${planId}`,
                    harvestArea: values.area || '手动分配',
                    priority: values.priority || '中',
                    manager: managerName,
                    managerId: effectiveManagerId,
                    estimatedWeight: values.weight || totalWeight || 0,
                };
                const serializedFullData = serializeJson(fullDataToSave);

                // 获取当前用户信息
                const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
                const currentUserId = userInfo.userId || 'czzf_zhangming';

                const planDataRequest = {
                    planId: planId,
                    planName: values.title || `手动分配任务_${planId}`,
                    demandContent: values.title || '手动分配采摘任务',
                    totalTaskQuantity: values.weight || totalWeight || 0,
                    planStatus: statusMap[values.status] || '已下达',
                    createUserId: currentUserId,
                    createTime: currentTimeStandard,
                    planCreateTime: currentTimeStandard,
                    executeRemark: values.desc || '',
                    harvestArea: values.area || '手动分配',
                    priority: values.priority || '中',
                    principalId: effectiveManagerId, // 使用有效的负责人ID
                    managerName: managerName,
                    fruitLarge: values.large || 0,
                    fruitMid: values.mid || 0,
                    fruitSmall: values.small || 0,
                    estimatedWeight: values.weight || totalWeight || 0,
                    terrainFactor: values.area || '平原',
                    weatherForecast: '晴天',
                    recommendWorkers: values.workers || 0,
                    recommendDrones: values.drones || 0,
                    recommendTrucks: values.trucks || 0,
                    recommendPackers: Math.ceil((values.weight || totalWeight || 0) / 100) || 0,
                    recommendShippers: Math.ceil((values.weight || totalWeight || 0) / 150) || 0,
                    recommendBoxes: values.boxes || 0,
                    recommendDays: values.days || 1,
                    estimatedTotal: values.weight || totalWeight || 0,
                    estimatedLoad: values.weight || totalWeight || 0,
                    startTime: currentTimeStandard,
                    endTime: currentTimeStandard,
                    archiveTime: null
                };

                if (editingPlan) {
                    // 编辑任务 - 使用增强的 updatePlan 函数
                    await updatePlan(editingPlan.planId || editingPlan.taskId, {
                        taskName: values.title,
                        area: values.area,
                        estimatedWeight: values.weight || totalWeight,
                        priority: values.priority,
                        manager: managerName,
                        managerId: effectiveManagerId,
                        inputData: {
                            large: values.large || 0,
                            mid: values.mid || 0,
                            small: values.small || 0,
                        },
                        planSchemes: {
                            recommended: {
                                workers: values.workers || 0,
                                drones: values.drones || 0,
                                trucks: values.trucks || 0,
                                boxes: values.boxes || 0,
                                days: values.days || 1,
                                weight: (values.weight || totalWeight || 0).toString(),
                            }
                        },
                        status: values.status,
                        executeRemark: values.desc || '',
                    });
                } else {
                    // 新增任务 - 增强数据持久化

                    // 1. 先保存到 localStorage
                    const persistPlans = getPersistPlans();
                    const newLocalPlan = {
                        ...fullDataToSave,
                        task_id: planId,
                        plan_id: planId,
                        id: planId,
                        status: values.status || '待执行',
                        createTime: currentTimeStandard.split(' ')[0],
                        taskName: fullDataToSave.taskName,
                        harvestArea: fullDataToSave.harvestArea,
                        estimatedWeight: fullDataToSave.estimatedWeight,
                        planSchemes: fullDataToSave.schemes,
                        schemes: fullDataToSave.schemes,
                        inputData: fullDataToSave.inputData,
                        inputData: fullDataToSave.inputData,
                        planId: planId,
                        planCreateTime: currentTimeStandard,
                        createTime: currentTimeStandard,
                    } as any;
                    persistPlans.push(newLocalPlan);
                    savePersistPlans(persistPlans);
                    console.log('新任务已保存到 localStorage');

                    // 2. 立即更新前端状态
                    setPlans(prevPlans => [...prevPlans, newLocalPlan]);

                    // 3. 尝试保存到后端
                    try {
                        await xmApi.taskApi.addPlan(planDataRequest);
                        console.log('新任务已保存到后端');
                        message.success('任务已创建');
                    } catch (backendError) {
                        console.warn('后端保存失败，但本地数据已保存:', backendError);
                        message.warning('任务已在本地创建，正在重试同步到服务器...');

                        try {
                            await xmApi.taskApi.addPlan(planDataRequest);
                            console.log('重试成功，新任务已保存到后端');
                        } catch (retryError) {
                            console.error('重试失败，任务仅保存在本地:', retryError);
                            message.warning('任务已保存在本地，请稍后手动刷新同步');
                        }
                    }

                    // 新增待处理任务后，重置待处理分页
                    setPagination((prev) => ({
                        ...prev,
                        todo: { ...prev.todo, current: 1 },
                    }));
                }

                // 不强制重新加载，保持使用本地数据
                setIsModalOpen(false);
                form.resetFields();
            } catch (e) {
                console.error('操作失败:', e);
                message.error('操作失败');
            } finally {
                setIsLoading(false);
            }
        },
        [editingPlan, form, fetchTaskList, updatePlan, harvestManagers],
    );


    // 处理任务编辑
    const handleEditTask = useCallback((plan: PersistPlan) => {
        console.log('handleEditTask 被调用，plan:', plan);
        console.log('任务状态:', plan.status);

        // 检查任务状态 - 执行中和已归档的不能编辑
        const taskStatus = plan.status;
        console.log('判断后的状态:', taskStatus);

        if (taskStatus === '执行中' || taskStatus === '已归档') {
            console.log('状态不符合，显示警告弹框');
            Modal.warning({
                title: '无法编辑',
                content: (
                    <div>
                        <p><strong>该任务当前状态为「{taskStatus}」</strong></p>
                        <p>执行中和已归档的任务无法编辑。</p>
                        <p style={{ color: '#999', fontSize: '12px', marginTop: 8 }}>
                            如需编辑，请先将任务状态改为「待执行」。
                        </p>
                    </div>
                ),
                okText: '知道了',
            });
            return;
        }

        setEditingPlan(plan);

        // 查找对应的 manager 对象
        const managerObj = harvestManagers.find((m: any) =>
            String(m.userId || m.id) === String(plan.managerId)
        );

        form.setFieldsValue({
            title: plan.taskName,
            managerId: plan.managerId !== undefined && plan.managerId !== null && plan.managerId !== 0 ? plan.managerId : ((managerObj?.userId || managerObj?.id) || 'czzf_zhangming'),
            person: managerObj?.userName || managerObj?.name || plan.manager,
            priority: plan.priority,
            status: plan.status,
            weight: plan.estimatedWeight || plan.totalTaskQuantity || 0,
            area: plan.harvestArea || '未指定',
            desc: plan.executeRemark || '',
            large: plan.inputData?.large ?? plan.fruitLarge ?? 0,
            mid: plan.inputData?.mid ?? plan.fruitMid ?? 0,
            small: plan.inputData?.small ?? plan.fruitSmall ?? 0,
            workers: plan.schemes?.recommended?.workers ?? plan.recommendWorkers ?? 0,
            drones: plan.schemes?.recommended?.drones ?? plan.recommendDrones ?? 0,
            trucks: plan.schemes?.recommended?.trucks ?? plan.recommendTrucks ?? 0,
            boxes: plan.schemes?.recommended?.boxes ?? plan.recommendBoxes ?? 0,
            days: plan.schemes?.recommended?.days ?? plan.recommendDays ?? 0,
        });
        setIsModalOpen(true);
    }, [form, harvestManagers]);

    // 处理任务删除
    const handleDeleteTask = useCallback(async (task_id: string) => {
        console.log('handleDeleteTask 被调用，task_id:', task_id);

        // 先找到要删除的任务信息
        const planToDelete = plans.find((p) => p.planId === task_id || p.taskId === task_id || p.id === task_id);
        console.log('找到的任务:', planToDelete);
        console.log('任务状态:', planToDelete?.status);

        // 检查任务状态 - 执行中和已归档的不能删除
        if (planToDelete) {
            const taskStatus = planToDelete.status;
            console.log('判断后的状态:', taskStatus);

            if (taskStatus === '执行中' || taskStatus === '已归档') {
                console.log('状态不符合，显示警告弹框');
                Modal.warning({
                    title: '无法删除',
                    content: (
                        <div>
                            <p><strong>该任务当前状态为「{taskStatus}」</strong></p>
                            <p>执行中和已归档的任务无法删除。</p>
                            <p style={{ color: '#999', fontSize: '12px', marginTop: 8 }}>
                                如需删除，请先将任务状态改为「待执行」。
                            </p>
                        </div>
                    ),
                    okText: '知道了',
                });
                return;
            }
        }

        // 二次确认，防止误删
        Modal.confirm({
            title: '确认删除',
            content: '是否确定删除该任务？删除后无法恢复',
            okText: '删除',
            okType: 'danger',
            cancelText: '取消',
            onOk: async () => {
                try {
                    setIsLoading(true);

                    // 调用后端API删除
                    await xmApi.taskApi.deletePlan(task_id);

                    // 删除后重置对应状态的分页
                    if (planToDelete) {
                        let statusKey: StatusKey = 'todo';
                        if (planToDelete.status === '执行中') statusKey = 'doing';
                        else if (planToDelete.status === '已归档') statusKey = 'done';

                        setPagination((prev) => ({
                            ...prev,
                            [statusKey]: {
                                ...prev[statusKey],
                                current: 1,
                            },
                        }));
                    }

                    // 重新从后端加载最新数据
                    await fetchTaskList();
                    message.success('任务已删除');
                } catch (error: any) {
                    console.error('删除任务失败:', error);

                    // 检查是否是外键约束错误
                    const errorMsg = error.message || error.response?.data?.msg || JSON.stringify(error);
                    if (errorMsg.includes('foreign key') || errorMsg.includes('外键')) {
                        Modal.error({
                            title: '删除失败',
                            content: (
                                <div>
                                    <p><strong>数据库外键约束错误</strong></p>
                                    <p>该计划下还有关联的采摘任务数据，无法直接删除。</p>
                                    <p style={{ color: '#999', fontSize: '12px', marginTop: 8 }}>
                                        请联系后端开发人员处理，或先删除该计划下的采摘任务。
                                    </p>
                                </div>
                            ),
                            okText: '知道了',
                        });
                    } else {
                        message.error('删除任务失败：' + (error.message || '未知错误'));
                    }
                } finally {
                    setIsLoading(false);
                }
            },
        });
    }, [plans, fetchTaskList]);

    // 下发任务到采摘总负责人
    const sendToHarvestManager = useCallback(async (planId: string) => {
        setIsLoading(true);
        try {
            // 找到当前计划，保留原有的负责人信息
            const currentPlan = plans.find((p) => p.planId === planId);
            const oldStatus = currentPlan?.status || '待执行';

            await updatePlan(planId, {
                status: '执行中',
                planStatus: '执行中',
                status: '执行中',
                startTime: new Date().toISOString().replace('T', ' ').substring(0, 19),
                manager: currentPlan?.manager,
                managerId: currentPlan?.principalId || currentPlan?.managerId,
            });
            message.success(`任务推进成功，从 ${oldStatus} 到 执行中`);
        } catch (error) {
            console.error('下发任务失败：', error);
            message.error('下发任务失败，请重试');
        } finally {
            setIsLoading(false);
        }
    }, [updatePlan, plans]);

    // 重新预测功能
    const handleRepredict = useCallback((plan: any) => {
        message.info('重新预测功能将跳转到规划页面进行');
        setTimeout(() => {
            window.location.href = '/factory/harvest/plan';
        }, 500);
    }, []);

    // 处理任务状态更新
    const handleStatusUpdate = useCallback((plan: any) => {
        const oldStatus = plan.status || '待执行';
        const nextStatus = oldStatus === '待执行' ? '执行中' :
            oldStatus === '执行中' ? '已归档' : '已归档';

        // 准备更新数据，包含所有必要字段
        const updateData: any = {
            status: nextStatus,
            status: nextStatus,
            planStatus: nextStatus,
            startTime: nextStatus === '执行中' ? new Date().toISOString().replace('T', ' ').substring(0, 19) : plan.startTime,
            archiveTime: nextStatus === '已归档' ? new Date().toISOString().replace('T', ' ').substring(0, 19) : plan.archiveTime,
            // 传递任务名称
            taskName: plan.taskName || plan.planName || `采摘任务_${plan.planId}`,
            // 传递 executeRemark，确保数据不会丢失
            executeRemark: plan.executeRemark,
            // 传递现有的大小果和推荐方案数据作为基础
            fruitLarge: plan.fruitLarge || plan.inputData?.large || 0,
            fruitMid: plan.fruitMid || plan.inputData?.mid || 0,
            fruitSmall: plan.fruitSmall || plan.inputData?.small || 0,
            recommendWorkers: plan.recommendWorkers || plan.planSchemes?.recommended?.workers || 0,
            recommendDrones: plan.recommendDrones || plan.planSchemes?.recommended?.drones || 0,
            recommendTrucks: plan.recommendTrucks || plan.planSchemes?.recommended?.trucks || 0,
            recommendPackers: plan.recommendPackers || Math.ceil((plan.estimatedWeight || 0) / 100) || 0,
            recommendShippers: plan.recommendShippers || Math.ceil((plan.estimatedWeight || 0) / 150) || 0,
            recommendBoxes: plan.recommendBoxes || plan.planSchemes?.recommended?.boxes || 0,
            recommendDays: plan.recommendDays || plan.planSchemes?.recommended?.days || 1,
            harvestArea: plan.harvestArea || plan.area || '未指定',
            terrainFactor: plan.terrainFactor || plan.inputData?.terrainLabel || '平原',
            weatherForecast: plan.weatherForecast || plan.inputData?.weather || '晴天',
            estimatedWeight: plan.estimatedWeight || 0,
            estimatedTotal: plan.estimatedTotal || plan.estimatedWeight || 0,
            estimatedLoad: plan.estimatedLoad || plan.estimatedWeight || 0,
            manager: plan.manager,
            managerId: plan.principalId || plan.managerId,
            priority: plan.priority || '中',
        };

        // 其他状态变更，使用现有数据
        console.log('其他状态变更，使用现有数据');

        updatePlan(plan.planId || plan.taskId, updateData);
        message.success(`任务推进成功，从 ${oldStatus} 到 ${nextStatus}`);
    }, [updatePlan]);

    return (
        <div style={{ padding: 24, background: '#f5f7fa', minHeight: '100vh' }}>
            <GlobalHeader />
            <Title level={4}>
                <UserOutlined /> 采摘任务分配管理
            </Title>


            <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col xs={12} sm={6}>
                    <Card variant="outlined" hoverable className="glass-card">
                        <Statistic
                            title="待处理"
                            value={stats.todo}
                            prefix={<ClockCircleOutlined style={{ color: '#3b82f6' }} />}
                            valueStyle={{ color: '#3b82f6' }}
                        />
                        <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                            占比 {stats.total > 0 ? ((stats.todo / stats.total) * 100).toFixed(1) : 0}%
                        </div>
                    </Card>
                </Col>
                <Col xs={12} sm={6}>
                    <Card variant="outlined" hoverable className="glass-card">
                        <Statistic
                            title="执行中"
                            value={stats.doing}
                            prefix={<TeamOutlined style={{ color: '#f59e0b' }} />}
                            valueStyle={{ color: '#f59e0b' }}
                        />
                        <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                            占比 {stats.total > 0 ? ((stats.doing / stats.total) * 100).toFixed(1) : 0}%
                        </div>
                    </Card>
                </Col>
                <Col xs={12} sm={6}>
                    <Card variant="outlined" hoverable className="glass-card">
                        <Statistic
                            title="已归档"
                            value={stats.done}
                            prefix={<CheckCircleOutlined style={{ color: '#6b7280' }} />}
                            valueStyle={{ color: '#6b7280' }}
                        />
                        <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                            占比 {stats.total > 0 ? ((stats.done / stats.total) * 100).toFixed(1) : 0}%
                        </div>
                    </Card>
                </Col>
                <Col xs={12} sm={6}>
                    <Card variant="outlined" hoverable>
                        <Statistic
                            title="总产量(kg)"
                            value={stats.totalWeight.toFixed(1)}
                            prefix="📊"
                        />
                        <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                            平均 {stats.avgWeight} kg/任务
                        </div>
                    </Card>
                </Col>
            </Row>

            <Card
                style={{ marginBottom: 24 }}
                styles={{ body: { padding: '16px 20px' } }}
            >
                <Row justify="space-between" align="middle">
                    <Col xs={24} sm={12} lg={8}>
                        <Space.Compact style={{ width: '100%' }}>
                            <Input
                                placeholder="搜索任务/负责人/区域"
                                value={searchText}
                                onChange={(e) => {
                                    setSearchText(e.target.value);
                                    // 搜索时重置所有分页
                                    setPagination({
                                        todo: { current: 1, pageSize: PAGE_SIZE },
                                        doing: { current: 1, pageSize: PAGE_SIZE },
                                        done: { current: 1, pageSize: PAGE_SIZE },
                                    });
                                }}
                                prefix={<SearchOutlined />}
                            />
                            <Button
                                icon={<ReloadOutlined />}
                                onClick={() => {
                                    setSearchText('');
                                    // 清空搜索时重置所有分页
                                    setPagination({
                                        todo: { current: 1, pageSize: PAGE_SIZE },
                                        doing: { current: 1, pageSize: PAGE_SIZE },
                                        done: { current: 1, pageSize: PAGE_SIZE },
                                    });
                                }}
                            />
                        </Space.Compact>
                    </Col>
                    <Col>
                        <Space>
                            <input
                                type="file"
                                ref={fileInputRef}
                                style={{ display: 'none' }}
                                accept=".csv,.xls,.xlsx"
                                onChange={handleImport}
                            />
                            <Button icon={<ExportOutlined />} onClick={handleExport}>
                                导出完整任务
                            </Button>
                            <Button
                                type="primary"
                                icon={<PlusOutlined />}
                                onClick={() => {
                                    setEditingPlan(null);
                                    form.resetFields();
                                    setIsModalOpen(true);
                                }}
                            >
                                分配新任务
                            </Button>
                        </Space>
                    </Col>
                </Row>
            </Card>

            {/* 批量操作栏 - 暂未启用 */}
            {/* <BatchActions
                selectedTasks={selectedTasks}
                onBatchDelete={handleBatchDelete}
                onBatchStatusUpdate={handleBatchStatusUpdate}
                onClearSelection={handleClearSelection}
            /> */}

            {/* 数据可视化模块 */}
            <DataVisualization
                tasks={plans}
                onRefresh={() => fetchTaskList(false)}
                onForceSync={() => fetchTaskList(true)}
            />

            {isLoading ? (
                <LoadingSkeleton />
            ) : (
                <Row gutter={[24, 24]}>
                    {Object.entries(STATUS_CONFIG).map(([status, config]) => (
                        <TaskColumn
                            key={status}
                            title={status}
                            status={status as TaskStatus}
                            color={config.color}
                            statusKey={config.key}
                            plans={filteredPlans.filter((t) => t.status === status)}
                            pagination={pagination[config.key]}
                            onPaginationChange={handlePaginationChange}
                            onEdit={handleEditTask}
                            onDelete={handleDeleteTask}
                            onStatusUpdate={handleStatusUpdate}
                            onSelect={handleTaskSelect}
                            onDetail={handleTaskDetail}
                            onSendToHarvestManager={sendToHarvestManager}
                            onRepredict={handleRepredict}
                            selectedTasks={selectedTasks}
                        />
                    ))}
                </Row>
            )}

            {/* 任务详情抽屉 */}
            <TaskDetailDrawer
                visible={isDetailDrawerOpen}
                task={selectedTask}
                onClose={() => setIsDetailDrawerOpen(false)}
            />

            {/* 新增/编辑弹窗 */}
            <Modal
                title={editingPlan ? '编辑任务详情' : '新增任务详情'}
                open={isModalOpen}
                onOk={() => form.submit()}
                onCancel={() => {
                    setIsModalOpen(false);
                    form.resetFields();
                }}
                confirmLoading={isLoading}
                width={800}
                destroyOnHidden
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleFormSubmit}
                    initialValues={{
                        priority: '中',
                        status: '待处理',
                        weight: 0,
                        large: 0,
                        mid: 0,
                        small: 0,
                        workers: 0,
                        drones: 0,
                        trucks: 0,
                        boxes: 0,
                        days: 1,
                    }}
                >
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="title"
                                label="任务名称"
                                rules={[{ required: true }]}
                            >
                                <Input placeholder="如：A区苹果采摘" />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="area" label="作业区域">
                                <Input placeholder="如：A区/山地/平原" />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item
                                name="managerId"
                                label="负责人"
                                rules={[{ required: true }]}
                            >
                                <Select
                                    placeholder="选择负责人"
                                    options={harvestManagers.map((manager: any) => ({
                                        value: manager.userId || manager.id,
                                        label: manager.userName || manager.name,
                                    }))}
                                    onChange={(value, option) => {
                                        form.setFieldsValue({ person: option?.label });
                                    }}
                                />
                            </Form.Item>
                            <Form.Item name="person" hidden>
                                <Input />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item
                                name="priority"
                                label="优先级"
                                rules={[{ required: true }]}
                            >
                                <Select>
                                    <Option value="高">高</Option>
                                    <Option value="中">中</Option>
                                    <Option value="低">低</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="status" label="任务状态">
                                <Select>
                                    <Option value="待处理">待处理</Option>
                                    <Option value="执行中">执行中</Option>
                                    <Option value="已归档">已归档</Option>
                                </Select>
                            </Form.Item>
                        </Col>
                    </Row>

                    <Divider orientation="left">产量信息</Divider>
                    <Row gutter={16}>
                        <Col span={8}>
                            <Form.Item name="large" label="大果数量">
                                <InputNumber style={{ width: '100%' }} min={0} />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="mid" label="中果数量">
                                <InputNumber style={{ width: '100%' }} min={0} />
                            </Form.Item>
                        </Col>
                        <Col span={8}>
                            <Form.Item name="small" label="小果数量">
                                <InputNumber style={{ width: '100%' }} min={0} />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="weight" label="预期产出(kg)">
                                <InputNumber style={{ width: '100%' }} min={0} precision={1} />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Divider orientation="left">资源规划</Divider>
                    <Row gutter={16}>
                        <Col span={6}>
                            <Form.Item name="workers" label="推荐人力">
                                <InputNumber style={{ width: '100%' }} min={0} />
                            </Form.Item>
                        </Col>
                        <Col span={6}>
                            <Form.Item name="drones" label="推荐无人机">
                                <InputNumber style={{ width: '100%' }} min={0} />
                            </Form.Item>
                        </Col>
                        <Col span={6}>
                            <Form.Item name="trucks" label="推荐车辆">
                                <InputNumber style={{ width: '100%' }} min={0} />
                            </Form.Item>
                        </Col>
                        <Col span={6}>
                            <Form.Item name="boxes" label="推荐包材">
                                <InputNumber style={{ width: '100%' }} min={0} />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item name="days" label="推荐工期(天)">
                                <InputNumber style={{ width: '100%' }} min={1} />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item name="desc" label="执行备注">
                        <Input.TextArea rows={3} />
                    </Form.Item>
                </Form>
            </Modal>

        </div>
    );
};

export default Assignment;
