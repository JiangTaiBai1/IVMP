import React, { useState, useEffect, useMemo } from "react";
import {
  Table,
  Button,
  Space,
  Input,
  Select,
  message,
  Card,
  Spin,
  Modal,
  Form,
  Tag,
  Row,
  Col,
  Statistic,
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  DeleteOutlined,
  UserAddOutlined,
  CheckCircleOutlined,
  EditOutlined,
  EyeOutlined,
  PieChartOutlined,
  BarChartOutlined,
  UserOutlined,
  RiseOutlined,
  FundOutlined,
  ClockCircleOutlined,
  RadarChartOutlined,
  AppstoreOutlined,
} from "@ant-design/icons";
import ReactECharts from 'echarts-for-react';
import { getSortingTaskList } from "@/services/sorting";
import sortingApi from "@/services/xm/sortingApi";
import { userApi } from "@/services/xm/userApi";

const { Option } = Select;
const { Item } = Form;

const CHART_COLORS = ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452', '#9a60b4'];

const FruitTaskAssignManage = () => {
  const [list, setList] = useState<any[]>([]);
  const [allTasks, setAllTasks] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [userList, setUserList] = useState<any[]>([]);
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [currentTask, setCurrentTask] = useState<any>(null);
  const [assignForm] = Form.useForm();
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [editForm] = Form.useForm();

  const [params, setParams] = useState({
    pageNum: 1,
    pageSize: 10,
    taskId: "",
    sortStatus: "",
    assignUserId: "",
  });

  const fetchTaskList = async (overrideParams?: any) => {
    setLoading(true);
    try {
      // 使用传入的参数或默认使用 state 中的 params
      const targetParams = overrideParams || params;
      const cleanParams = Object.fromEntries(
        Object.entries(targetParams).filter(([, value]) => value !== undefined && value !== null && value !== '')
      ) as Record<string, any>;

      console.log('正在调用分果任务列表，参数:', cleanParams);
      const res: any = await getSortingTaskList(cleanParams);
      console.log('分果任务列表API响应:', res);
      const data = res.list || [];
      console.log('解析后的分果任务数据:', data);
      setList(data);
      setTotal(Number(res.total || data.length));
    } catch (error) {
      message.error("获取分果任务列表失败！");
      console.error("分果任务列表接口报错：", error);
      setList([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllTasks = async () => {
    try {
      // 获取所有分果任务，不限制分页
      console.log('开始获取所有分果任务');
      const res: any = await getSortingTaskList({
        pageNum: 1,
        pageSize: 1000 // 设置一个足够大的数字来获取所有任务
      });
      console.log('获取所有分果任务响应:', res);
      console.log('所有分果任务数据:', res.list || []);
      setAllTasks(res.list || []);
    } catch (error) {
      console.error("获取所有分果任务失败：", error);
      setAllTasks([]);
    }
  };

  const fetchUserList = async () => {
    try {
      // 只获取角色 ID 为 role_1772696381183_11fgy 的员工
      const res: any = await userApi.getUserList({
        pageNum: 1,
        pageSize: 100,
        roleId: 'role_1772696381183_11fgy'
      });
      setUserList(res.list || []);
    } catch (error) {
      message.error("获取员工列表失败！");
      console.error("员工列表接口报错：", error);
      setUserList([]);
    }
  };

  const handleSearch = () => {
    params.pageNum = 1;
    fetchTaskList();
  };

  const handleReset = () => {
    setParams({
      pageNum: 1,
      pageSize: 10,
      taskId: "",
      sortStatus: "",
      assignUserId: "",
    });
    fetchTaskList();
  };

  const handleTableChange = (pagination: any) => {
    const newParams = {
      ...params,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    };
    setParams(newParams);
    // 直接使用新参数调用 fetchTaskList，而不是依赖 state 更新
    fetchTaskList(newParams);
  };

  const handleViewDetail = (task: any) => {
    setSelectedTask(task);
    setDetailModalVisible(true);
  };

  const handleEdit = (task: any) => {
    setEditingTask(task);
    editForm.setFieldsValue({
      taskId: task.taskId,
      fruitType: task.fruitType,
      sortStatus: task.sortStatus,
      assignUserId: task.assignUserId,
    });
    setEditModalVisible(true);
  };

  const handleEditSubmit = async (values: any) => {
    try {
      // 检查任务编号是否重复（仅在新增任务时）
      if (!editingTask) {
        const taskId = values.taskId;
        const isTaskIdExists = allTasks.some(task =>
          task.taskId === taskId
        );

        if (isTaskIdExists) {
          message.error("该任务编号已存在，请换一个");
          return;
        }
      }

      const submitData = { ...editingTask, ...values };

      if (editingTask) {
        await sortingApi.updateTask(submitData);
      } else {
        await sortingApi.addTask(submitData);
      }
      message.success(editingTask ? "修改分果任务成功！" : "新增分果任务成功！");
      setEditModalVisible(false);
      setEditingTask(null);
      fetchTaskList();
      fetchAllTasks(); // 更新所有任务数据，确保图表显示最新状态
    } catch (error) {
      message.error(editingTask ? "修改分果任务失败！" : "新增分果任务失败！");
      console.error(editingTask ? "修改分果任务接口报错：" : "新增分果任务接口报错：", error);
    }
  };

  const handleAssign = (task: any) => {
    setCurrentTask(task);
    assignForm.setFieldsValue({
      assignUserId: task.assignUserId,
    });
    setAssignModalVisible(true);
  };

  const handleAssignSubmit = async (values: any) => {
    try {
      const taskId = currentTask.taskId;

      await sortingApi.assignTask({
        taskId: taskId,
        assignUserId: values.assignUserId,
      });

      await sortingApi.updateTask({
        taskId: taskId,
        sortStatus: '进行中',
      });

      message.success("任务分配成功！已开始进行中");
      setAssignModalVisible(false);
      setCurrentTask(null);
      fetchTaskList();
      fetchAllTasks(); // 更新所有任务数据，确保图表显示最新状态
    } catch (error) {
      message.error("任务分配失败！");
      console.error("分配接口报错：", error);
    }
  };

  const handleDelete = (taskId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '是否确定删除该分果任务？删除后无法恢复',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await sortingApi.deleteTask(taskId);
          message.success("删除分果任务成功！");
          fetchTaskList();
          fetchAllTasks(); // 更新所有任务数据，确保图表显示最新状态
        } catch (error) {
          message.error("删除分果任务失败！");
          console.error("删除分果任务接口报错：", error);
        }
      },
    });
  };

  useEffect(() => {
    fetchTaskList();
    fetchAllTasks();
    fetchUserList();
  }, []);

  const getStatusColor = (status: string) => {
    if (status === '进行中') return 'processing';
    if (status === '已完成') return 'success';
    return 'default';
  };

  const getUserName = (userId: string) => {
    const user = userList.find((u: any) => u.userId === userId || u.id === userId);
    return user?.userName || user?.name || userId || '-';
  };

  const chartData = useMemo(() => {
    const statusCount: Record<string, number> = {};
    const fruitTypeCount: Record<string, number> = {};
    const userCount: Record<string, number> = {};

    // 使用 allTasks 而不是 list，确保图表显示所有任务
    const tasks = allTasks.length > 0 ? allTasks : list;

    tasks.forEach((item) => {
      const status = item.sortStatus || '未知';
      statusCount[status] = (statusCount[status] || 0) + 1;

      const fruitType = item.fruitType || '未知';
      fruitTypeCount[fruitType] = (fruitTypeCount[fruitType] || 0) + 1;

      const userId = item.assignUserId;
      const userName = getUserName(userId);
      userCount[userName] = (userCount[userName] || 0) + 1;
    });

    const todo = tasks.filter((item) =>
      item.sortStatus === '待分配'
    ).length;
    const inProgress = tasks.filter((item) =>
      item.sortStatus === '进行中'
    ).length;
    const done = tasks.filter((item) =>
      item.sortStatus === '已完成'
    ).length;

    const sortedUsers = Object.entries(userCount)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);

    return {
      statusPie: Object.entries(statusCount).map(([name, value]) => ({ name, value })),
      fruitBar: Object.entries(fruitTypeCount).map(([name, value]) => ({ name, value })),
      userBar: sortedUsers,
      funnel: [
        { name: '待分配', value: todo },
        { name: '进行中', value: inProgress },
        { name: '已完成', value: done },
      ].filter(item => item.value > 0),
      statistics: { todo, inProgress, done }
    };
  }, [allTasks, list, userList]);

  const statusPieOption = useMemo(() => ({
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'center'
    },
    series: [
      {
        name: '分果状态',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          formatter: '{b}\n{c}个'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        data: chartData.statusPie.map((item, index) => ({
          ...item,
          itemStyle: { color: CHART_COLORS[index % CHART_COLORS.length] }
        }))
      }
    ]
  }), [chartData.statusPie]);

  const fruitBarOption = useMemo(() => ({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: chartData.fruitBar.map(item => item.name),
      axisLabel: { interval: 0, rotate: 30 }
    },
    yAxis: {
      type: 'value',
      name: '任务数'
    },
    series: [
      {
        name: '任务数量',
        type: 'bar',
        data: chartData.fruitBar.map((item, index) => ({
          value: item.value,
          itemStyle: {
            color: CHART_COLORS[index % CHART_COLORS.length],
            borderRadius: [4, 4, 0, 0]
          }
        })),
        barWidth: '50%'
      }
    ]
  }), [chartData.fruitBar]);

  const userBarOption = useMemo(() => ({
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '任务数'
    },
    yAxis: {
      type: 'category',
      data: chartData.userBar.map(item => item.name).reverse()
    },
    series: [
      {
        name: '任务数量',
        type: 'bar',
        data: chartData.userBar.map((item, index) => ({
          value: item.value,
          itemStyle: {
            color: CHART_COLORS[index % CHART_COLORS.length],
            borderRadius: [0, 4, 4, 0]
          }
        })).reverse(),
        barWidth: '50%'
      }
    ]
  }), [chartData.userBar]);

  const funnelOption = useMemo(() => ({
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c}'
    },
    legend: {
      data: chartData.funnel.map(item => item.name)
    },
    series: [
      {
        name: '任务流程',
        type: 'funnel',
        left: '10%',
        top: 60,
        bottom: 60,
        width: '80%',
        min: 0,
        max: Math.max(...chartData.funnel.map(item => item.value), 1),
        minSize: '0%',
        maxSize: '100%',
        sort: 'descending',
        gap: 2,
        label: {
          show: true,
          position: 'inside'
        },
        labelLine: {
          length: 10,
          lineStyle: {
            width: 1,
            type: 'solid'
          }
        },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1
        },
        emphasis: {
          label: {
            fontSize: 20
          }
        },
        data: chartData.funnel.map((item, index) => ({
          ...item,
          itemStyle: { color: CHART_COLORS[index % CHART_COLORS.length] }
        }))
      }
    ]
  }), [chartData.funnel]);

  const lineAreaOption = useMemo(() => {
    const statuses = ['待分配', '进行中', '已完成'];
    const values = [chartData.statistics.todo, chartData.statistics.inProgress, chartData.statistics.done];

    return {
      tooltip: {
        trigger: 'axis'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: statuses
      },
      yAxis: {
        type: 'value',
        name: '任务数'
      },
      series: [
        {
          name: '任务数量',
          type: 'line',
          smooth: true,
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(84, 112, 198, 0.8)' },
                { offset: 1, color: 'rgba(84, 112, 198, 0.1)' }
              ]
            }
          },
          itemStyle: { color: '#5470c6' },
          data: values
        }
      ]
    };
  }, [chartData.statistics]);

  const radarOption = useMemo(() => {
    // 直接使用 allTasks 计算 topUsers，确保基于所有任务
    const tasks = allTasks.length > 0 ? allTasks : list;
    const userCount: Record<string, number> = {};

    tasks.forEach((item) => {
      const userId = item.assignUserId;
      const userName = getUserName(userId);
      userCount[userName] = (userCount[userName] || 0) + 1;
    });

    const topUsers = Object.entries(userCount)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    const maxValue = Math.max(...topUsers.map(u => u.value), 1);

    const userRadarData = topUsers.map((user, index) => {
      const userTasks = tasks.filter(item => {
        const userId = item.assignUserId;
        return getUserName(userId) === user.name;
      });

      return {
        name: user.name,
        value: [
          userTasks.length,
          userTasks.filter(t => t.sortStatus === '待分配').length,
          userTasks.filter(t => t.sortStatus === '进行中').length,
          userTasks.filter(t => t.sortStatus === '已完成').length,
          Math.min(userTasks.length * 2, maxValue * 2)
        ]
      };
    });

    // 计算所有任务的统计数据
    const allTodo = tasks.filter((item) =>
      item.sortStatus === '待分配'
    ).length;
    const allInProgress = tasks.filter((item) =>
      item.sortStatus === '进行中'
    ).length;
    const allDone = tasks.filter((item) =>
      item.sortStatus === '已完成'
    ).length;

    return {
      tooltip: {
        trigger: 'item'
      },
      legend: {
        data: topUsers.map(u => u.name),
        bottom: 0
      },
      radar: {
        indicator: [
          { name: '总任务', max: Math.max(allTodo + allInProgress + allDone, 1) },
          { name: '待分配', max: Math.max(allTodo, 1) },
          { name: '进行中', max: Math.max(allInProgress, 1) },
          { name: '已完成', max: Math.max(allDone, 1) },
          { name: '效率指数', max: Math.max(allTodo + allInProgress + allDone, 1) }
        ]
      },
      series: [
        {
          name: '负责人任务雷达',
          type: 'radar',
          data: userRadarData.map((data, index) => ({
            ...data,
            itemStyle: { color: CHART_COLORS[index % CHART_COLORS.length] },
            areaStyle: {
              color: {
                type: 'radial',
                x: 0.5,
                y: 0.5,
                r: 0.5,
                colorStops: [
                  { offset: 0, color: CHART_COLORS[index % CHART_COLORS.length] + '80' },
                  { offset: 1, color: CHART_COLORS[index % CHART_COLORS.length] + '20' }
                ]
              }
            }
          }))
        }
      ]
    };
  }, [allTasks, list, userList]);

  const combinedChartOption = useMemo(() => {
    const todo = chartData.statistics.todo;
    const inProgress = chartData.statistics.inProgress;
    const done = chartData.statistics.done;
    const completionRate = total > 0 ? parseFloat((done / total * 100).toFixed(1)) : 0;
    const progressRate = total > 0 ? parseFloat(((inProgress + done) / total * 100).toFixed(1)) : 0;

    return {
      tooltip: {
        trigger: 'item'
      },
      series: [
        {
          type: 'pie',
          id: 'rose',
          name: '水果品类',
          roseType: 'radius',
          center: ['25%', '50%'],
          radius: ['12%', '60%'],
          itemStyle: {
            borderRadius: 8
          },
          label: {
            show: true,
            formatter: '{b}\n{c}个',
            fontSize: 12
          },
          data: chartData.fruitBar.map((item, index) => ({
            ...item,
            itemStyle: { color: CHART_COLORS[index % CHART_COLORS.length] }
          }))
        },
        {
          type: 'gauge',
          id: 'gauge1',
          center: ['58%', '50%'],
          radius: '42%',
          startAngle: 200,
          endAngle: -20,
          min: 0,
          max: 100,
          splitNumber: 5,
          itemStyle: {
            color: '#5470c6'
          },
          progress: {
            show: true,
            width: 16
          },
          pointer: {
            show: false
          },
          axisLine: {
            lineStyle: {
              width: 16
            }
          },
          axisTick: {
            distance: -16,
            length: 6,
            lineStyle: {
              color: '#fff',
              width: 2
            }
          },
          splitLine: {
            distance: -22,
            length: 12,
            lineStyle: {
              color: '#fff',
              width: 3
            }
          },
          axisLabel: {
            distance: -18,
            color: '#999',
            fontSize: 10
          },
          anchor: {
            show: false
          },
          title: {
            show: true,
            offsetCenter: [0, '75%'],
            fontSize: 13,
            color: '#666'
          },
          detail: {
            valueAnimation: true,
            fontSize: 22,
            offsetCenter: [0, '35%'],
            formatter: '{value}%',
            color: '#5470c6'
          },
          data: [
            {
              value: completionRate,
              name: '完成率'
            }
          ]
        },
        {
          type: 'gauge',
          id: 'gauge2',
          center: ['82%', '50%'],
          radius: '42%',
          startAngle: 200,
          endAngle: -20,
          min: 0,
          max: 100,
          splitNumber: 5,
          itemStyle: {
            color: '#91cc75'
          },
          progress: {
            show: true,
            width: 16
          },
          pointer: {
            show: false
          },
          axisLine: {
            lineStyle: {
              width: 16
            }
          },
          axisTick: {
            distance: -16,
            length: 6,
            lineStyle: {
              color: '#fff',
              width: 2
            }
          },
          splitLine: {
            distance: -22,
            length: 12,
            lineStyle: {
              color: '#fff',
              width: 3
            }
          },
          axisLabel: {
            distance: -18,
            color: '#999',
            fontSize: 10
          },
          anchor: {
            show: false
          },
          title: {
            show: true,
            offsetCenter: [0, '75%'],
            fontSize: 13,
            color: '#666'
          },
          detail: {
            valueAnimation: true,
            fontSize: 22,
            offsetCenter: [0, '35%'],
            formatter: '{value}%',
            color: '#91cc75'
          },
          data: [
            {
              value: progressRate,
              name: '进度率'
            }
          ]
        }
      ]
    };
  }, [chartData.statistics, chartData.fruitBar, total]);

  const columns = [
    {
      title: '任务编号',
      dataIndex: 'taskId',
      key: 'taskId',
      render: (_: any, record: any) => record.taskId || '-',
    },
    {
      title: '水果品类',
      dataIndex: 'fruitType',
      key: 'fruitType',
      render: (_: any, record: any) => record.fruitType || '-',
    },
    {
      title: '分果状态',
      dataIndex: 'sortStatus',
      key: 'sortStatus',
      render: (_: any, record: any) => {
        const status = record.sortStatus || '-';
        return <Tag color={getStatusColor(status)}>{status}</Tag>;
      },
    },
    {
      title: '分果负责人',
      dataIndex: 'assignUserId',
      key: 'assignUserId',
      render: (_: any, record: any) => {
        const userId = record.assignUserId;
        return getUserName(userId);
      },
    },
    {
      title: '操作',
      key: 'action',
      fixed: 'right' as const,
      width: 200,
      render: (_: any, record: any) => (
        <Space size="small">
          <Button type="link" size="small" onClick={() => handleViewDetail(record)} icon={<EyeOutlined />}>
            详情
          </Button>
          <Button type="link" size="small" onClick={() => handleAssign(record)} icon={<UserAddOutlined />}>
            分配
          </Button>
          <Button type="link" size="small" onClick={() => handleEdit(record)} icon={<EditOutlined />}>
            修改
          </Button>
          <Button type="link" size="small" danger onClick={() => handleDelete(record.taskId)} icon={<DeleteOutlined />}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
            <Statistic
              title={<span style={{ color: '#666' }}>总任务数</span>}
              value={total}
              prefix={<PieChartOutlined style={{ color: '#5470c6' }} />}
              valueStyle={{ color: '#5470c6', fontWeight: 'bold', fontSize: '28px' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
            <Statistic
              title={<span style={{ color: '#666' }}>待分配</span>}
              value={chartData.statistics.todo}
              prefix={<ClockCircleOutlined style={{ color: '#ee6666' }} />}
              valueStyle={{ color: '#ee6666', fontWeight: 'bold', fontSize: '28px' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
            <Statistic
              title={<span style={{ color: '#666' }}>进行中</span>}
              value={chartData.statistics.inProgress}
              prefix={<RiseOutlined style={{ color: '#fac858' }} />}
              valueStyle={{ color: '#fac858', fontWeight: 'bold', fontSize: '28px' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card hoverable style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
            <Statistic
              title={<span style={{ color: '#666' }}>已完成</span>}
              value={chartData.statistics.done}
              prefix={<CheckCircleOutlined style={{ color: '#91cc75' }} />}
              valueStyle={{ color: '#91cc75', fontWeight: 'bold', fontSize: '28px' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col span={24}>
          <Card
            title={
              <Space>
                <AppstoreOutlined style={{ color: '#3ba272' }} />
                多图组合看板
              </Space>
            }
            style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
          >
            <ReactECharts option={combinedChartOption} style={{ height: '400px' }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 20 }}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <RiseOutlined style={{ color: '#73c0de' }} />
                任务数量趋势（面积图）
              </Space>
            }
            style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
          >
            <ReactECharts option={lineAreaOption} style={{ height: '300px' }} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <RadarChartOutlined style={{ color: '#9a60b4' }} />
                负责人任务雷达图
              </Space>
            }
            style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
          >
            <ReactECharts option={radarOption} style={{ height: '300px' }} />
          </Card>
        </Col>
      </Row>

      <Card title="分果任务分配管理" style={{ marginBottom: 20, borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <Space style={{ marginBottom: 20, flexWrap: "wrap" }}>
          <Input
            placeholder="任务编号"
            value={params.taskId}
            onChange={(e) => setParams({ ...params, taskId: e.target.value })}
            style={{ width: 180 }}
          />
          <Select
            placeholder="分果状态"
            value={params.sortStatus}
            onChange={(v) => setParams({ ...params, sortStatus: v })}
            style={{ width: 180 }}
            options={[
              { label: "待分配", value: "待分配" },
              { label: "进行中", value: "进行中" },
              { label: "已完成", value: "已完成" },
            ]}
          />
          <Select
            placeholder="分果负责人"
            value={params.assignUserId}
            onChange={(v) => setParams({ ...params, assignUserId: v })}
            style={{ width: 180 }}
            showSearch
            filterOption={(input, option) =>
              String(option?.children ?? '').toLowerCase().indexOf(input.toLowerCase()) >= 0
            }
          >
            {userList.map((user: any) => (
              <Option key={user.userId || user.id} value={user.userId || user.id}>
                {user.userName || user.name}
              </Option>
            ))}
          </Select>
          <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
            查询
          </Button>
          <Button onClick={handleReset}>重置</Button>

        </Space>

        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={list}
            rowKey={(record: any) => record.taskId}
            pagination={{
              current: params.pageNum,
              pageSize: params.pageSize,
              total: total,
              showTotal: (total) => `共 ${total} 条记录`,
              showSizeChanger: true,
            }}
            onChange={handleTableChange}
          />
        </Spin>
      </Card>

      <Modal
        title="分果任务详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={800}
      >
        {selectedTask && (
          <div>
            <p><strong>任务编号：</strong>{selectedTask.taskId || '-'}</p>
            <p><strong>水果品类：</strong>{selectedTask.fruitType || '-'}</p>
            <p><strong>分果状态：</strong><Tag color={getStatusColor(selectedTask.sortStatus)}>
              {selectedTask.sortStatus || '-'}
            </Tag></p>
            <p><strong>分果负责人：</strong>{getUserName(selectedTask.assignUserId)}</p>
          </div>
        )}
      </Modal>

      <Modal
        title="分配任务"
        open={assignModalVisible}
        onOk={() => assignForm.validateFields().then(handleAssignSubmit)}
        onCancel={() => setAssignModalVisible(false)}
        okText="确认分配"
        cancelText="取消"
      >
        <Form form={assignForm} layout="vertical">
          <Item
            name="assignUserId"
            label="选择分果负责人"
            rules={[{ required: true, message: "请选择要分配的负责人" }]}
          >
            <Select placeholder="请选择分果负责人" showSearch>
              {userList.map((user: any) => (
                <Option key={user.userId || user.id} value={user.userId || user.id}>
                  {user.userName || user.name}
                </Option>
              ))}
            </Select>
          </Item>
        </Form>
      </Modal>

      <Modal
        title={editingTask ? "修改分果任务" : "新增分果任务"}
        open={editModalVisible}
        onOk={() => editForm.validateFields().then(handleEditSubmit)}
        onCancel={() => {
          setEditModalVisible(false);
          setEditingTask(null);
        }}
        okText={editingTask ? "确认修改" : "确认新增"}
        cancelText="取消"
        width={600}
      >
        <Form form={editForm} layout="vertical">
          <Item
            name="taskId"
            label="任务编号"
            rules={[{ required: true, message: "请输入任务编号" }]}
          >
            <Input placeholder="请输入任务编号" />
          </Item>
          <Item
            name="fruitType"
            label="水果品类"
          >
            <Select placeholder="请选择水果品类">
              <Option value="橘子">橘子</Option>
              <Option value="草莓">草莓</Option>
              <Option value="李子">李子</Option>
              <Option value="枇杷">枇杷</Option>
            </Select>
          </Item>
          <Item
            name="sortStatus"
            label="分果状态"
            initialValue="待分配"
          >
            <Select placeholder="请选择分果状态">
              <Option value="待分配">待分配</Option>
              <Option value="进行中">进行中</Option>
              <Option value="已完成">已完成</Option>
            </Select>
          </Item>
          <Item
            name="assignUserId"
            label="分果负责人"
          >
            <Select placeholder="请选择分果负责人" showSearch>
              {userList.map((user: any) => (
                <Option key={user.userId || user.id} value={user.userId || user.id}>
                  {user.userName || user.name}
                </Option>
              ))}
            </Select>
          </Item>
        </Form>
      </Modal>
    </div>
  );
};

export default FruitTaskAssignManage;
