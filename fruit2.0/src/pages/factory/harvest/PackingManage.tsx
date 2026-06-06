import React, { useState, useEffect, useMemo } from 'react';
import {
    Card,
    Row,
    Col,
    Table,
    Button,
    Space,
    Input,
    Select,
    DatePicker,
    Modal,
    Form,
    InputNumber,
    message,
    Tag,
    Progress,
    Statistic,
    Descriptions,
    Spin,
    Popconfirm,
    Tooltip,
    Tabs,
} from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    SearchOutlined,
    ReloadOutlined,
    UserOutlined,
    EyeOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
} from '@ant-design/icons';
import type { SortingTask, SortingResult, GradeConfig, Employee, QualityReview, SortingTaskFullDetail, SortingTaskStatus } from '@/types/harvesting';
import { sortingApi } from '@/services/xm/sortingApi';
import { userApi } from '@/services/xm/userApi';
import taskApi from '@/services/xm/taskApi';
import ReactECharts from 'echarts-for-react';

const { RangePicker } = DatePicker;
const { Option } = Select;

const normalizeText = (value: any) => String(value ?? '').trim().toLowerCase();

const hasActiveQuery = (query: {
    taskId: string;
    sortStatus?: SortingTaskStatus;
    assignUserId?: string;
}) => Boolean(query.taskId || query.sortStatus || query.assignUserId);

const SortingTaskManagement = () => {
    const [sortingTasks, setSortingTasks] = useState<SortingTask[]>([]);
    const [allSortingTasks, setAllSortingTasks] = useState<SortingTask[]>([]);
    const [gradeConfigs, setGradeConfigs] = useState<GradeConfig[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('tasks');

    const [queryParams, setQueryParams] = useState({
        taskId: '',
        sortStatus: undefined as SortingTaskStatus | undefined,
        assignUserId: undefined as string | undefined,
    });
    const [appliedQueryParams, setAppliedQueryParams] = useState({
        taskId: '',
        sortStatus: undefined as SortingTaskStatus | undefined,
        assignUserId: undefined as string | undefined,
    });

    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 10,
        total: 0,
    });

    const [assignModalVisible, setAssignModalVisible] = useState(false);
    const [resultModalVisible, setResultModalVisible] = useState(false);
    const [reviewModalVisible, setReviewModalVisible] = useState(false);
    const [detailModalVisible, setDetailModalVisible] = useState(false);
    const [addModalVisible, setAddModalVisible] = useState(false);

    const [currentTask, setCurrentTask] = useState<SortingTask | null>(null);
    const [taskDetail, setTaskDetail] = useState<SortingTaskFullDetail | null>(null);

    const [assignForm] = Form.useForm();
    const [resultForm] = Form.useForm();
    const [reviewForm] = Form.useForm();
    const [addForm] = Form.useForm();

    const loadSortingTasks = async (
        nextQuery = appliedQueryParams,
        employeeSource = employees,
    ) => {
        setLoading(true);
        try {
            // 首先获取所有任务数据，用于统计
            const allParams: any = {
                pageNum: 1,
                pageSize: 1000,
            };
            
            console.log('获取所有任务数据，参数：', allParams);
            const allRes: any = await sortingApi.getTaskList(allParams);
            const allList = allRes.list || allRes.rows || allRes.records || allRes?.data?.list || allRes?.data?.rows || allRes?.data?.records || [];
            
            console.log('所有任务列表原始数据：', allList);
            
            const allMappedList = allList.map((item: any) => {
                const userId = item.assignUserId || item.managerId || item.userId;
                const employee = employeeSource.find(emp => String(emp.userId) === String(userId));
                const userName = item.assignUserName || employee?.userName || '';
                const originalStatus = item.sortStatus || item.status;

                return {
                    ...item,
                    taskId: item.taskId || item.id,
                    taskName: item.taskName || item.name,
                    fruitType: item.fruitType || item.fruit,
                    batchNo: item.batchNo || item.batch,
                    sortStatus: mapStatus(originalStatus),
                    assignUserId: userId,
                    assignUserName: userName,
                    target: item.target || item.targetWeight || item.harvestWeight,
                    estimatedWeight: item.estimatedWeight || item.estimateWeight,
                    completedWeight: item.completedWeight || item.finishedWeight,
                    badWeight: item.badWeight,
                    badRate: item.badRate,
                };
            });
            
            setAllSortingTasks(allMappedList);
            
            // 然后处理当前页面的数据
            const filtering = hasActiveQuery(nextQuery);
            const params: any = {
                pageNum: filtering ? 1 : pagination.current,
                pageSize: filtering ? 1000 : pagination.pageSize,
            };

            if (nextQuery.taskId) {
                params.taskId = nextQuery.taskId;
                params.keyword = nextQuery.taskId;
            }
            if (nextQuery.sortStatus) {
                params.sortStatus = nextQuery.sortStatus;
            }
            if (nextQuery.assignUserId) {
                params.assignUserId = nextQuery.assignUserId;
            }

            console.log('loadSortingTasks 被调用，参数：', params);
            const res: any = await sortingApi.getTaskList(params);
            const list = res.list || res.rows || res.records || res?.data?.list || res?.data?.rows || res?.data?.records || [];
            const total = Number(res.total || res?.data?.total || list.length || 0);

            console.log('当前页面任务列表原始数据：', list);

            const mappedList = list.map((item: any) => {
                const userId = item.assignUserId || item.managerId || item.userId;
                const employee = employeeSource.find(emp => String(emp.userId) === String(userId));
                const userName = item.assignUserName || employee?.userName || '';
                const originalStatus = item.sortStatus || item.status;

                return {
                    ...item,
                    taskId: item.taskId || item.id,
                    taskName: item.taskName || item.name,
                    fruitType: item.fruitType || item.fruit,
                    batchNo: item.batchNo || item.batch,
                    sortStatus: mapStatus(originalStatus),
                    assignUserId: userId,
                    assignUserName: userName,
                    target: item.target || item.targetWeight || item.harvestWeight,
                    estimatedWeight: item.estimatedWeight || item.estimateWeight,
                    completedWeight: item.completedWeight || item.finishedWeight,
                    badWeight: item.badWeight,
                    badRate: item.badRate,
                };
            });

            const filteredList = mappedList.filter((item: any) => {
                const keyword = normalizeText(nextQuery.taskId);
                const taskMatched = !keyword || [
                    item.taskId,
                    item.taskName,
                    item.batchNo,
                    item.fruitType,
                    item.assignUserName,
                ].some((value) => normalizeText(value).includes(keyword));

                // 修复状态匹配逻辑，考虑原始状态和映射后的状态
                const originalStatus = item.sortStatus || item.status;
                const mappedStatus = mapStatus(originalStatus);
                const statusMatched = !nextQuery.sortStatus || 
                    mappedStatus === nextQuery.sortStatus || 
                    originalStatus === nextQuery.sortStatus;
                
                const assignMatched = !nextQuery.assignUserId || String(item.assignUserId) === String(nextQuery.assignUserId);

                return taskMatched && statusMatched && assignMatched;
            });

            setSortingTasks(filteredList);
            setPagination(prev => ({
                ...prev,
                current: filtering ? 1 : prev.current,
                total: filtering ? filteredList.length : total,
            }));
        } catch (error) {
            console.error('获取分果任务列表失败：', error);
            message.error('获取分果任务列表失败');
        } finally {
            setLoading(false);
        }
    };

    const mapStatus = (status: string): SortingTaskStatus => {
        const statusMap: Record<string, SortingTaskStatus> = {
            '待分配': '待处理',
            '进行中': '执行中',
            '待处理': '待处理',
            '执行中': '执行中',
            '已完成': '已完成',
            '已复核': '已复核',
        };
        return statusMap[status] || '待处理';
    };

    const loadGradeConfigs = async () => {
        try {
            const res: any = await sortingApi.getGradeList({ pageNum: 1, pageSize: 100 });
            const list = res.list || res.rows || [];
            setGradeConfigs(list);
        } catch (error) {
            console.error('获取等级配置失败：', error);
        }
    };

    const loadEmployees = async () => {
        try {
            // 获取所有员工，不限制角色
            const res: any = await userApi.getUserListDetail({ 
                pageNum: 1, 
                pageSize: 200
            });
            const list = (res.list || res.rows || res.records || res?.data?.list || res?.data?.rows || []).map((item: any) => ({
                ...item,
                userId: item.userId || item.id,
                userName: item.userName || item.nickName || item.account,
            }));
            console.log('员工列表原始数据：', list);
            setEmployees(list);
            return list;
        } catch (error) {
            console.error('获取员工列表失败：', error);
            return [];
        }
    };

    useEffect(() => {
        const initData = async () => {
            const employeeList = await loadEmployees();
            loadGradeConfigs();
            loadSortingTasks(appliedQueryParams, employeeList);
        };
        initData();
    }, [pagination.current, pagination.pageSize, appliedQueryParams]);

    const taskStats = useMemo(() => {
        const todo = allSortingTasks.filter(t => ['待处理', '待分配'].includes(t.sortStatus)).length;
        const inProgress = allSortingTasks.filter(t => ['执行中', '进行中'].includes(t.sortStatus)).length;
        const done = allSortingTasks.filter(t => ['已完成', '已复核'].includes(t.sortStatus)).length;
        const total = allSortingTasks.length;
        const totalCompletedWeight = allSortingTasks
            .filter(t => ['已完成', '已复核'].includes(t.sortStatus))
            .reduce((sum, t) => sum + (t.target || t.targetWeight || t.estimatedWeight || 0), 0);
        const avgBadRate = total > 0 ?
            (allSortingTasks.reduce((sum, t) => sum + (t.badRate || 0), 0) / total * 100).toFixed(1) : '0';

        return { todo, inProgress, done, total, totalCompletedWeight, avgBadRate };
    }, [allSortingTasks]);

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            '待处理': 'orange',
            '待分配': 'orange',
            '执行中': 'blue',
            '进行中': 'blue',
            '已完成': 'green',
            '已复核': 'purple',
        };
        return colors[status] || 'default';
    };

    const handleAssignTask = (task: any) => {
        const currentStatus = task.sortStatus;

        if (['执行中', '进行中'].includes(currentStatus)) {
            message.info('任务正在执行中，不能分配');
            return;
        }

        if (currentStatus === '已完成') {
            message.info('任务已完成，不能分配');
            return;
        }

        if (currentStatus === '已复核') {
            message.info('任务已复核，不能分配');
            return;
        }

        setCurrentTask(task);

        const existingUserId = task.assignUserId;
        const existingUserName = task.assignUserName;
        const existingTargetWeight = task.target || task.targetWeight || task.harvestWeight || task.estimatedWeight;

        assignForm.setFieldsValue({
            assignUserId: existingUserId,
            assignUserName: existingUserName,
            harvestWeight: existingTargetWeight,
        });
        setAssignModalVisible(true);
    };

    const handleSaveAssign = async () => {
        try {
            const values = await assignForm.validateFields();
            const targetTaskId = currentTask!.taskId;
            const selectedEmp = employees.find(emp => emp.userId === values.assignUserId);
            const targetWeight = values.harvestWeight;

            console.log('更新任务参数：', {
                taskId: targetTaskId,
                assignUserId: values.assignUserId,
                target: targetWeight,
                targetWeight: targetWeight,
                estimatedWeight: targetWeight,
                sortStatus: '进行中',
                status: '进行中',
            });

            const res = await sortingApi.updateTask({
                taskId: targetTaskId,
                assignUserId: values.assignUserId,
                target: targetWeight,
                targetWeight: targetWeight,
                estimatedWeight: targetWeight,
                sortStatus: '进行中',
                status: '进行中',
            });

            console.log('更新任务响应：', res);

            message.success('任务分配成功');
            setAssignModalVisible(false);

            loadSortingTasks();
        } catch (error) {
            console.error('分配任务失败：', error);
            message.error('分配任务失败');
        }
    };

    const handleReportResult = (task: SortingTask) => {
        setCurrentTask(task);
        resultForm.resetFields();
        setResultModalVisible(true);
    };

    const handleSaveResult = async () => {
        try {
            const values = await resultForm.validateFields();
            console.log('上报分果结果参数：', {
                taskId: currentTask!.taskId,
                ...values,
            });
            const res = await sortingApi.addResult({
                taskId: currentTask!.taskId,
                ...values,
            });
            console.log('上报分果结果响应：', res);
            message.success('分果结果上报成功');
            setResultModalVisible(false);
            loadSortingTasks();
        } catch (error) {
            console.error('上报分果结果失败：', error);
            message.error('上报分果结果失败');
        }
    };

    const handleReviewTask = (task: SortingTask) => {
        setCurrentTask(task);
        reviewForm.resetFields();
        setReviewModalVisible(true);
    };

    const handleSaveReview = async () => {
        try {
            const values = await reviewForm.validateFields();
            console.log('质检复核参数：', {
                taskId: currentTask!.taskId,
                ...values,
            });
            const res = await sortingApi.addReview({
                taskId: currentTask!.taskId,
                ...values,
            });
            console.log('质检复核响应：', res);
            message.success('质检复核成功');
            setReviewModalVisible(false);
            loadSortingTasks();
        } catch (error) {
            console.error('质检复核失败：', error);
            message.error('质检复核失败');
        }
    };

    const handleViewDetail = async (task: SortingTask) => {
        setCurrentTask(task);
        try {
            const res: any = await sortingApi.getFullDetail(task.taskId);
            setTaskDetail(res);
            setDetailModalVisible(true);
        } catch (error) {
            console.error('获取任务详情失败：', error);
            message.error('获取任务详情失败');
        }
    };

    const handleSearch = () => {
        console.log('查询按钮被点击，当前参数：', queryParams);
        setAppliedQueryParams({ ...queryParams });
        setPagination(prev => ({ ...prev, current: 1 }));
    };

    const handleReset = () => {
        const emptyQuery = {
            taskId: '',
            sortStatus: undefined,
            assignUserId: undefined,
        };
        setQueryParams(emptyQuery);
        setAppliedQueryParams(emptyQuery);
        setPagination(prev => ({ ...prev, current: 1 }));
    };

    const handleRefresh = async () => {
        const employeeList = await loadEmployees();
        loadSortingTasks(appliedQueryParams, employeeList);
        loadGradeConfigs();
    };

    const handleSaveAddTask = async () => {
        try {
            const values = await addForm.validateFields();
            console.log('新增任务参数：', values);

            const commonTaskData = {
                taskId: values.taskId,
                taskName: values.taskName,
                taskType: 'sorting',
                taskQuantity: 1,
                status: '待处理',
                remark: values.remark,
            };

            console.log('第一步：创建通用任务', commonTaskData);
            await taskApi.addTask(commonTaskData);

            const sortingTaskData = {
                taskId: values.taskId,
                taskName: values.taskName,
                fruitType: values.fruitType,
                batchNo: values.batchNo,
                sortStatus: '待处理',
                target: values.target,
                targetWeight: values.target,
                estimatedWeight: values.estimatedWeight,
                remark: values.remark,
            };

            console.log('第二步：创建分果任务', sortingTaskData);
            const res = await sortingApi.addTask(sortingTaskData);

            console.log('新增任务响应：', res);
            message.success('新增任务成功');
            setAddModalVisible(false);
            loadSortingTasks();
        } catch (error) {
            console.error('新增任务失败：', error);
            message.error('新增任务失败');
        }
    };

    const getGradePieChartOption = () => {
        const fruitTypeCount: Record<string, number> = {};

        allSortingTasks.forEach(task => {
            const fruitType = task.fruitType || '未知';
            fruitTypeCount[fruitType] = (fruitTypeCount[fruitType] || 0) + 1;
        });

        const gradeData = Object.entries(fruitTypeCount).map(([name, value]) => ({
            name,
            value,
        }));

        return {
            tooltip: { trigger: 'item', formatter: '{b}: {c}个 ({d}%)' },
            legend: { orient: 'vertical', right: '5%', top: 'center' },
            series: [
                {
                    name: '水果品类分布',
                    type: 'pie',
                    radius: ['40%', '70%'],
                    center: ['40%', '50%'],
                    itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
                    data: gradeData.length > 0 ? gradeData : [{ name: '暂无数据', value: 1 }],
                }
            ]
        };
    };

    const getRadarChartOption = () => {
        const empCount = employees.length;
        const todoCount = allSortingTasks.filter(t => ['待处理', '待分配'].includes(t.sortStatus)).length;
        const inProgressCount = allSortingTasks.filter(t => ['执行中', '进行中'].includes(t.sortStatus)).length;
        const doneCount = allSortingTasks.filter(t => t.sortStatus === '已完成').length;
        const avgTarget = allSortingTasks.length > 0
            ? Math.round(allSortingTasks.reduce((sum, t) => sum + (t.target || t.targetWeight || t.estimatedWeight || 0), 0) / allSortingTasks.length)
            : 0;

        return {
            title: { text: '任务统计雷达图' },
            tooltip: {},
            legend: { data: ['当前数据'] },
            radar: {
                indicator: [
                    { name: '员工数量', max: Math.max(empCount * 2, 50) },
                    { name: '待处理任务', max: Math.max(todoCount * 2, 20) },
                    { name: '执行中任务', max: Math.max(inProgressCount * 2, 20) },
                    { name: '已完成任务', max: Math.max(doneCount * 2, 20) },
                    { name: '平均目标重量', max: Math.max(avgTarget * 2, 100) },
                ]
            },
            series: [
                {
                    name: '统计数据',
                    type: 'radar',
                    data: [
                        {
                            value: [empCount, todoCount, inProgressCount, doneCount, avgTarget],
                            name: '当前数据'
                        }
                    ]
                }
            ]
        };
    };

    const getCombinedChartOption = () => {
        const monthlyData: Record<string, { count: number; weight: number }> = {};

        allSortingTasks.forEach(task => {
            const createTime = task.createTime;
            if (createTime) {
                const month = createTime.substring(0, 7);
                if (!monthlyData[month]) {
                    monthlyData[month] = { count: 0, weight: 0 };
                }
                monthlyData[month].count++;
                monthlyData[month].weight += (task.target || task.targetWeight || task.estimatedWeight || 0);
            }
        });

        const sortedMonths = Object.keys(monthlyData).sort();
        const months = sortedMonths.length > 0 ? sortedMonths : ['暂无数据'];
        const taskCounts = months.map(m => monthlyData[m]?.count || 0);
        const weights = months.map(m => monthlyData[m]?.weight || 0);

        return {
            title: { text: '月度任务统计' },
            tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
            legend: { data: ['任务数量', '目标重量(kg)'] },
            xAxis: [
                {
                    type: 'category',
                    data: months,
                    axisPointer: { type: 'shadow' }
                }
            ],
            yAxis: [
                {
                    type: 'value',
                    name: '任务数量',
                    position: 'left'
                },
                {
                    type: 'value',
                    name: '目标重量',
                    position: 'right'
                }
            ],
            series: [
                {
                    name: '任务数量',
                    type: 'bar',
                    data: taskCounts
                },
                {
                    name: '目标重量(kg)',
                    type: 'line',
                    yAxisIndex: 1,
                    data: weights
                }
            ]
        };
    };

    const getGaugeChartOption = () => {
        const completionRate = allSortingTasks.length > 0
            ? Math.round(allSortingTasks.filter(t => ['已完成', '已复核'].includes(t.sortStatus)).length / allSortingTasks.length * 100)
            : 0;

        return {
            series: [
                {
                    type: 'gauge',
                    startAngle: 180,
                    endAngle: 0,
                    min: 0,
                    max: 100,
                    splitNumber: 10,
                    itemStyle: {
                        color: '#58D9F9',
                        shadowColor: 'rgba(0,138,255,0.45)',
                        shadowBlur: 10,
                        shadowOffsetX: 2,
                        shadowOffsetY: 2
                    },
                    progress: {
                        show: true,
                        roundCap: true,
                        width: 18
                    },
                    pointer: {
                        icon: 'path://M2090.36389,615.30999 L2090.36389,615.30999 C2091.48372,615.30999 2092.40383,616.194028 2092.44859,617.312956 L2096.90698,728.755929 C2096.93055,729.366733 2096.71953,729.934958 2096.32477,730.274017 C2095.92997,730.613057 2095.3803,730.651378 2094.93229,730.370704 L1972.43274,654.677642 C1971.84865,654.316726 1971.59562,653.64472 1971.7556,653.015185 C1971.91556,652.385671 1972.45035,651.984313 1973.07657,651.984313 L1973.07657,651.984313 Z',
                        width: 10,
                        length: '75%',
                        offsetCenter: [0, '5%'],
                        itemStyle: {
                            color: 'auto'
                        }
                    },
                    axisLine: {
                        roundCap: true,
                        lineStyle: {
                            width: 18
                        }
                    },
                    axisTick: {
                        splitNumber: 2,
                        lineStyle: {
                            width: 2,
                            color: '#999'
                        }
                    },
                    splitLine: {
                        length: 12,
                        lineStyle: {
                            width: 3,
                            color: '#999'
                        }
                    },
                    axisLabel: {
                        distance: 30,
                        color: '#999',
                        fontSize: 14
                    },
                    title: {
                        show: false
                    },
                    detail: {
                        backgroundColor: '#fff',
                        borderColor: '#999',
                        borderWidth: 2,
                        width: '60%',
                        lineHeight: 40,
                        height: 40,
                        borderRadius: 8,
                        offsetCenter: [0, '35%'],
                        valueAnimation: true,
                        formatter: function (value: number) {
                            return '{value|' + value.toFixed(0) + '%}{unit|完成率}';
                        },
                        rich: {
                            value: {
                                fontSize: 30,
                                fontWeight: 'bolder',
                                color: '#777'
                            },
                            unit: {
                                fontSize: 14,
                                color: '#999',
                                padding: [0, 0, -20, 10]
                            }
                        }
                    },
                    data: [
                        {
                            value: completionRate,
                            name: '任务完成率'
                        }
                    ]
                }
            ]
        };
    };

    const columns = [
        {
            title: '任务ID',
            dataIndex: 'taskId',
            key: 'taskId',
            width: 120,
            render: (text: any, record: any) => <span style={{ fontFamily: 'monospace' }}>{text || '-'}</span>,
        },
        {
            title: '水果品类',
            dataIndex: 'fruitType',
            key: 'fruitType',
            render: (text: any, record: any) => text || '-',
        },
        {
            title: '批次号',
            dataIndex: 'batchNo',
            key: 'batchNo',
            render: (text: any, record: any) => text || '-',
        },
        {
            title: '状态',
            dataIndex: 'sortStatus',
            key: 'sortStatus',
            render: (_: any, record: any) => {
                const originalStatus = record.sortStatus || record.status;
                return <Tag color={getStatusColor(originalStatus)}>{originalStatus}</Tag>;
            },
        },
        {
            title: '负责人',
            dataIndex: 'assignUserName',
            key: 'assignUserName',
            render: (text: any, record: any) => (
                <Space>
                    <UserOutlined />
                    <span>{text || record.managerName || record.userName || '-'}</span>
                </Space>
            ),
        },
        {
            title: '目标重量',
            dataIndex: 'target',
            key: 'target',
            render: (val: any) => val ? `${val}kg` : '-',
        },
        {
            title: '预估重量',
            dataIndex: 'estimatedWeight',
            key: 'estimatedWeight',
            render: (val: any, record: any) => {
                const value = val;
                return value ? `${value}kg` : '-';
            },
        },
        {
            title: '操作',
            key: 'action',
            width: 200,
            render: (_: any, record: any) => (
                <Space size="small">
                    <Tooltip title="查看详情">
                        <Button
                            type="link"
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => handleViewDetail(record)}
                        />
                    </Tooltip>
                    <Tooltip title="分配任务">
                        <Button
                            type="link"
                            size="small"
                            onClick={() => handleAssignTask(record)}
                        >
                            分配
                        </Button>
                    </Tooltip>
                </Space>
            ),
        },
    ];

    const tabItems = useMemo(() => [
        {
            key: 'tasks',
            label: '任务列表',
            children: (
                <Table
                    columns={columns}
                    dataSource={sortingTasks}
                    rowKey="taskId"
                    loading={loading}
                    pagination={{
                        current: pagination.current,
                        pageSize: pagination.pageSize,
                        total: pagination.total,
                        showTotal: (total) => `共 ${total} 条`,
                        showSizeChanger: true,
                        showQuickJumper: true,
                        onChange: (page, pageSize) => {
                            setPagination(prev => ({ ...prev, current: page, pageSize: pageSize || 10 }));
                        },
                    }}
                />
            ),
        },
        {
            key: 'grade',
            label: '品类分布',
            children: (
                <Card>
                    <ReactECharts option={getGradePieChartOption()} style={{ height: 400 }} />
                </Card>
            ),
        },
        {
            key: 'radar',
            label: '任务统计',
            children: (
                <Card>
                    <ReactECharts option={getRadarChartOption()} style={{ height: 400 }} />
                </Card>
            ),
        },
        {
            key: 'combined',
            label: '月度统计',
            children: (
                <Card>
                    <ReactECharts option={getCombinedChartOption()} style={{ height: 400 }} />
                </Card>
            ),
        },
        {
            key: 'gauge',
            label: '完成率仪表',
            children: (
                <Card>
                    <ReactECharts option={getGaugeChartOption()} style={{ height: 400 }} />
                </Card>
            ),
        },
    ], [columns, sortingTasks, loading, pagination, employees]);

    return (
        <div style={{ padding: 24, background: '#f0f2f5', minHeight: '100vh' }}>
            {/* 统计卡片区域 - 顶部 */}
            <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col xs={24} md={24}>
                    <Row gutter={16}>
                        <Col xs={24} sm={12} md={6} lg={4}>
                            <Card>
                                <Statistic
                                    title="待处理"
                                    value={taskStats.todo}
                                    valueStyle={{ color: '#fa8c16' }}
                                    prefix={<CloseCircleOutlined />}
                                />
                            </Card>
                        </Col>
                        <Col xs={24} sm={12} md={6} lg={4}>
                            <Card>
                                <Statistic
                                    title="执行中"
                                    value={taskStats.inProgress}
                                    valueStyle={{ color: '#1890ff' }}
                                />
                            </Card>
                        </Col>
                        <Col xs={24} sm={12} md={6} lg={4}>
                            <Card>
                                <Statistic
                                    title="已完成"
                                    value={taskStats.done}
                                    valueStyle={{ color: '#52c41a' }}
                                    prefix={<CheckCircleOutlined />}
                                />
                            </Card>
                        </Col>
                        <Col xs={24} sm={12} md={6} lg={4}>
                            <Card>
                                <Statistic
                                    title="总任务数"
                                    value={taskStats.total}
                                />
                            </Card>
                        </Col>
                        <Col xs={24} sm={12} md={6} lg={4}>
                            <Card>
                                <Statistic
                                    title="总完成重量"
                                    value={taskStats.totalCompletedWeight}
                                    suffix="kg"
                                />
                            </Card>
                        </Col>
                    </Row>
                </Col>
            </Row>

            {/* 任务管理区域 */}
            <Row gutter={16}>
                <Col xs={24} md={24}>
                    <Card
                        title="分果任务管理"
                        extra={
                            <Space>

                                <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
                                    刷新
                                </Button>
                            </Space>
                        }
                    >
                        <Row gutter={16} style={{ marginBottom: 16 }}>
                            <Col xs={24} sm={8} md={6}>
                                <Input
                                    placeholder="搜索任务ID/任务名/批次/品类"
                                    value={queryParams.taskId}
                                    onChange={(e) => setQueryParams({ ...queryParams, taskId: e.target.value })}
                                    onPressEnter={handleSearch}
                                    prefix={<SearchOutlined />}
                                    allowClear
                                />
                            </Col>
                            <Col xs={24} sm={8} md={5}>
                                <Select
                                    placeholder="状态筛选"
                                    style={{ width: '100%' }}
                                    allowClear
                                    value={queryParams.sortStatus}
                                    onChange={(val) => setQueryParams({ ...queryParams, sortStatus: val })}
                                >
                                    <Option value="待处理">待处理</Option>
                                    <Option value="执行中">执行中</Option>
                                    <Option value="已完成">已完成</Option>
                                </Select>
                            </Col>
                            <Col xs={24} sm={8} md={5}>
                                <Select
                                    placeholder="负责人筛选"
                                    style={{ width: '100%' }}
                                    allowClear
                                    value={queryParams.assignUserId}
                                    onChange={(val) => setQueryParams({ ...queryParams, assignUserId: val })}
                                >
                                    {employees.map(emp => (
                                        <Option key={emp.userId} value={emp.userId}>
                                            {emp.userName}
                                        </Option>
                                    ))}
                                </Select>
                            </Col>
                            <Col xs={24} sm={24} md={8} style={{ textAlign: 'right' }}>
                                <Space>
                                    <Button onClick={handleReset}>重置</Button>
                                    <Button type="primary" onClick={handleSearch}>查询</Button>
                                </Space>
                            </Col>
                        </Row>

                        <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />
                    </Card>
                </Col>
            </Row>

            <Modal
                title="任务分配"
                open={assignModalVisible}
                onOk={handleSaveAssign}
                onCancel={() => setAssignModalVisible(false)}
                okText="确认分配"
                cancelText="取消"
                width={400}
            >
                <Form form={assignForm} layout="vertical">
                    <Form.Item
                        name="assignUserId"
                        label="选择采摘员"
                        rules={[{ required: true, message: '请选择采摘员' }]}
                    >
                        <Select
                            placeholder="请选择采摘员"
                            onChange={(value) => {
                                const selectedEmp = employees.find(emp => emp.userId === value);
                                const userName = selectedEmp?.userName || '';
                                assignForm.setFieldsValue({
                                    assignUserId: value,
                                    assignUserName: userName,
                                });
                            }}
                        >
                            {employees.map(emp => (
                                <Option key={emp.userId} value={emp.userId}>
                                    {emp.userName}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="harvestWeight"
                        label="目标重量（kg）"
                        rules={[{ required: true, message: '请输入目标重量' }]}
                    >
                        <InputNumber
                            style={{ width: '100%' }}
                            min={0}
                            step={0.1}
                            placeholder="请输入目标重量"
                        />
                    </Form.Item>

                    <Form.Item
                        name="assignUserName"
                        noStyle
                    >
                        <Input type="hidden" />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="分果结果上报"
                open={resultModalVisible}
                onOk={handleSaveResult}
                onCancel={() => setResultModalVisible(false)}
                okText="提交"
                cancelText="取消"
                width={500}
            >
                <Form form={resultForm} layout="vertical">
                    <Form.Item
                        name="gradeId"
                        label="等级选择"
                        rules={[{ required: true, message: '请选择等级' }]}
                    >
                        <Select placeholder="请选择等级">
                            {gradeConfigs.map(grade => (
                                <Option key={grade.gradeId} value={grade.gradeId}>
                                    {grade.gradeName}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item
                        name="quantity"
                        label="数量（个）"
                        rules={[{ required: true, message: '请输入数量' }]}
                    >
                        <InputNumber style={{ width: '100%' }} min={0} />
                    </Form.Item>
                    <Form.Item
                        name="weight"
                        label="重量（kg）"
                        rules={[{ required: true, message: '请输入重量' }]}
                    >
                        <InputNumber style={{ width: '100%' }} min={0} step={0.1} />
                    </Form.Item>
                    <Form.Item
                        name="badWeight"
                        label="坏果重量（kg）"
                    >
                        <InputNumber style={{ width: '100%' }} min={0} step={0.1} />
                    </Form.Item>
                    <Form.Item
                        name="remark"
                        label="备注"
                    >
                        <Input.TextArea rows={3} />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="质检复核"
                open={reviewModalVisible}
                onOk={handleSaveReview}
                onCancel={() => setReviewModalVisible(false)}
                okText="提交复核"
                cancelText="取消"
                width={500}
            >
                <Form form={reviewForm} layout="vertical">
                    <Form.Item
                        name="gradeId"
                        label="复核等级"
                        rules={[{ required: true, message: '请选择等级' }]}
                    >
                        <Select placeholder="请选择等级">
                            {gradeConfigs.map(grade => (
                                <Option key={grade.gradeId} value={grade.gradeId}>
                                    {grade.gradeName}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item
                        name="reviewResult"
                        label="复核结论"
                        rules={[{ required: true, message: '请选择复核结论' }]}
                    >
                        <Select placeholder="请选择复核结论">
                            <Option value="通过">通过</Option>
                            <Option value="不通过">不通过</Option>
                            <Option value="部分通过">部分通过</Option>
                        </Select>
                    </Form.Item>
                    <Form.Item
                        name="problemDesc"
                        label="问题描述"
                    >
                        <Input.TextArea rows={4} />
                    </Form.Item>
                </Form>
            </Modal>

            <Modal
                title="任务详情"
                open={detailModalVisible}
                onCancel={() => setDetailModalVisible(false)}
                footer={null}
                width={800}
            >
                {taskDetail && (
                    <div>
                        <Descriptions title="基本信息" bordered column={2}>
                            <Descriptions.Item label="任务ID">{taskDetail.task.taskId}</Descriptions.Item>
                            <Descriptions.Item label="任务名称">{taskDetail.task.taskName}</Descriptions.Item>
                            <Descriptions.Item label="水果品类">{taskDetail.task.fruitType}</Descriptions.Item>
                            <Descriptions.Item label="批次号">{taskDetail.task.batchNo}</Descriptions.Item>
                            <Descriptions.Item label="状态">
                                <Tag color={getStatusColor(taskDetail.task.sortStatus)}>
                                    {taskDetail.task.sortStatus}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="负责人">{taskDetail.task.assignUserName}</Descriptions.Item>
                        </Descriptions>

                        {taskDetail.gradeSummary.length > 0 && (
                            <div style={{ marginTop: 16 }}>
                                <h4>等级汇总</h4>
                                <Table
                                    dataSource={taskDetail.gradeSummary}
                                    rowKey="gradeId"
                                    pagination={false}
                                    size="small"
                                    columns={[
                                        { title: '等级', dataIndex: 'gradeName', key: 'gradeName' },
                                        { title: '总数量', dataIndex: 'totalQuantity', key: 'totalQuantity' },
                                        { title: '总重量', dataIndex: 'totalWeight', key: 'totalWeight', render: (v) => `${v}kg` },
                                        { title: '坏果重量', dataIndex: 'totalBadWeight', key: 'totalBadWeight', render: (v) => `${v}kg` },
                                        { title: '坏果率', dataIndex: 'badRate', key: 'badRate', render: (v) => `${(v * 100).toFixed(1)}%` },
                                    ]}
                                />
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            <Modal
                title="新增任务"
                open={addModalVisible}
                onOk={handleSaveAddTask}
                onCancel={() => setAddModalVisible(false)}
                okText="确认新增"
                cancelText="取消"
                width={500}
            >
                <Form form={addForm} layout="vertical">
                    <Form.Item
                        name="taskId"
                        label="任务ID"
                        rules={[{ required: true, message: '请输入任务ID' }]}
                    >
                        <Input placeholder="请输入任务ID" />
                    </Form.Item>

                    <Form.Item
                        name="taskName"
                        label="任务名称"
                        rules={[{ required: true, message: '请输入任务名称' }]}
                    >
                        <Input placeholder="请输入任务名称" />
                    </Form.Item>

                    <Form.Item
                        name="fruitType"
                        label="水果品类"
                        rules={[{ required: true, message: '请输入水果品类' }]}
                    >
                        <Input placeholder="例如：苹果、香蕉等" />
                    </Form.Item>

                    <Form.Item
                        name="batchNo"
                        label="批次号"
                        rules={[{ required: true, message: '请输入批次号' }]}
                    >
                        <Input placeholder="请输入批次号" />
                    </Form.Item>

                    <Form.Item
                        name="target"
                        label="目标重量（kg）"
                        rules={[{ required: true, message: '请输入目标重量' }]}
                    >
                        <InputNumber
                            style={{ width: '100%' }}
                            min={0}
                            step={0.1}
                            placeholder="请输入目标重量"
                        />
                    </Form.Item>

                    <Form.Item
                        name="estimatedWeight"
                        label="预估重量（kg）"
                    >
                        <InputNumber
                            style={{ width: '100%' }}
                            min={0}
                            step={0.1}
                            placeholder="请输入预估重量"
                        />
                    </Form.Item>

                    <Form.Item
                        name="remark"
                        label="备注"
                    >
                        <Input.TextArea rows={3} placeholder="请输入备注" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default SortingTaskManagement;