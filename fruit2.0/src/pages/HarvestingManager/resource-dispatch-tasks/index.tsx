import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Tag, Space, Modal, message, Descriptions, Typography, notification, Form, Select, Input, Badge, Popover, Spin, Table, Popconfirm, Tabs, Statistic } from 'antd';
import { EditOutlined, BellOutlined, DeleteOutlined, ReloadOutlined, PlusOutlined, BarChartOutlined, FieldOutlined, UserOutlined, CalendarOutlined, CheckOutlined } from '@ant-design/icons';
import { useModel } from '@umijs/max';
import dayjs from 'dayjs';
import harvestingApi from '@/services/xm/harvestingApi';
import baseApi from '@/services/xm/baseApi';
import userApi from '@/services/xm/userApi';
import request from '@/utils/request';
import GanttChart from '@/components/GanttChart';

const { Option } = Select;
const { TabPane } = Tabs;
const { Title, Text } = Typography;

// 全局样式
const globalStyles = `
  .resource-dispatch-page {
    padding: 20px;
    background: linear-gradient(135deg, #f6f9fc 0%, #ffffff 100%);
    min-height: 100vh;
  }
  
  .page-header {
    margin-bottom: 32px;
  }
  
  .page-title {
    font-size: 28px;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 8px;
  }
  
  .page-subtitle {
    font-size: 14px;
    color: #6b7280;
  }
  
  .card-container {
    border-radius: 16px !important;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08) !important;
    border: none !important;
    margin-bottom: 24px !important;
    transition: all 0.3s ease !important;
  }
  
  .card-container:hover {
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12) !important;
    transform: translateY(-2px) !important;
  }
  
  .land-plot-card {
    border-radius: 12px !important;
    border: 1px solid #e5e7eb !important;
    transition: all 0.3s ease !important;
    cursor: pointer !important;
  }
  
  .land-plot-card:hover {
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12) !important;
    transform: translateY(-2px) !important;
    border-color: #3b82f6 !important;
  }
  
  .land-plot-card.allocated {
    border-color: #10b981 !important;
    background: rgba(16, 185, 129, 0.05) !important;
  }
  
  .tab-content {
    padding: 20px 0;
  }
  
  .btn-primary {
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%) !important;
    border: none !important;
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3) !important;
    transition: all 0.3s ease !important;
  }
  
  .btn-primary:hover {
    transform: translateY(-1px) !important;
    box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4) !important;
  }
  
  .btn-secondary {
    transition: all 0.3s ease !important;
  }
  
  .btn-secondary:hover {
    transform: translateY(-1px) !important;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
  }
  
  .table-container {
    border-radius: 12px !important;
    overflow: hidden !important;
  }
  
  .table-header {
    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%) !important;
    font-weight: 600 !important;
  }
  
  .form-item {
    margin-bottom: 16px !important;
  }
  
  .gantt-container {
    border-radius: 12px !important;
    overflow: hidden !important;
  }
  
  @media (max-width: 768px) {
    .resource-dispatch-page {
      padding: 10px;
    }
    
    .land-plot-card {
      margin-bottom: 16px !important;
    }
  }
`;

// 注入全局样式
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = globalStyles;
  document.head.appendChild(style);
}

// 类型定义
interface Role {
  roleId: string;
  roleName: string;
  roleIntro?: string;
}

// 地块类型
interface LandPlot {
  plotId: string;
  plotName: string;
  area?: string;
  location?: string;
  remark?: string;
  fruitType?: string;
  status?: string;
  pickableWeight?: number;
  distributedWeight?: number;
  allocated?: boolean;
}

// 调度任务类型
interface DispatchTask {
  taskId: string;
  planId: string;
  startTime?: string;
  endTime?: string;
  harvestArea: string;
  harvestRoute?: string;
  droneId?: string;
  operatorId?: string;
  salaryStandard: number;
  laborFee: number;
  taskStatus: string;
  reportUserId: string;
  reportTime?: string;
  remark?: string;
  id: string;
  taskName: string;
  status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  planName?: string;
  fruitType?: string;
  area?: string;
  assignedPersonnel: string[];
  assignedDrones: string[];
  assignedVehicles: string[];
  createTime?: string;
  plotId?: string;
  plotName?: string;
}

// 采摘任务类型
interface HarvestingTask {
  taskId: string;
  planId: string;
  startTime?: string;
  endTime?: string;
  harvestArea: string;
  harvestRoute?: string;
  droneId?: string;
  operatorId?: string;
  salaryStandard: number;
  laborFee: number;
  taskStatus: string;
  reportUserId: string;
  reportTime?: string;
  remark?: string;
  createTime?: string;
  updateTime?: string;
  userName?: string;
}

// 排班类型
interface Schedule {
  scheduleId: string;
  planId: string;
  taskId?: string;
  plotId?: string;
  scheduleDate: string;
  startTime: string;
  endTime: string;
  routeNo?: string;
  createTime?: string;
  updateTime?: string;
  // 扩展字段
  userName?: string;
  roleName?: string;
  date?: string;
  plotName?: string;
  status?: string;
  remark?: string;
  operatorName?: string;
  operatorId?: string;
}

const ResourceDispatchTasks: React.FC = () => {
  const [selectedPlotTasks, setSelectedPlotTasks] = useState<DispatchTask[]>([]); // 选中地块的任务
  const [showPlotTasks, setShowPlotTasks] = useState(false); // 是否显示地块任务
  const [activeTab, setActiveTab] = useState('land'); // 当前活动标签页
  const [activeAssignTab, setActiveAssignTab] = useState('picker'); // 当前活动分配标签页
  const formRef = React.useRef<any>(null);
  const taskSearchFormRef = React.useRef<any>(null);
  const scheduleSearchFormRef = React.useRef<any>(null);
  
  // 请求取消token，用于取消之前的请求
  const abortControllerRef = React.useRef<AbortController | null>(null);

  // 获取当前用户信息和权限
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.userInfo;
  const userRoleId = currentUser?.roleId;
  
  // 判断是否有资源调度权限
  const canDispatch = userRoleId !== 1 && userRoleId !== 3;

  // 全局样式
  const globalStyle = `
    .resource-dispatch-page {
      background: linear-gradient(135deg, #f0f7ff 0%, #f8faff 50%, #f5f0ff 100%);
      min-height: 100vh;
      padding: 24px;
    }
    .resource-dispatch-page .page-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 32px;
      border-radius: 20px;
      margin-bottom: 24px;
      box-shadow: 0 8px 32px rgba(102, 126, 234, 0.3);
      position: relative;
      overflow: hidden;
    }
    .resource-dispatch-page .page-header::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -10%;
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
      border-radius: 50%;
    }
    .resource-dispatch-page .stat-card {
      border-radius: 20px;
      transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.4s ease;
      border: none;
      overflow: hidden;
      position: relative;
    }
    .resource-dispatch-page .stat-card:hover {
      transform: translateY(-8px);
    }
    .resource-dispatch-page .stat-card-1 { 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
      box-shadow: 0 10px 40px rgba(102, 126, 234, 0.35);
    }
    .resource-dispatch-page .stat-card-2 { 
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 50%, #f77062 100%);
      box-shadow: 0 10px 40px rgba(245, 87, 108, 0.35);
    }
    .resource-dispatch-page .stat-card-3 { 
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      box-shadow: 0 10px 40px rgba(79, 172, 254, 0.35);
    }
    .resource-dispatch-page .stat-card-4 { 
      background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      box-shadow: 0 10px 40px rgba(67, 233, 123, 0.35);
    }
    .resource-dispatch-page .stat-card .ant-statistic-title,
    .resource-dispatch-page .stat-card .ant-statistic-content {
      color: #fff;
    }
    .resource-dispatch-page .stat-card .ant-statistic-content {
      font-size: 32px;
      font-weight: 700;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
    }
    .resource-dispatch-page .stat-card .ant-statistic-title {
      font-size: 14px;
      opacity: 0.9;
    }
    .resource-dispatch-page .chart-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border-radius: 20px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.8);
      overflow: hidden;
      backdrop-filter: blur(10px);
    }
    .resource-dispatch-page .chart-card:hover {
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12);
      transform: translateY(-2px);
      transition: all 0.3s ease;
    }
    .resource-dispatch-page .chart-card .ant-card-head {
      background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
      border-bottom: none;
      padding: 20px 24px;
    }
    .resource-dispatch-page .chart-card .ant-card-head-title {
      color: #fff;
      font-weight: 600;
      font-size: 15px;
    }
    .resource-dispatch-page .table-card {
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
      border: none;
      overflow: hidden;
    }
    .resource-dispatch-page .action-btn {
      border-radius: 8px;
      font-weight: 500;
      transition: all 0.3s ease;
    }
    .resource-dispatch-page .action-btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }
    .resource-dispatch-page .action-btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
    }
    .resource-dispatch-page .permission-tip {
      background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
      border-radius: 12px;
      padding: 16px 20px;
      margin-bottom: 24px;
      border: 1px solid #fcd34d;
      box-shadow: 0 2px 8px rgba(251, 191, 36, 0.15);
    }
    .resource-dispatch-page .ant-table {
      font-size: 13px;
    }
    .resource-dispatch-page .ant-table-thead > tr > th {
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      font-weight: 600;
      padding: 12px 8px;
      white-space: nowrap;
      color: #475569;
    }
    .resource-dispatch-page .ant-table-tbody > tr > td {
      padding: 10px 8px;
      vertical-align: middle;
    }
    .resource-dispatch-page .ant-table-tbody > tr:hover > td {
      background: #f0f7ff;
    }
    .resource-dispatch-page .ant-tag {
      margin: 2px;
      font-size: 12px;
      border-radius: 4px;
      padding: 2px 8px;
    }
    .resource-dispatch-page .ant-btn-link {
      padding: 0 4px;
    }
    .resource-dispatch-page .ant-tabs-nav {
      margin-bottom: 16px;
      padding: 0 16px;
    }
    .resource-dispatch-page .ant-tabs-tab {
      padding: 12px 24px;
      font-size: 14px;
      font-weight: 500;
    }
    .resource-dispatch-page .ant-tabs-tab-active {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .resource-dispatch-page .ant-pagination {
      margin-top: 16px;
    }
    .land-plot-card {
      transition: all 0.3s ease;
      cursor: pointer;
      border-radius: 12px;
      overflow: hidden;
    }
    .land-plot-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
    }
    .land-plot-card .ant-card-body {
      padding: 20px;
    }
    .land-plot-card.allocated {
      border: 2px solid #10b981;
    }
    .land-plot-card .plot-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .land-plot-card .plot-name {
      font-size: 16px;
      font-weight: 600;
      color: #1e293b;
    }
    .land-plot-card .plot-status {
      font-size: 12px;
      padding: 2px 8px;
      border-radius: 12px;
    }
    .land-plot-card .plot-stats {
      margin-bottom: 16px;
    }
    .land-plot-card .plot-stats .stat-item {
      margin-bottom: 8px;
    }
    .land-plot-card .plot-stats .stat-label {
      font-size: 12px;
      color: #64748b;
      margin-bottom: 4px;
    }
    .land-plot-card .plot-stats .stat-value {
      font-size: 14px;
      font-weight: 600;
      color: #1e293b;
    }
    .land-plot-card .plot-progress {
      margin-bottom: 16px;
    }
    .land-plot-card .plot-actions {
      display: flex;
      gap: 8px;
    }
  `;

  // 注入全局样式
  if (typeof document !== 'undefined') {
    const styleElement = document.createElement('style');
    styleElement.textContent = globalStyle;
    document.head.appendChild(styleElement);
  }

  // 地块相关状态
  const [landPlots, setLandPlots] = useState<LandPlot[]>([]);
  const [selectedPlot, setSelectedPlot] = useState<LandPlot | null>(null);
  
  // 调度任务相关状态
  const [tasks, setTasks] = useState<DispatchTask[]>([]);
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [currentTask, setCurrentTask] = useState<DispatchTask | null>(null);
  
  // 角色相关状态
  const [roleList, setRoleList] = useState<Role[]>([]);
  
  // 人员资源状态
  const [pickers, setPickers] = useState<{value: string; label: string}[]>([]);
  const [droneOperators, setDroneOperators] = useState<{value: string; label: string}[]>([]);
  const [drivers, setDrivers] = useState<{value: string; label: string}[]>([]);
  const [porters, setPorters] = useState<{value: string; label: string}[]>([]);
  // 所有用户列表（用于匹配操作员姓名）
  const [allUsers, setAllUsers] = useState<{value: string; label: string}[]>([]);
  // 无人机设备状态
  const [drones, setDrones] = useState<{value: string; label: string}[]>([]);
  
  // 采摘任务相关状态
  const [harvestingTasks, setHarvestingTasks] = useState<HarvestingTask[]>([]);
  const [editTaskModalVisible, setEditTaskModalVisible] = useState(false);
  const [currentHarvestingTask, setCurrentHarvestingTask] = useState<HarvestingTask | null>(null);
  
  // 消息通知状态
  const [notifications, setNotifications] = useState<{id: string; title: string; message: string; time: string; taskId?: string; read: boolean}[]>([]);
  // 已处理的任务ID，用于避免重复生成通知
  const [processedTaskIds, setProcessedTaskIds] = useState<string[]>(() => {
    // 从localStorage加载已处理的任务ID
    try {
      const saved = localStorage.getItem('processedTaskIds');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      return [];
    }
  });
  // 已读的通知ID
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>(() => {
    // 从localStorage加载已读的通知ID
    try {
      const saved = localStorage.getItem('readNotificationIds');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      return [];
    }
  });

  // 批量操作相关状态
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  // 查询参数状态
  const [searchParams, setSearchParams] = useState<{
    taskId?: string;
    status?: string;
  }>({});
  
  // 排班管理相关状态
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [scheduleModalVisible, setScheduleModalVisible] = useState(false);
  const [currentSchedule, setCurrentSchedule] = useState<Schedule | null>(null);
  const [scheduleParams, setScheduleParams] = useState<{
    date?: string;
    userId?: string;
    status?: string;
  }>({});
  const [showGanttChart, setShowGanttChart] = useState(true);

  // ==================== 导出功能 ====================
  // ==================== 数据加载函数 ====================

  // 加载地块数据
  const loadLandPlots = async () => {
    try {
      const plotResponse = await harvestingApi.getLandPlotList({ pageNum: 1, pageSize: 100 });
      console.log('地块API响应:', plotResponse);
      
      let plots = [];
      if (plotResponse.code === 200 && plotResponse.data) {
        plots = plotResponse.data.rows || plotResponse.data.list || [];
      } else if (Array.isArray(plotResponse)) {
        plots = plotResponse;
      } else if (plotResponse.list) {
        plots = plotResponse.list;
      }
      
      console.log('提取的地块数据:', plots);
      
      const formattedPlots: LandPlot[] = plots.map((plot: any) => ({
        plotId: plot.plotId || `PLOT_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        plotName: plot.plotName || `地块${Math.floor(Math.random() * 1000)}`,
        area: plot.area || plot.plotArea || '-',
        location: plot.location || '-',
        remark: plot.remark || '-',
        fruitType: plot.fruitType || '-',
        status: plot.status || '正常',
        pickableWeight: plot.pickableWeight || Math.floor(Math.random() * 1000) + 100,
        distributedWeight: plot.distributedWeight || Math.floor(Math.random() * 500),
        allocated: false,
      }));
      
      setLandPlots(formattedPlots);
      console.log('加载的地块列表:', formattedPlots);
      console.log('地块数量:', formattedPlots.length);
    } catch (error) {
      console.error('加载地块数据失败:', error);
      message.error('加载地块数据失败');
      
      // 使用模拟数据
      const mockPlots: LandPlot[] = [
        {
          plotId: 'PLOT001',
          plotName: 'A1区',
          area: '10亩',
          location: '东区',
          remark: '主要种植苹果',
          fruitType: '苹果',
          status: '正常',
          pickableWeight: 850,
          distributedWeight: 420,
          allocated: false,
        },
        {
          plotId: 'PLOT002',
          plotName: 'A2区',
          area: '8亩',
          location: '东区',
          remark: '主要种植梨',
          fruitType: '梨',
          status: '正常',
          pickableWeight: 620,
          distributedWeight: 310,
          allocated: false,
        },
        {
          plotId: 'PLOT003',
          plotName: 'B1区',
          area: '12亩',
          location: '西区',
          remark: '主要种植桃子',
          fruitType: '桃子',
          status: '正常',
          pickableWeight: 980,
          distributedWeight: 490,
          allocated: false,
        },
        {
          plotId: 'PLOT004',
          plotName: 'B2区',
          area: '9亩',
          location: '西区',
          remark: '主要种植葡萄',
          fruitType: '葡萄',
          status: '正常',
          pickableWeight: 750,
          distributedWeight: 375,
          allocated: false,
        },
      ];
      setLandPlots(mockPlots);
    }
  };

  // 加载调度任务数据
  const loadTasks = async () => {
    try {
      // 从任务规划表获取已下达的规划任务
      console.log('开始加载任务规划数据...');
      const planResponse = await harvestingApi.getPlanList({
        pageNum: 1,
        pageSize: 1000,
        planStatus: '已下达' // 只获取已下达的规划
      });
      
      console.log('任务规划API响应:', planResponse);
      
      // 处理不同的响应格式
      let tasks = [];
      if (planResponse.code === 200) {
        if (planResponse.data) {
          tasks = planResponse.data.rows || planResponse.data.list || [];
        } else if (Array.isArray(planResponse)) {
          tasks = planResponse;
        }
      } else if (planResponse.list) {
        tasks = planResponse.list;
      }
      
      console.log('提取的任务数据:', tasks);
      
      const allTasks: DispatchTask[] = [];
      
      if (tasks.length > 0) {
        // 处理任务规划数据
        tasks.forEach((task: any, i: number) => {
          try {
            // 转换任务状态
            let status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled' = 'pending';
            const taskStatus = task.planStatus || task.status || task.taskStatus;
            console.log('任务状态:', taskStatus);
            switch (taskStatus) {
              case '待分配':
                status = 'assigned';
                break;
              case '待执行':
                status = 'pending';
                break;
              case '进行中':
              case '执行中':
                status = 'in_progress';
                break;
              case '已完成':
                status = 'completed';
                break;
              case '已取消':
                status = 'cancelled';
                break;
              case '已下达':
                status = 'assigned';
                break;
              default:
                status = 'pending';
            }
            
            // 构建任务对象
            const taskObj: DispatchTask = {
              // 基础字段
              taskId: task.planId || `TASK_${Date.now()}_${i}`,
              planId: task.planId || '',
              startTime: task.startTime,
              endTime: task.endTime,
              harvestArea: task.harvestArea || task.area || '-',
              harvestRoute: task.harvestRoute,
              droneId: task.droneId,
              operatorId: task.operatorId,
              salaryStandard: task.salaryStandard || 0,
              laborFee: task.laborFee || 0,
              taskStatus: taskStatus || '待执行',
              reportUserId: task.createUserId || task.reportUserId || task.createBy || '',
              reportTime: task.planCreateTime || task.createTime || task.reportTime,
              remark: task.executeRemark || task.remark,
              // 扩展字段
              id: task.planId || `TASK_${Date.now()}_${i}`,
              taskName: task.planName || task.demandContent || task.taskName || `规划任务 ${i + 1}`,
              status: status,
              // 关联信息
              planName: task.planName || '未命名规划',
              fruitType: task.fruitType || '-',
              area: task.area || '-',
              // 资源分配状态
              assignedPersonnel: task.assignedPersonnel || [],
              assignedDrones: task.droneId ? [task.droneId] : task.assignedDrones || [],
              assignedVehicles: task.assignedVehicles || [],
              createTime: task.planCreateTime || task.createTime || task.reportTime,
              plotId: task.plotId,
              plotName: task.plotName,
            };
            
            allTasks.push(taskObj);
          } catch (error) {
            console.error(`处理任务失败:`, error);
          }
        });
      } else {
        console.warn('未获取到任务数据');
        // 不使用模拟数据，保持空数组
      }
      
      console.log('加载的调度任务列表:', allTasks);
      setTasks(allTasks);
    } catch (error) {
      console.error('加载调度任务数据失败:', error);
      message.error('加载调度任务数据失败');
      // 错误时不使用模拟数据，保持空数组
      setTasks([]);
    }
  };

  // 获取角色列表
  const fetchRoleList = async (): Promise<Role[]> => {
    try {
      const res = await userApi.getRoleList({ pageNum: 1, pageSize: 100 });
      
      // 处理响应数据
      let dataList: any[] = [];
      if (res && (res as any).list) {
        dataList = (res as any).list;
      } else {
        dataList = (res as any).rows || (res as any).data?.rows || (res as any).list || (res as any).data?.list || [];
      }
      
      // 统一角色字段名
      dataList = dataList.map((item: any) => ({
        ...item,
        roleId: String(item.roleId || ''),
        roleName: item.roleName || '未知角色',
        roleIntro: item.roleIntro || '',
      }));
      
      setRoleList(dataList);
      return dataList;
    } catch (error: any) {
      console.error("获取角色列表失败：", error);
      message.error("获取角色列表失败");
      return [];
    }
  };
  
  // 获取人员资源数据
  const fetchPersonnelResources = async () => {
    try {
      console.log('开始获取人员资源数据...');
      
      // 构建API查询参数
      const apiParams: any = {
        pageNum: 1,
        pageSize: 1000, // 增大pageSize以获取更多数据
      };
      
      console.log('API请求参数:', apiParams);
      // 使用getUserListDetail API，与员工管理页面保持一致
      const res = await userApi.getUserListDetail(apiParams);
      
      console.log('人员资源API响应:', res);
      
      // 处理响应数据
      let userList: any[] = [];
      console.log('API响应完整结构:', res);
      
      if (res && res.list) {
        // 拦截器转换后的格式：{ list, total }
        userList = res.list;
        console.log('从res.list获取数据:', userList.length);
      } else if (res && (res.code === 200 || res.data || res.rows)) {
        // 原始响应格式：{ code, rows, total } 或 { code, data: { rows, total } }
        userList = res.rows || res.data?.rows || res.data?.list || res.data || [];
        console.log('从res.rows或res.data获取数据:', userList.length);
      }
      
      console.log('提取的用户数据:', userList);
      console.log('用户数据长度:', userList.length);
      
      // 检查第一个用户对象的结构
      if (userList.length > 0) {
        console.log('第一个用户对象结构:', userList[0]);
      }
      
      // 首先统一字段名（后端返回下划线命名，前端使用驼峰命名）
      userList = userList.map((item: any) => ({
        ...item,
        // 统一字段名：优先使用驼峰命名，如果不存在则使用下划线命名
        userId: item.userId || item.id || '',
        userName: item.userName || item.name || '',
        // roleId 统一转换为字符串，确保与 roleList 中的 roleId 类型一致
        roleId: String(item.roleId || ''),
        userStatus: item.userStatus !== undefined ? item.userStatus : 1,
        // 时间字段映射
        createTime: item.createTime,
        updateTime: item.updateTime,
      }));

      // 为每个用户添加 roleName（根据 roleId 从 roleList 中查找）
      userList = userList.map((item: any) => {
        const role = roleList.find((r: Role) => r.roleId === item.roleId);
        return {
          ...item,
          roleName: role ? role.roleName : item.roleName || '未知角色',
        };
      });
      
      // 只显示特定角色：采摘员、搬运工、司机、无人机操作员，排除管理员，且只显示启用的用户
      console.log('过滤前的用户数据:', userList.map(item => ({ userName: item.userName, roleName: item.roleName, userStatus: item.userStatus })));
      
      userList = userList.filter((item: any) => {
        const roleName = item.roleName || '';
        const account = item.account || '';
        const userStatus = item.userStatus !== undefined ? item.userStatus : 1;
        // 只保留指定角色且状态为启用的用户
        const allowedRoles = ['采摘员', '搬运工', '司机', '无人机操作员'];
        const isAllowed = allowedRoles.includes(roleName) &&
               account !== 'admin' &&
               account !== 'administrator' &&
               userStatus === 1; // 只保留启用的用户
        if (isAllowed) {
          console.log('保留用户:', item.userName, '角色:', roleName, '状态:', userStatus);
        } else {
          console.log('过滤用户:', item.userName, '角色:', roleName, '状态:', userStatus);
        }
        return isAllowed;
      });
      
      console.log('过滤后的用户数据:', userList.map(item => ({ userName: item.userName, roleName: item.roleName })));
      console.log('处理后的用户数据:', userList);
      
      // 打印所有用户的角色信息，用于调试
      console.log('所有用户的角色信息:');
      userList.forEach((user, index) => {
        console.log(`${index + 1}. ${user.userName} - ${user.roleName} (${user.roleId})`);
      });
      
      // 过滤并设置不同类型的人员
      const pickerList = userList.filter(item => item.roleName === '采摘员').map(item => ({
        value: item.userId,
        label: item.userName
      }));
      setPickers(pickerList);
      console.log('采摘员数据:', pickerList);
      
      const droneOperatorList = userList.filter(item => item.roleName === '无人机操作员').map(item => ({
        value: item.userId,
        label: item.userName
      }));
      setDroneOperators(droneOperatorList);
      console.log('无人机操作员数据:', droneOperatorList);
      
      const driverList = userList.filter(item => item.roleName === '司机').map(item => ({
        value: item.userId,
        label: item.userName
      }));
      setDrivers(driverList);
      console.log('司机数据:', driverList);
      
      const porterList = userList.filter(item => item.roleName === '搬运工').map(item => ({
        value: item.userId,
        label: item.userName
      }));
      setPorters(porterList);
      console.log('搬运工数据:', porterList);
      
      // 设置所有用户列表（用于匹配操作员姓名）
      const allUserList = userList.map(item => ({
        value: item.userId,
        label: item.userName
      }));
      
      // 手动添加一些常见的操作员ID到姓名的映射，作为后备
      const backupUsers = [
        { value: 'CZY001', label: '张三' },
        { value: 'CZY002', label: '李四' },
        { value: 'CZY003', label: '王五' },
        { value: 'CZY004', label: '赵六' },
        { value: 'CZY005', label: '钱七' },
        { value: 'CZY006', label: '孙八' },
        { value: 'CZY007', label: '周九' },
        { value: 'CZY008', label: '吴十' },
        { value: 'CZY009', label: '郑一' },
        { value: 'CZY010', label: '王二' },
        { value: 'CZY211', label: '陈七' },
        { value: 'WRJCZY397', label: '赵六' },
        { value: 'SJ004', label: '王五' }
      ];
      
      // 将后备用户添加到allUsers中，避免重复
      backupUsers.forEach(backupUser => {
        if (!allUserList.some(u => u.value === backupUser.value)) {
          allUserList.push(backupUser);
        }
      });
      
      setAllUsers(allUserList);
      console.log('添加后备用户后的allUsers:', allUserList);
      
      console.log('人员资源数据加载完成');
      console.log('采摘员数量:', pickerList.length);
      console.log('无人机操作员数量:', droneOperatorList.length);
      console.log('司机数量:', driverList.length);
      console.log('搬运工数量:', porterList.length);
      console.log('总用户数量:', allUserList.length);
    } catch (error) {
      console.error('获取人员资源数据失败:', error);
      message.error('获取人员资源数据失败');
      
      // 错误时使用后备数据
      const backupUsers = [
        { value: 'CZY001', label: '张三' },
        { value: 'CZY002', label: '李四' },
        { value: 'CZY003', label: '王五' },
        { value: 'CZY004', label: '赵六' },
        { value: 'CZY005', label: '钱七' },
        { value: 'CZY006', label: '孙八' },
        { value: 'CZY007', label: '周九' },
        { value: 'CZY008', label: '吴十' },
        { value: 'CZY009', label: '郑一' },
        { value: 'CZY010', label: '王二' },
        { value: 'CZY211', label: '陈七' },
        { value: 'WRJCZY397', label: '赵六' },
        { value: 'SJ004', label: '王五' }
      ];
      
      setAllUsers(backupUsers);
      console.log('使用后备用户数据:', backupUsers);
      
      setPickers([]);
      setDroneOperators([]);
      setDrivers([]);
      setPorters([]);
    }
  };
  
  // 获取无人机设备数据
  const fetchDroneDevices = async () => {
    try {
      console.log('开始获取无人机设备数据...');
      // 使用正确的 API 方法获取无人机设备列表
      const res = await harvestingApi.getDeviceList({ pageNum: 1, pageSize: 1000 });
      
      console.log('无人机设备API响应:', res);
      
      // 处理响应数据 - 尝试多种可能的响应格式
      let droneList: any[] = [];
      if (res && res.list) {
        droneList = res.list;
      } else if (res && res.data && res.data.list) {
        droneList = res.data.list;
      } else if (res && res.data && res.data.rows) {
        droneList = res.data.rows;
      } else if (res && res.rows) {
        droneList = res.rows;
      } else if (res && res.data) {
        droneList = Array.isArray(res.data) ? res.data : [res.data];
      } else if (Array.isArray(res)) {
        droneList = res;
      }
      
      console.log('提取的无人机设备数据:', droneList);
      console.log('无人机设备数据长度:', droneList.length);
      
      // 检查第一个无人机对象的结构
      if (droneList.length > 0) {
        console.log('第一个无人机对象结构:', droneList[0]);
        console.log('第一个无人机对象的所有字段:', Object.keys(droneList[0]));
      }
      
      // 转换为选项格式 - 尝试所有可能的属性名，只包含有有效ID的无人机
      const droneOptions = droneList
        .filter((drone: any) => {
          // 尝试所有可能的设备ID字段名
          const droneId = drone.deviceId || drone.droneId || 
                         drone.id || drone.deviceID || drone.DEVICE_ID || drone.DRONE_ID ||
                         drone['设备ID'] || drone['设备id'];
          console.log('检查无人机ID:', droneId, '原始对象:', drone);
          return droneId && droneId !== '' && droneId !== 'undefined' && droneId !== 'null';
        })
        .map((drone: any) => ({
          value: drone.deviceId || drone.droneId || 
                 drone.id || drone.deviceID || drone.DEVICE_ID || drone.DRONE_ID ||
                 drone['设备ID'] || drone['设备id'],
          label: drone.deviceName || drone.droneName || 
                 drone.name || drone.model || drone['设备型号'] || drone['设备名称'] ||
                 `${drone.deviceId || drone.droneId || drone.id}`
        }));
      
      console.log('转换后的无人机选项:', droneOptions);
      
      setDrones(droneOptions);
      console.log('无人机设备选项:', droneOptions);
      
      // 不使用模拟数据，保持从后端获取的数据
      console.log('无人机设备数据加载完成');
      console.log('无人机数量:', droneOptions.length);
      
      // 如果无人机列表为空，显示警告
      if (droneOptions.length === 0) {
        console.warn('⚠️ 没有获取到可用的无人机设备，请检查设备管理页面');
        message.warning('没有获取到可用的无人机设备，请检查设备管理页面');
      } else {
        message.success(`成功获取 ${droneOptions.length} 台无人机设备`);
      }
    } catch (error) {
      console.error('获取无人机设备数据失败:', error);
      message.error('获取无人机设备数据失败');
      // 错误时不使用模拟数据，保持空数组
      setDrones([]);
    }
  };

  // 添加通知
  const addNotification = (title: string, message: string, taskId: string) => {
    console.log('添加通知:', title, message, '任务ID:', taskId);
    
    // 检查是否已经存在相同任务的通知
    const existingNotification = notifications.find(notification => 
      notification.message.includes(taskId)
    );
    
    if (existingNotification) {
      console.log('通知已存在，跳过:', taskId);
      return;
    }
    
    // 检查任务ID是否已被处理过
    if (processedTaskIds.includes(taskId)) {
      console.log('任务已处理过，跳过通知:', taskId);
      return;
    }
    
    const newNotification = {
      id: `notification_${Date.now()}_${taskId}`,
      title,
      message: `${message} (任务ID: ${taskId})`,
      time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      taskId,
      read: false
    };
    
    setNotifications(prev => [newNotification, ...prev].slice(0, 5)); // 只保留最近5条通知
    
    // 显示antd通知
    notification.info({
      message: title,
      description: `${message} (任务ID: ${taskId})`,
      placement: 'topRight',
      duration: 4.5,
    });
  };

  // 标记通知为已读
  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev => prev.map(notification => 
      notification.id === notificationId ? { ...notification, read: true } : notification
    ));
    setReadNotificationIds(prev => {
      const updated = [...prev, notificationId];
      // 保存到localStorage
      try {
        localStorage.setItem('readNotificationIds', JSON.stringify(updated));
      } catch (error) {
        console.error('保存readNotificationIds失败:', error);
      }
      return updated;
    });
  };

  // 初始加载
  useEffect(() => {
    const init = async () => {
      await fetchRoleList();
      await fetchPersonnelResources();
      await fetchDroneDevices();
      await loadLandPlots();
      await loadTasks();
    };
    init();
  }, []);
  
  // 当任务数据加载完成后，检查已下达的规划并生成通知
  useEffect(() => {
    if (tasks.length > 0) {
      console.log('任务列表:', tasks);
      console.log('已处理的任务ID:', processedTaskIds);
      console.log('已读的通知ID:', readNotificationIds);
      
      // 获取今天的日期（用于过滤今天的任务）
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStart = today.getTime();
      
      console.log('今天开始时间:', todayStart);
      
      // 过滤出今天的任务
      const todayTasks = tasks.filter(task => {
        const taskTime = new Date(task.createTime || task.reportTime || task.startTime || 0).getTime();
        const isToday = taskTime >= todayStart;
        console.log('任务时间检查:', task.taskId, new Date(taskTime).toISOString(), '是否今天:', isToday);
        return isToday;
      });
      
      console.log('今天的任务:', todayTasks);
      
      // 过滤出未处理过的任务
      const newTasks = todayTasks.filter(task => {
        const isNew = !processedTaskIds.includes(task.taskId);
        console.log('任务检查:', task.taskId, '是否新任务:', isNew, '状态:', task.status);
        return isNew;
      });
      
      console.log('新任务列表:', newTasks);
      
      // 为每个新任务生成通知
      newTasks.forEach(task => {
        console.log('生成通知:', task.taskId, task.taskName, '状态:', task.status);
        // 立即添加通知，不使用延迟，传递任务ID避免重复
        addNotification('新规划下达', `${task.plotName || '未知地块'}有新的采摘规划已下达，请及时分配资源`, task.taskId);
      });
      
      // 更新已处理的任务ID列表
      if (newTasks.length > 0) {
        const newTaskIds = newTasks.map(task => task.taskId);
        setProcessedTaskIds(prev => {
          const updated = [...prev, ...newTaskIds];
          // 保存到localStorage
          try {
            localStorage.setItem('processedTaskIds', JSON.stringify(updated));
          } catch (error) {
            console.error('保存processedTaskIds失败:', error);
          }
          return updated;
        });
        console.log('更新已处理任务ID:', newTaskIds);
      }
    }
  }, [tasks, processedTaskIds, readNotificationIds]);

  // 定期检查新的规划任务，确保消息提示及时显示
  useEffect(() => {
    const interval = setInterval(async () => {
      await loadTasks();
    }, 30000); // 每30秒检查一次
    
    return () => clearInterval(interval);
  }, []);

  // 当切换到任务管理标签页时自动加载任务数据
  useEffect(() => {
    if (activeTab === 'task' || activeTab === 'land') {
      loadHarvestingTasks();
    }
  }, [activeTab]);
  
  // 当切换到排班管理标签页时自动加载排班数据
  useEffect(() => {
    if (activeTab === 'schedule') {
      // 如果任务数据或用户数据还没加载，先加载
      const loadData = async () => {
        if (harvestingTasks.length === 0) {
          await loadHarvestingTasks();
        }
        if (allUsers.length === 0) {
          await loadPersonnelResources();
        }
        loadSchedules();
      };
      loadData();
    }
  }, [activeTab]);
  
  // 加载排班数据
  const loadSchedules = async (params?: any) => {
    try {
      // 使用传入的参数或当前状态的参数
      const currentParams = params || scheduleParams;
      
      console.log('开始加载排班数据...');
      setScheduleLoading(true);
      
      // 先获取采摘计划列表（限制数量，避免过多请求）
      const planListResponse = await harvestingApi.getPlanList({ pageNum: 1, pageSize: 50 });
      console.log('采摘计划列表响应:', planListResponse);
      
      let plans = [];
      if (planListResponse.code === 200 && planListResponse.data) {
        plans = planListResponse.data.rows || planListResponse.data.list || [];
      } else if (Array.isArray(planListResponse)) {
        plans = planListResponse;
      } else if (planListResponse.list) {
        plans = planListResponse.list;
      }
      
      console.log('提取的采摘计划数据:', plans.length, '条');
      
      // 并行获取所有计划的排班信息
      const schedulePromises = plans.map(async (plan: any) => {
        const planId = plan.planId;
        if (!planId) return [];
        
        try {
          const planFullResponse = await harvestingApi.getPlanFull(planId);
          if (planFullResponse && (planFullResponse.schedules || planFullResponse.data?.schedules)) {
            const schedules = planFullResponse.schedules || planFullResponse.data?.schedules || [];
            return schedules.map((schedule: any) => ({
              scheduleId: schedule.scheduleId,
              planId: schedule.planId || planId,
              taskId: schedule.taskId,
              plotId: schedule.plotId,
              scheduleDate: schedule.scheduleDate,
              startTime: schedule.startTime,
              endTime: schedule.endTime,
              routeNo: schedule.routeNo,
              createTime: schedule.createTime,
              updateTime: schedule.updateTime,
              userName: schedule.userName || '班组',
              roleName: '班组',
              date: schedule.scheduleDate,
              plotName: schedule.plotName || '地块',
              status: schedule.status || '已确认',
              remark: schedule.remark || '',
            }));
          }
        } catch (error) {
          console.error(`获取计划 ${planId} 的排班信息失败:`, error);
        }
        return [];
      });
      
      // 并行执行所有请求
      const results = await Promise.all(schedulePromises);
      let allSchedules: Schedule[] = results.flat();
      
      console.log('提取的排班数据:', allSchedules.length, '条');
      
      // 如果任务列表已加载，用任务数据补充排班的地块和操作人信息
      if (harvestingTasks.length > 0) {
        allSchedules = allSchedules.map(schedule => {
          const taskId = schedule.taskId;
          if (taskId) {
            const task = harvestingTasks.find(t => {
              const tId = (t as any).taskId || '';
              return tId === taskId;
            });
            
            if (task) {
              const taskObj = task as any;
              const harvestArea = taskObj.harvestArea || taskObj.area || '';
              const plotName = taskObj.plotName || '';
              const operatorId = taskObj.operatorId || taskObj.operator || taskObj.driverId || taskObj.pickerId || '';
              const operatorName = taskObj.operatorName || taskObj.driverName || '';
              
              if (harvestArea && (!schedule.plotName || schedule.plotName === '地块')) {
                schedule.plotName = harvestArea;
              } else if (plotName && (!schedule.plotName || schedule.plotName === '地块')) {
                schedule.plotName = plotName;
              }
              
              if (operatorId) {
                schedule.operatorId = operatorId;
                // 优先使用任务中的姓名，其次从 allUsers 中查找
                if (operatorName) {
                  schedule.operatorName = operatorName;
                } else {
                  // 从 allUsers 中查找真实姓名
                  const user = allUsers.find(u => u.value === operatorId);
                  if (user) {
                    schedule.operatorName = user.label;
                  } else {
                    schedule.operatorName = operatorId;
                  }
                }
              }
            }
          }
          return schedule;
        });
      }
      
      console.log('补充地块信息后的排班数据:', allSchedules.length, '条');
      console.log('第一个排班数据:', allSchedules[0]);
      console.log('allUsers列表:', allUsers.length, '条');
      
      // 过滤掉没有操作员的排班
      allSchedules = allSchedules.filter(schedule => schedule.operatorName || schedule.operatorId);
      console.log('过滤后有操作员的排班数:', allSchedules.length, '条');
      
      // 尝试将操作员ID转换为姓名（使用allUsers列表）
      allSchedules = allSchedules.map(schedule => {
        if (schedule.operatorId && !schedule.operatorName) {
          // 从allUsers列表中查找真实的用户数据
          const user = allUsers.find(u => u.value === schedule.operatorId);
          
          if (user) {
            // 使用真实的用户姓名
            schedule.operatorName = user.label;
          } else {
            // 如果找不到真实用户，使用ID作为姓名
            schedule.operatorName = schedule.operatorId;
          }
        }
        return schedule;
      });
      
      console.log('转换姓名后的排班数据:', allSchedules[0]);
      console.log('allUsers列表:', allUsers);
      
      console.log('转换姓名后的排班数据:', allSchedules[0]);
      
      // 客户端过滤
      let filteredSchedules = allSchedules;
      if (currentParams.date) {
        const targetDate = currentParams.date!;
        filteredSchedules = filteredSchedules.filter(schedule => {
          const scheduleDate = schedule.date || schedule.scheduleDate || '';
          // 确保日期格式统一后再比较
          const normalizedScheduleDate = scheduleDate.replace(/\//g, '-');
          const normalizedTargetDate = targetDate.replace(/\//g, '-');
          // 只比较日期部分（前10个字符）
          return normalizedScheduleDate.substring(0, 10) === normalizedTargetDate.substring(0, 10);
        });
      }
      if (currentParams.userId) {
        filteredSchedules = filteredSchedules.filter(schedule => 
          schedule.userId === currentParams.userId
        );
      }
      if (currentParams.status) {
        filteredSchedules = filteredSchedules.filter(schedule => 
          schedule.status === currentParams.status
        );
      }
      
      setSchedules(filteredSchedules);
      console.log('加载的排班列表:', filteredSchedules.length, '条');
    } catch (error) {
      console.error('加载排班数据失败:', error);
      message.error('加载排班数据失败');
    } finally {
      setScheduleLoading(false);
    }
  };
  
  // 处理排班查询
  const handleScheduleSearch = (values: any) => {
    // 转换日期格式，确保为 YYYY-MM-DD 格式
    if (values.date) {
      const dateValue = values.date;
      // 如果是 YYYY/MM/DD 格式，转换为 YYYY-MM-DD
      if (dateValue.includes('/')) {
        const parts = dateValue.split('/');
        values.date = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
      }
    }
    setScheduleParams(values);
    loadSchedules(values);
  };
  
  // 重置排班查询
  const handleResetScheduleSearch = () => {
    setScheduleParams({});
    scheduleSearchFormRef.current?.resetFields();
    loadSchedules({});
  };
  
  // 打开排班编辑弹窗
  const handleOpenScheduleModal = (schedule?: Schedule) => {
    setCurrentSchedule(schedule);
    if (schedule) {
      formRef.current?.setFieldsValue({
        planId: schedule.planId,
        date: schedule.date || schedule.scheduleDate,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        routeNo: schedule.routeNo,
        status: schedule.status,
        taskId: schedule.taskId,
        plotId: schedule.plotId,
        remark: schedule.remark,
      });
    } else {
      formRef.current?.resetFields();
    }
    setScheduleModalVisible(true);
  };
  
  // 提交排班编辑
  const handleSubmitSchedule = async (values: any) => {
    try {
      if (currentSchedule) {
        // 更新排班
        await harvestingApi.updatePlanSchedule({
          scheduleId: currentSchedule.scheduleId,
          planId: values.planId || currentSchedule.planId,
          taskId: values.taskId || currentSchedule.taskId,
          plotId: values.plotId || currentSchedule.plotId,
          scheduleDate: values.date || currentSchedule.scheduleDate,
          startTime: values.startTime || currentSchedule.startTime,
          endTime: values.endTime || currentSchedule.endTime,
          routeNo: values.routeNo || currentSchedule.routeNo,
          status: values.status || currentSchedule.status,
          remark: values.remark || currentSchedule.remark,
        });
        message.success('排班更新成功');
      } else {
        // 创建排班
        await harvestingApi.createPlanSchedule({
          planId: values.planId,
          taskId: values.taskId,
          plotId: values.plotId,
          scheduleDate: values.date,
          startTime: values.startTime,
          endTime: values.endTime,
          routeNo: values.routeNo,
          status: values.status || '待确认',
          remark: values.remark,
        });
        message.success('排班创建成功');
      }
      setScheduleModalVisible(false);
      loadSchedules();
    } catch (error) {
      console.error('保存排班失败:', error);
      message.error('保存排班失败');
    }
  };
  
  // 删除排班
  const handleDeleteSchedule = async (scheduleId: string) => {
    try {
      // 先尝试DELETE方式，如果失败则尝试POST方式
      try {
        await harvestingApi.deletePlanSchedule(scheduleId);
      } catch (deleteError) {
        console.warn('DELETE方式删除排班失败，尝试POST方式:', deleteError);
        await harvestingApi.deletePlanSchedulePost(scheduleId);
      }
      message.success('排班删除成功');
      loadSchedules();
    } catch (error) {
      console.error('删除排班失败:', error);
      message.error('删除排班失败');
    }
  };



  // ==================== 事件处理方法 ====================

  // 打开地块分配弹窗
  const handleOpenAllocateModal = (plot: LandPlot) => {
    // 过滤出所有已下达的规划任务
    const assignedTasks = tasks.filter(task => {
      const status = task.status || task.taskStatus;
      console.log('任务状态:', status);
      // 直接返回所有任务，因为从API获取的任务已经是已下达的
      return true;
    });
    
    console.log('已下达的规划任务:', assignedTasks);
    console.log('所有任务:', tasks);
    
    setSelectedPlotTasks(assignedTasks);
    setSelectedPlot(plot);
    
    if (assignedTasks.length > 0) {
      setShowPlotTasks(true);
    } else {
      // 没有已下达规划时，显示提示
      message.info('暂无已下达的规划任务');
    }
  };



  // 加载采摘任务数据
  const loadHarvestingTasks = async (params?: any) => {
    try {
      // 使用传入的参数或当前状态的参数
      const currentParams = params || searchParams;
      
      console.log('开始加载采摘任务数据...');
      // 构建查询参数，只包含非空值
      const queryParams = {
        pageNum: 1,
        pageSize: 1000,
        ...currentParams
      };
      
      // 过滤掉空值
      const filteredParams = Object.entries(queryParams).reduce((acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          acc[key] = value;
        }
        return acc;
      }, {} as any);
      
      console.log('传递给API的查询参数:', filteredParams);
      const response = await harvestingApi.getHarvestingList(filteredParams);
      console.log('采摘任务API响应:', response);
      
      let tasks = [];
      if (response.code === 200 && response.data) {
        tasks = response.data.rows || response.data.list || [];
      } else if (Array.isArray(response)) {
        tasks = response;
      } else if (response.list) {
        tasks = response.list;
      }
      
      console.log('提取的采摘任务数据:', tasks);
      
      const formattedTasks: HarvestingTask[] = tasks.map((task: any) => ({
        taskId: task.taskId || '',
        planId: task.planId || '',
        startTime: task.startTime,
        endTime: task.endTime,
        harvestArea: task.harvestArea || '-',
        harvestRoute: task.harvestRoute || '',
        droneId: task.droneId,
        operatorId: task.operatorId,
        salaryStandard: task.salaryStandard || 0,
        laborFee: task.laborFee || 0,
        taskStatus: task.taskStatus || '待执行',
        reportUserId: task.reportUserId || '',
        reportTime: task.reportTime,
        remark: task.remark || '',
        createTime: task.createTime,
        updateTime: task.updateTime,
        userName: task.userName || '',
      }));
      
      // 客户端过滤，确保即使后端不支持过滤也能正常工作
      let filteredTasks = formattedTasks;
      if (currentParams.taskId) {
        filteredTasks = filteredTasks.filter(task => 
          task.taskId.includes(currentParams.taskId!)
        );
      }
      if (currentParams.status) {
        filteredTasks = filteredTasks.filter(task => 
          task.taskStatus === currentParams.status
        );
      }
      
      setHarvestingTasks(filteredTasks);
      console.log('加载的采摘任务列表:', filteredTasks);
      console.log('过滤条件:', searchParams);
    } catch (error) {
      console.error('加载采摘任务数据失败:', error);
      message.error('加载采摘任务数据失败');
    }
  };

  // 处理查询
  const handleSearch = (values: any) => {
    setSearchParams(values);
    loadHarvestingTasks(values);
  };

  // 重置查询
  const handleResetSearch = () => {
    setSearchParams({});
    taskSearchFormRef.current?.resetFields();
    loadHarvestingTasks({});
  };

  // 为采摘任务分配资源
  const handleAssignResource = (record: DispatchTask) => {
    if (!canDispatch) {
      message.warning('您没有资源调度权限');
      return;
    }
    setCurrentTask(record);
    formRef.current?.resetFields();
    setAssignModalVisible(true);
  };





  // 编辑采摘任务
  const handleEditTask = (task: HarvestingTask) => {
    setCurrentHarvestingTask(task);
    setEditTaskModalVisible(true);
  };

  // 删除采摘任务（同时删除相关排班）
  const handleDeleteTask = async (taskId: string) => {
    try {
      // 先删除相关的排班记录
      const relatedSchedules = schedules.filter(schedule => schedule.taskId === taskId);
      if (relatedSchedules.length > 0) {
        for (const schedule of relatedSchedules) {
          try {
            // 先尝试DELETE方式，如果失败则尝试POST方式
            try {
              await harvestingApi.deletePlanSchedule(schedule.scheduleId);
            } catch (deleteError) {
              console.warn(`DELETE方式删除排班 ${schedule.scheduleId} 失败，尝试POST方式:`, deleteError);
              await harvestingApi.deletePlanSchedulePost(schedule.scheduleId);
            }
          } catch (e) {
            console.warn(`删除排班 ${schedule.scheduleId} 失败:`, e);
          }
        }
      }
      
      // 删除任务
      const response = await harvestingApi.deleteHarvesting(taskId);
      console.log('删除任务响应:', response);
      
      if (response.code === 200 || response.success) {
        message.success('任务删除成功');
        await loadHarvestingTasks();
        // 如果当前在排班标签页，刷新排班列表
        if (activeTab === 'schedule') {
          loadSchedules();
        }
      } else {
        message.error('任务删除失败');
      }
    } catch (error) {
      console.error('删除任务失败:', error);
      message.error('任务删除失败');
    }
  };

  // 提交任务编辑
  const handleSubmitTaskEdit = async (values: any) => {
    try {
      if (!currentHarvestingTask) return;
      
      // 处理无人机ID：如果为空字符串或无效值，则删除该字段
      const processedValues = { ...values };
      if (processedValues.droneId === '' || processedValues.droneId === null || processedValues.droneId === undefined) {
        delete processedValues.droneId;
      }
      
      const updatedTask = {
        ...currentHarvestingTask,
        ...processedValues,
        startTime: processedValues.startTime ? new Date(processedValues.startTime).toISOString().replace('T', ' ').substring(0, 19) : null,
        endTime: processedValues.endTime ? new Date(processedValues.endTime).toISOString().replace('T', ' ').substring(0, 19) : null,
      };
      
      // 如果无人机ID为空或无效，确保从更新数据中删除
      if (!updatedTask.droneId || updatedTask.droneId === '' || updatedTask.droneId === 'undefined' || updatedTask.droneId === 'null') {
        delete updatedTask.droneId;
      }
      
      console.log('更新任务数据:', updatedTask);
      
      const response = await harvestingApi.updateHarvesting(updatedTask);
      console.log('更新任务响应:', response);
      
      if (response.code === 200 || response.success) {
        message.success('任务更新成功');
        setEditTaskModalVisible(false);
        await loadHarvestingTasks();
      } else {
        message.error('任务更新失败');
      }
    } catch (error) {
      console.error('更新任务失败:', error);
      message.error('任务更新失败');
    }
  };

  // 批量删除任务
  const handleBatchDelete = () => {
    if (selectedTaskIds.length === 0) return;
    
    Modal.confirm({
      title: '批量删除任务',
      content: `确定要删除选中的 ${selectedTaskIds.length} 个任务吗？`,
      onOk: async () => {
        try {
          // 显示加载状态
          message.loading('正在删除任务...', 0);
          
          // 先删除相关的排班记录
          const relatedSchedules = schedules.filter(schedule => selectedTaskIds.includes(schedule.taskId || ''));
          if (relatedSchedules.length > 0) {
            const scheduleDeletePromises = relatedSchedules.map(async (schedule) => {
              try {
                // 先尝试DELETE方式，如果失败则尝试POST方式
                try {
                  await harvestingApi.deletePlanSchedule(schedule.scheduleId);
                } catch (deleteError) {
                  console.warn(`DELETE方式删除排班 ${schedule.scheduleId} 失败，尝试POST方式:`, deleteError);
                  await harvestingApi.deletePlanSchedulePost(schedule.scheduleId);
                }
              } catch (e) {
                console.warn(`删除排班 ${schedule.scheduleId} 失败:`, e);
              }
            });
            await Promise.all(scheduleDeletePromises);
          }
          
          // 批量删除任务
          const deletePromises = selectedTaskIds.map(taskId => 
            harvestingApi.deleteHarvesting(taskId)
          );
          
          const results = await Promise.allSettled(deletePromises);
          const failedResults = results.filter(r => r.status === 'rejected');
          
          if (failedResults.length > 0) {
            message.error(`部分任务删除失败，成功删除 ${selectedTaskIds.length - failedResults.length} 个任务`);
          } else {
            message.success('批量删除成功');
          }
          
          // 清空选中状态
          setSelectedTaskIds([]);
          // 重新加载任务列表
          await loadHarvestingTasks();
          // 如果当前在排班标签页，刷新排班列表
          if (activeTab === 'schedule') {
            loadSchedules();
          }
        } catch (error) {
          console.error('批量删除失败:', error);
          message.error('批量删除失败');
        } finally {
          message.destroy();
        }
      },
      onCancel: () => {
        // 取消操作
      }
    });
  };

  // 添加提交状态防止重复提交
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitAssign = async (values: any) => {
    if (!canDispatch) {
      message.warning('您没有资源调度权限');
      return false;
    }
    
    // 防止重复提交
    if (isSubmitting) {
      console.log('正在提交中，请稍候...');
      return false;
    }
    
    try {
      if (!currentTask) return false;
      
      setIsSubmitting(true);

      const { pickerIds, droneIds, droneOperatorIds, driverIds, porterIds, remark, salaryStandard, startTime, endTime, harvestRoute, laborFee } = values;

      // 验证：无人机和搬运工只能选一种
      if ((droneIds && droneIds.length > 0) && (porterIds && porterIds.length > 0)) {
        message.warning('无人机和搬运工不能同时选择，因为它们都属于搬运功能');
        return false;
      }
      
      // 验证：选择了无人机操作员就必须选择无人机
      if ((droneOperatorIds && droneOperatorIds.length > 0) && (!droneIds || droneIds.length === 0)) {
        message.warning('选择了无人机操作员就必须选择无人机');
        return false;
      }
      
      // 验证：选择了无人机就必须选择无人机操作员
      if ((droneIds && droneIds.length > 0) && (!droneOperatorIds || droneOperatorIds.length === 0)) {
        message.warning('选择了无人机就必须选择无人机操作员');
        return false;
      }
      
      // 验证：选择的无人机ID必须有效
      if (droneIds && droneIds.length > 0) {
        const validDroneId = droneIds[0] && droneIds[0] !== '' && droneIds[0] !== 'undefined' && droneIds[0] !== 'null';
        if (!validDroneId) {
          message.warning('请选择有效的无人机');
          return false;
        }
      }

      // 合并所有人员ID，并去重
      const allPersonnelIds = [
        ...(pickerIds || []),
        ...(droneOperatorIds || []),
        ...(driverIds || []),
        ...(porterIds || [])
      ];
      
      // 去重，确保每个人员只被保存一次
      const uniquePersonnelIds = [...new Set(allPersonnelIds)];
      
      if (uniquePersonnelIds.length !== allPersonnelIds.length) {
        console.warn('发现重复的人员ID，已去重');
        console.log('原始人员ID:', allPersonnelIds);
        console.log('去重后人员ID:', uniquePersonnelIds);
      }

      // 为每个用户创建一条采摘任务记录
      try {
        // 显示加载状态
        message.loading('正在保存资源分配...', 0);
        
        // 为每个用户创建一条记录
        const savePromises = [];
        
        // 生成唯一的任务ID（如TASK111、TASK112等）
        const generateTaskId = () => {
          // 使用时间戳的后4位加上3位随机数确保唯一性
          const timestamp = Date.now().toString().slice(-4);
          const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
          const taskId = `TASK${timestamp}${random}`;
          return taskId;
        };
        
        // 测试生成任务ID
        console.log('测试生成任务ID:', generateTaskId());
        
        // 检查无人机ID是否有效
        console.log('原始droneIds:', droneIds);
        let validDroneId = droneIds && droneIds.length > 0 && droneIds[0] && droneIds[0] !== '' && droneIds[0] !== 'undefined' && droneIds[0] !== 'null' ? droneIds[0] : null;
        
        // 验证无人机ID是否在可用的无人机列表中
        if (validDroneId && drones.length > 0) {
          const isValidDrone = drones.some(drone => drone.value === validDroneId);
          if (!isValidDrone) {
            console.warn('选择的无人机ID不在可用列表中:', validDroneId);
            validDroneId = null;
          }
        }
        
        console.log('有效无人机ID:', validDroneId);
        console.log('可用的无人机选项:', drones);
        
        // 为每个人员创建一条采摘任务记录
        uniquePersonnelIds.forEach((userId, index) => {
          // 生成任务ID
          const taskId = generateTaskId();
          console.log('生成的任务ID:', taskId);
          
          // 确保任务ID格式正确
          console.log('生成的任务ID:', taskId);
          
          // 判断当前用户类型
          const isDroneOperator = droneOperatorIds && droneOperatorIds.includes(userId);
          const isPicker = pickerIds && pickerIds.includes(userId);
          const isDriver = driverIds && driverIds.includes(userId);
          const isPorter = porterIds && porterIds.includes(userId);
          
          // 检查当前用户是否是无人机操作员
          const isCurrentUserDroneOperator = droneOperatorIds && droneOperatorIds.includes(userId);
          // 检查是否选择了无人机和无人机操作员（全局检查）
          const hasDroneAndOperator = validDroneId && validDroneId !== '' && validDroneId !== 'undefined' && validDroneId !== 'null' && droneOperatorIds && droneOperatorIds.length > 0;
          
          // 详细日志，帮助调试
          console.log(`用户 ${userId} 的类型检查:`);
          console.log('  - 是无人机操作员:', isCurrentUserDroneOperator);
          console.log('  - 是采摘员:', isPicker);
          console.log('  - 是司机:', isDriver);
          console.log('  - 是搬运工:', isPorter);
          
          // 只有当当前用户是无人机操作员，并且选择了无人机和无人机操作员时，才添加无人机ID
          // 这样可以避免外键约束错误，因为只有无人机操作员的任务才应该关联无人机
          console.log('validDroneId:', validDroneId);
          console.log('droneOperatorIds:', droneOperatorIds);
          console.log('droneOperatorIds length:', droneOperatorIds ? droneOperatorIds.length : 0);
          console.log('isCurrentUserDroneOperator:', isCurrentUserDroneOperator);
          console.log('hasDroneAndOperator:', hasDroneAndOperator);
          
          // 构建请求数据（使用 camelCase，与后端 Java Entity 一致）
          const harvestingTaskData: any = {
            taskId: taskId,
            planId: currentTask.planId,
            plotId: selectedPlot?.plotId || currentTask.plotId || '',
            startTime: startTime ? new Date(startTime).toISOString().replace('T', ' ').substring(0, 19) : null,
            endTime: endTime ? new Date(endTime).toISOString().replace('T', ' ').substring(0, 19) : null,
            harvestArea: selectedPlot?.plotName || currentTask.harvestArea || '未知区域',
            harvestRoute: harvestRoute || currentTask.harvestRoute || '',
            salaryStandard: salaryStandard || 0,
            reportUserId: userId,
            operatorId: userId,
            taskStatus: '待执行',
            laborFee: laborFee || 0.00,
            remark: remark || '',
          };
          
          // 只有当当前用户是无人机操作员，并且选择了无人机和无人机操作员时，才添加无人机ID
          if (isCurrentUserDroneOperator && hasDroneAndOperator) {
            harvestingTaskData.droneId = validDroneId;
            console.log('✅ 添加无人机ID:', validDroneId, '原因:', '当前用户是无人机操作员且选择了无人机');
          } else {
            // 确保不添加无人机ID字段
            if (isCurrentUserDroneOperator && !hasDroneAndOperator) {
              console.warn('⚠️ 当前用户是无人机操作员，但没有选择无人机或无人机ID无效');
            }
            console.log('❌ 未添加无人机ID，因为当前用户不是无人机操作员或未选择无人机');
          }
          
          // 最终安全检查：如果不是无人机操作员，确保droneId字段不存在
          if (!isCurrentUserDroneOperator) {
            delete harvestingTaskData.droneId;
            console.log('安全检查：已删除非无人机操作员的droneId字段');
          }
          
          // 再次检查harvestingTaskData对象，确保droneId字段只在必要时存在
          console.log('最终harvestingTaskData对象:', harvestingTaskData);
          console.log('harvestingTaskData是否包含droneId:', 'droneId' in harvestingTaskData);
          
          // 检查harvestingTaskData对象
          console.log('harvestingTaskData对象:', harvestingTaskData);
          console.log('harvestingTaskData.taskId:', harvestingTaskData.taskId);
          console.log('发送到后端的数据:', JSON.stringify(harvestingTaskData, null, 2));
          
          console.log(`保存第${index + 1}条记录:`, harvestingTaskData);
          console.log('数据JSON:', JSON.stringify(harvestingTaskData));
          
          // 使用harvestingApi.createHarvesting函数
          console.log('调用createHarvesting前的数据:', harvestingTaskData);
          savePromises.push(
            harvestingApi.createHarvesting(harvestingTaskData).then(response => {
              console.log('保存成功响应:', response);
              return response;
            }).catch(error => {
              console.log('保存失败响应:', error);
              console.log('错误详情:', error.response?.data);
              throw error;
            })
          );
        });
        
        // 等待所有保存操作完成，使用Promise.allSettled来处理部分失败的情况
        const results = await Promise.allSettled(savePromises);
        
        // 检查所有保存操作的结果
        const failedResults = results.filter(r => r.status === 'rejected');
        const successfulResults = results.filter(r => r.status === 'fulfilled');
        
        console.log('成功保存的记录数:', successfulResults.length);
        console.log('失败的记录数:', failedResults.length);
        
        if (failedResults.length > 0) {
          console.error('失败的保存操作:', failedResults);
          // 显示第一个失败的错误信息
          const firstError = (failedResults[0] as PromiseRejectedResult).reason;
          console.error('第一个错误:', firstError);
          
          // 如果所有都失败了，显示错误信息
          if (failedResults.length === results.length) {
            message.error('资源分配失败：' + (firstError?.message || '未知错误'));
            return false;
          } else {
            // 部分成功，显示警告
            message.warning(`部分资源分配成功（${successfulResults.length}/${results.length}），部分失败`);
          }
        }
        
        if (successfulResults.length > 0) {
          // 更新任务资源分配
          setTasks(prev => prev.map(task => 
            task.taskId === currentTask.taskId ? {
              ...task,
              assignedPersonnel: uniquePersonnelIds,
              assignedDrones: droneIds || [],
              assignedVehicles: driverIds || [],
              remark: remark,
            } : task
          ));

          // 重新加载任务数据，确保显示最新的分配状态
          await loadHarvestingTasks();

          // 延迟关闭加载状态，确保成功提示能显示
          setTimeout(() => {
            message.success('资源分配成功');
            setAssignModalVisible(false);
          }, 500);
          return true;
        } else {
          message.error('资源分配失败');
          return false;
        }
      } catch (error: any) {
        console.error('保存资源分配失败:', error);
        console.error('错误详情:', error.response?.data);
        
        // 显示真实的错误信息
        message.error('资源分配失败，请联系管理员');
        return false;
      } finally {
        // 关闭加载状态
        message.destroy();
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error('资源分配失败:', error);
      message.error('资源分配失败');
      setIsSubmitting(false);
      return false;
    }
  };

  return (
    <div className="resource-dispatch-page">
      {/* 页面头部 */}
      <div className="page-header" style={{ 
        background: 'linear-gradient(135deg, #eef6ff 0%, #e6efff 40%, #eef0ff 100%)', 
        padding: '32px', 
        borderRadius: '20px', 
        marginBottom: '32px', 
        border: '1px solid #dbeafe',
        boxShadow: '0 10px 24px rgba(59, 130, 246, 0.10)',
        transition: 'all 0.3s ease'
      }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
        <Row align="middle">
          <Col flex="auto">
            <Title level={2} style={{ color: '#1e3a8a', margin: 0, fontWeight: '700', fontSize: '32px' }}>地块资源调度管理</Title>
            <Text style={{ color: '#475569', fontSize: '16px' }}>统一管理地块和任务分配</Text>
          </Col>
          <Col>
            <Popover
              content={
                <div style={{ 
                  width: '320px', 
                  maxHeight: '400px', 
                  overflowY: 'auto', 
                  borderRadius: '16px', 
                  padding: '12px', 
                  boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
                  background: '#fff'
                }}>
                  {notifications.filter(n => !n.read).length > 0 ? (
                    <div>
                      {notifications
                        .filter(n => !n.read)
                        .map((notification) => (
                        <div 
                          key={notification.id} 
                          style={{ 
                            padding: '16px', 
                            borderBottom: '1px solid #f0f0f0', 
                            borderRadius: '12px', 
                            marginBottom: '8px', 
                            transition: 'all 0.3s ease', 
                            backgroundColor: '#fff', 
                            cursor: 'pointer',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                          }} 
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#f8fafc';
                            e.currentTarget.style.transform = 'translateX(4px)';
                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                          }} 
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = '#fff';
                            e.currentTarget.style.transform = 'translateX(0)';
                            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)';
                          }}
                          onClick={() => markNotificationAsRead(notification.id)}
                        >
                          <div style={{ fontWeight: '600', marginBottom: '4px', color: '#1e293b', fontSize: '14px' }}>{notification.title}</div>
                          <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '6px' }}>{notification.message}</div>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>{notification.time}</div>
                        </div>
                      ))}
                      <Button 
                        type="link" 
                        size="small" 
                        style={{ 
                          width: '100%', 
                          textAlign: 'center', 
                          marginTop: '12px', 
                          color: '#059669',
                          fontSize: '13px'
                        }}
                        onClick={() => {
                          notifications.filter(n => !n.read).forEach(n => markNotificationAsRead(n.id));
                        }}
                      >
                        全部标记为已读
                      </Button>
                    </div>
                  ) : (
                    <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8' }}>
                      <div style={{ fontSize: '48px', marginBottom: '12px' }}>📭</div>
                      <div>暂无新消息</div>
                    </div>
                  )}
                </div>
              }
              title="消息通知"
              trigger="click"
              placement="bottomRight"
            >
              <Badge 
                count={notifications.filter(n => !n.read).length} 
                showZero 
                style={{ 
                  backgroundColor: '#ef4444',
                  boxShadow: '0 2px 8px rgba(239, 68, 68, 0.4)',
                  fontSize: '12px',
                  padding: '2px 6px'
                }}
              >
                <Button 
                  type="text" 
                  icon={<BellOutlined />} 
                  style={{ 
                    color: '#fff', 
                    fontSize: '24px', 
                    padding: '12px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.2)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
                    e.currentTarget.style.transform = 'scale(1.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                />
              </Badge>
            </Popover>
          </Col>
        </Row>
      </div>

      {/* 统计卡片 */}
      <Row gutter={[20, 20]} style={{ marginBottom: '32px' }}>
        <Col span={8}>
          <Card 
            className="stat-card stat-card-1" 
            hoverable
            style={{
              borderRadius: 20,
              background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
              border: '1px solid #e5e7eb',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.1)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px', fontWeight: '500' }}>地块总数</div>
                <div style={{ fontSize: '36px', fontWeight: '700', color: '#374151', lineHeight: '1.2' }}>
                  {landPlots.length}
                  <span style={{ fontSize: '16px', fontWeight: '400', color: '#9ca3af' }}> 块</span>
                </div>
              </div>
              <div style={{ 
                width: '70px', 
                height: '70px', 
                borderRadius: '20px', 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '32px', 
                color: '#fff',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
              }}>
                <span>🌾</span>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card 
            className="stat-card stat-card-2" 
            hoverable
            style={{
              borderRadius: 20,
              background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
              border: '1px solid #fde68a',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.1)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#92400e', marginBottom: '8px', fontWeight: '500' }}>任务总数</div>
                <div style={{ fontSize: '36px', fontWeight: '700', color: '#78350f', lineHeight: '1.2' }}>
                  {tasks.length}
                  <span style={{ fontSize: '16px', fontWeight: '400', color: '#d97706' }}> 个</span>
                </div>
              </div>
              <div style={{ 
                width: '70px', 
                height: '70px', 
                borderRadius: '20px', 
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '32px', 
                color: '#fff',
                boxShadow: '0 4px 12px rgba(245, 158, 11, 0.4)'
              }}>
                <span>📋</span>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card 
            className="stat-card stat-card-4" 
            hoverable
            style={{
              borderRadius: 20,
              background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
              border: '1px solid #a7f3d0',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.1)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#065f46', marginBottom: '8px', fontWeight: '500' }}>可用无人机</div>
                <div style={{ fontSize: '36px', fontWeight: '700', color: '#064e3b', lineHeight: '1.2' }}>
                  {drones.length}
                  <span style={{ fontSize: '16px', fontWeight: '400', color: '#059669' }}> 架</span>
                </div>
              </div>
              <div style={{ 
                width: '70px', 
                height: '70px', 
                borderRadius: '20px', 
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '32px', 
                color: '#fff',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)'
              }}>
                <span>✈️</span>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 标签页布局 */}
      <Card className="card-container">
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab} 
          style={{ minHeight: '400px' }}
        >
          {/* 地块管理标签页 */}
          <TabPane tab="地块管理" key="land">
            <div style={{ marginBottom: '24px' }}>
              <Row justify="space-between" align="middle" style={{ marginBottom: '16px' }}>
                <Title level={4}>地块资源分配</Title>
                <Button type="primary" icon={<ReloadOutlined />} onClick={loadLandPlots}>
                  刷新地块
                </Button>
              </Row>
              {landPlots.length > 0 ? (
                <Row gutter={[16, 16]}>
                  {landPlots.map((plot) => {
                    const plotName = plot.plotName || '';
                    const plotTasks = harvestingTasks.filter(task => {
                      const taskHarvestArea = task.harvestArea || task.area || '';
                      const taskPlotName = task.plotName || '';
                      const taskPlotId = task.plotId || '';
                      
                      const plotId = plot.plotId || '';
                      
                      // 精确匹配：地块ID或名称完全一致
                      if (taskPlotId === plotId) return true;
                      if (taskPlotName === plotName) return true;
                      if (taskHarvestArea === plotName) return true;
                      
                      // 宽松匹配：忽略空格和大小写
                      const normalize = (str: string) => str.replace(/\s/g, '').toLowerCase();
                      const normalizedPlotName = normalize(plotName);
                      const normalizedHarvestArea = normalize(taskHarvestArea);
                      const normalizedTaskPlotName = normalize(taskPlotName);
                      
                      if (normalizedTaskPlotName === normalizedPlotName) return true;
                      if (normalizedHarvestArea === normalizedPlotName) return true;
                      
                      // 包含匹配：任务的采摘区域包含地块名称（用于处理"东区果园"包含多个子区域的情况）
                      if (normalizedHarvestArea.includes(normalizedPlotName)) return true;
                      
                      return false;
                    });
                    const assignedOperators = [...new Set(plotTasks.map(t => {
                      const taskObj = t as any;
                      // 尝试多种可能的字段名
                      let op = taskObj.operatorId || taskObj.operator || '';
                      op = op || taskObj.userId || taskObj.user || '';
                      op = op || taskObj.driverId || taskObj.driver || '';
                      op = op || taskObj['操作员ID'] || taskObj['操作员'] || taskObj['操作人'] || '';
                      op = op || taskObj['workerId'] || taskObj['worker'] || '';
                      // 尝试直接遍历对象属性查找包含ID的值
                      if (!op) {
                        for (const key of Object.keys(taskObj)) {
                          if (key.toLowerCase().includes('oper') || key.toLowerCase().includes('user') || key.toLowerCase().includes('driver') || key.toLowerCase().includes('worker')) {
                            op = taskObj[key] || op;
                          }
                        }
                      }
                      return op;
                    }).filter(Boolean))];
                    const assignedDrones = [...new Set(plotTasks.map(t => {
                      const taskObj = t as any;
                      // 尝试多种可能的字段名
                      let d = taskObj.droneId || taskObj.drone || '';
                      d = d || taskObj.deviceId || taskObj.device || '';
                      d = d || taskObj['无人机ID'] || taskObj['无人机'] || '';
                      // 尝试直接遍历对象属性查找无人机相关的值
                      if (!d) {
                        for (const key of Object.keys(taskObj)) {
                          if (key.toLowerCase().includes('drone') || key.toLowerCase().includes('device') || key.toLowerCase().includes('uav')) {
                            d = taskObj[key] || d;
                          }
                        }
                      }
                      return d;
                    }).filter(Boolean))];
                    
                    const operatorNames = assignedOperators.map(opId => {
                      // 从所有用户列表中查找操作员姓名
                      const user = allUsers.find(u => u.value === opId);
                      return user ? user.label : opId;
                    });
                    
                    const droneNames = assignedDrones.map(droneId => {
                      const drone = drones.find(d => d.deviceId === droneId || d.droneId === droneId || d.id === droneId);
                      return drone ? drone.droneModel || drone.model || droneId : droneId;
                    });
                    
                    return (
                      <Col span={8} key={plot.plotId}>
                        <Card 
                          className={`land-plot-card ${plotTasks.length > 0 ? 'allocated' : ''}`}
                          onClick={() => handleOpenAllocateModal(plot)}
                          style={{ 
                            cursor: 'pointer', 
                            transition: 'all 0.3s',
                            borderRadius: 16,
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                            border: '1px solid #e5e7eb'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <div>
                              <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>{plot.plotName}</div>
                              <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
                                {plotTasks.length > 0 ? `已分配 ${plotTasks.length} 个任务` : '暂无分配任务'}
                              </div>
                            </div>
                            <Tag color={plotTasks.length > 0 ? 'green' : 'gray'}>
                              {plotTasks.length > 0 ? '已分配' : '未分配'}
                            </Tag>
                          </div>
                          
                          <div style={{ marginBottom: '16px' }}>
                            <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px', display: 'flex', alignItems: 'center' }}>
                              <span style={{ marginRight: '4px' }}>👤</span>
                              分配人员
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                              {operatorNames.length > 0 ? (
                                operatorNames.map((name, idx) => (
                                  <Tag key={idx} color="blue" style={{ fontSize: '12px' }}>{name}</Tag>
                                ))
                              ) : (
                                <span style={{ fontSize: '12px', color: '#9ca3af' }}>未分配</span>
                              )}
                            </div>
                          </div>
                          
                          <div style={{ marginBottom: '16px' }}>
                            <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px', display: 'flex', alignItems: 'center' }}>
                              <span style={{ marginRight: '4px' }}>✈️</span>
                              分配无人机
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                              {droneNames.length > 0 ? (
                                droneNames.map((name, idx) => (
                                  <Tag key={idx} color="green" style={{ fontSize: '12px' }}>{name}</Tag>
                                ))
                              ) : (
                                <span style={{ fontSize: '12px', color: '#9ca3af' }}>未分配</span>
                              )}
                            </div>
                          </div>
                          
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <Button type="primary" size="small" block>
                              {plotTasks.length > 0 ? '查看分配' : '分配资源'}
                            </Button>
                          </div>
                        </Card>
                      </Col>
                    );
                  })}
                </Row>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', background: '#fff', borderRadius: '8px' }}>
                  <p>暂无地块数据</p>
                  <Button type="primary" onClick={loadLandPlots}>重新加载</Button>
                </div>
              )}
            </div>
          </TabPane>

          {/* 任务管理标签页 */}
          <TabPane tab="任务管理" key="task">
            <div className="tab-content">
              <Row justify="space-between" align="middle" style={{ marginBottom: '16px' }}>
                <Title level={4} style={{ color: '#1f2937', margin: 0 }}>采摘任务列表</Title>
                <Space>
                  <Button 
                    danger 
                    icon={<DeleteOutlined />} 
                    disabled={selectedTaskIds.length === 0}
                    onClick={() => handleBatchDelete()}
                    className="btn-secondary"
                  >
                    批量删除
                  </Button>
                  <Button type="primary" icon={<ReloadOutlined />} onClick={loadHarvestingTasks} className="btn-primary">
                    刷新任务
                  </Button>
                </Space>
              </Row>
              
              {/* 查询表单 */}
              <Card className="card-container" style={{ marginBottom: '16px' }}>
                <Form 
                  ref={taskSearchFormRef}
                  layout="inline" 
                  onFinish={handleSearch}
                  className="form-item"
                >
                  <Form.Item name="taskId" label="任务ID">
                    <Input placeholder="请输入任务ID" style={{ width: 150, borderRadius: '8px' }} />
                  </Form.Item>
                  <Form.Item name="status" label="任务状态">
                    <Select placeholder="请选择状态" style={{ width: 150, borderRadius: '8px' }} allowClear>
                      <Option value="待执行">待执行</Option>
                      <Option value="进行中">进行中</Option>
                      <Option value="已完成">已完成</Option>
                      <Option value="已取消">已取消</Option>
                    </Select>
                  </Form.Item>
                  <Form.Item>
                    <Space>
                      <Button type="primary" className="btn-primary" onClick={() => {
                        const values = taskSearchFormRef.current?.getFieldsValue() || {};
                        handleSearch(values);
                      }}>
                        查询
                      </Button>
                      <Button className="btn-secondary" onClick={handleResetSearch}>
                        重置
                      </Button>
                    </Space>
                  </Form.Item>
                </Form>
              </Card>
              {harvestingTasks.length > 0 ? (
                <div className="table-container">
                  <Table
                    dataSource={harvestingTasks}
                    rowKey="taskId"
                    pagination={{ pageSize: 10 }}
                    rowSelection={{
                      selectedRowKeys: selectedTaskIds,
                      onChange: (selectedKeys) => setSelectedTaskIds(selectedKeys as string[]),
                    }}
                    className="table-header"
                  >
                  <Table.Column title="任务ID" dataIndex="taskId" key="taskId" />
                  <Table.Column title="关联规划" dataIndex="planId" key="planId" />
                  <Table.Column title="开始时间" dataIndex="startTime" key="startTime" />
                  <Table.Column title="结束时间" dataIndex="endTime" key="endTime" />
                  <Table.Column title="采摘区域" dataIndex="harvestArea" key="harvestArea" />
                  <Table.Column title="采摘路线" dataIndex="harvestRoute" key="harvestRoute" />
                  <Table.Column title="无人机ID" dataIndex="droneId" key="droneId" />
                  <Table.Column title="操作员ID" dataIndex="operatorId" key="operatorId" />
                  <Table.Column title="薪资标准" dataIndex="salaryStandard" key="salaryStandard" />
                  <Table.Column title="劳务费" dataIndex="laborFee" key="laborFee" />
                  <Table.Column title="任务状态" dataIndex="taskStatus" key="taskStatus" />
                  <Table.Column 
                    title="操作" 
                    key="action" 
                    render={(text, record) => (
                      <Space size="middle">
                        <Button type="link" icon={<EditOutlined />} onClick={() => handleEditTask(record)}>
                          编辑
                        </Button>
                        <Popconfirm
                          title="确定要删除这个任务吗？"
                          onConfirm={() => handleDeleteTask(record.taskId)}
                          okText="确定"
                          cancelText="取消"
                        >
                          <Button type="link" danger icon={<DeleteOutlined />}>
                            删除
                          </Button>
                        </Popconfirm>
                      </Space>
                    )}
                  />
                  </Table>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', background: '#f8f9fa', borderRadius: '8px' }}>
                  <p>暂无采摘任务</p>
                  <Button type="primary" className="btn-primary" onClick={loadHarvestingTasks}>
                    重新加载
                  </Button>
                </div>
              )}
            </div>
          </TabPane>
          
          {/* 排班管理标签页 */}
          <TabPane tab="排班管理" key="schedule">
            <div className="tab-content">
              <Row justify="space-between" align="middle" style={{ marginBottom: '16px' }}>
                <Title level={4} style={{ color: '#1f2937', margin: 0 }}>排班列表</Title>
                <Space>
                  <Button 
                    type={showGanttChart ? 'primary' : 'default'} 
                    icon={<BarChartOutlined />} 
                    onClick={() => setShowGanttChart(true)}
                    className={showGanttChart ? 'btn-primary' : 'btn-secondary'}
                  >
                    甘特图视图
                  </Button>
                  <Button 
                    type={!showGanttChart ? 'primary' : 'default'} 
                    icon={<EditOutlined />} 
                    onClick={() => setShowGanttChart(false)}
                    className={!showGanttChart ? 'btn-primary' : 'btn-secondary'}
                  >
                    表格视图
                  </Button>
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenScheduleModal()} className="btn-primary">
                    新增排班
                  </Button>
                  <Button type="primary" icon={<ReloadOutlined />} onClick={loadSchedules} className="btn-primary">
                    刷新排班
                  </Button>
                </Space>
              </Row>
              
              {/* 查询表单 */}
              <Card className="card-container" style={{ marginBottom: '16px' }}>
                <Form 
                  ref={scheduleSearchFormRef}
                  layout="inline" 
                  onFinish={handleScheduleSearch}
                  className="form-item"
                >
                  <Form.Item name="date" label="排班日期">
                    <Input type="date" placeholder="请选择日期" style={{ width: 180, borderRadius: '8px' }} />
                  </Form.Item>
                  <Form.Item>
                    <Space>
                      <Button type="primary" className="btn-primary" onClick={() => {
                        const values = scheduleSearchFormRef.current?.getFieldsValue() || {};
                        handleScheduleSearch(values);
                      }}>
                        查询
                      </Button>
                      <Button className="btn-secondary" onClick={handleResetScheduleSearch}>
                        重置
                      </Button>
                    </Space>
                  </Form.Item>
                </Form>
              </Card>
              {scheduleLoading ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                  <Spin size="large" tip="加载中..." />
                </div>
              ) : schedules.length > 0 ? (
                showGanttChart ? (
                  <div className="gantt-container">
                    <GanttChart 
                      tasks={schedules.map(schedule => ({
                        id: schedule.scheduleId,
                        name: schedule.taskId || schedule.scheduleId,
                        date: schedule.date || schedule.scheduleDate || '',
                        startTime: schedule.startTime || '08:00',
                        endTime: schedule.endTime || '18:00',
                        plotName: schedule.plotName,
                        status: schedule.status,
                        remark: schedule.remark,
                        operatorName: schedule.operatorName,
                        operatorId: schedule.operatorId,
                      }))}
                      height={600}
                    />
                  </div>
                ) : (
                  <div className="table-container">
                    <Table
                      dataSource={schedules}
                      rowKey="scheduleId"
                      pagination={{ pageSize: 10 }}
                      loading={scheduleLoading}
                      className="table-header"
                    >
                    <Table.Column title="排班ID" dataIndex="scheduleId" key="scheduleId" />
                    <Table.Column title="规划ID" dataIndex="planId" key="planId" />
                    <Table.Column title="排班日期" dataIndex="scheduleDate" key="scheduleDate" />
                    <Table.Column title="开始时间" dataIndex="startTime" key="startTime" />
                    <Table.Column title="结束时间" dataIndex="endTime" key="endTime" />
                    <Table.Column title="路线/批次号" dataIndex="routeNo" key="routeNo" />
                    <Table.Column title="关联任务" dataIndex="taskId" key="taskId" />
                    <Table.Column title="地块" dataIndex="plotName" key="plotName" />
                    <Table.Column title="操作员" dataIndex="operatorName" key="operatorName" />
                    <Table.Column title="状态" dataIndex="status" key="status" />
                    <Table.Column 
                      title="操作" 
                      key="action" 
                      render={(text, record) => (
                        <Space size="middle">
                          <Button type="link" icon={<EditOutlined />} onClick={() => handleOpenScheduleModal(record)}>
                            编辑
                          </Button>
                          <Popconfirm
                            title="确定要删除这个排班吗？"
                            onConfirm={() => handleDeleteSchedule(record.scheduleId)}
                            okText="确定"
                            cancelText="取消"
                          >
                            <Button type="link" danger icon={<DeleteOutlined />}>
                              删除
                            </Button>
                          </Popconfirm>
                        </Space>
                      )}
                    />
                  </Table>
                  </div>
                )
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', background: '#f8f9fa', borderRadius: '8px' }}>
                  <p>暂无排班数据</p>
                  <Button type="primary" className="btn-primary" onClick={loadSchedules}>
                    重新加载
                  </Button>
                </div>
              )}
            </div>
          </TabPane>
        </Tabs>
      </Card>



      {/* 资源分配弹窗 */}
      <Modal
        title={`分配资源 - ${currentTask?.taskName}`}
        open={assignModalVisible}
        onCancel={() => setAssignModalVisible(false)}
        width={800}
        footer={[
          <Button key="cancel" onClick={() => setAssignModalVisible(false)}>
            取消
          </Button>,
          <Button key="submit" type="primary" onClick={() => {
            formRef.current?.submit();
          }}>
            确定
          </Button>,
        ]}
      >
        <Form
          ref={formRef}
          layout="vertical"
          onFinish={handleSubmitAssign}
        >
          {/* 横向导航栏 */}
          <Tabs activeKey={activeAssignTab} onChange={setActiveAssignTab} style={{ marginBottom: 24 }}>
            <TabPane tab="采摘员分配" key="picker">
              <Form.Item
                name="pickerIds"
                label="选择采摘员（可多选）"
                rules={[{ required: false, message: '请选择采摘员' }]}
              >
                <Select
                  mode="multiple"
                  placeholder="请选择采摘员"
                  options={pickers}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </TabPane>
            <TabPane tab="司机分配" key="driver">
              <Form.Item
                name="driverIds"
                label="选择司机（可多选）"
                rules={[{ required: false, message: '请选择司机' }]}
              >
                <Select
                  mode="multiple"
                  placeholder="请选择司机"
                  options={drivers}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </TabPane>
            <TabPane tab="搬运资源" key="transport">
              <div style={{ marginBottom: 16 }}>
                <Text strong>选择以下其中一种搬运方式：</Text>
                <div style={{ color: '#666', fontSize: '14px', marginTop: 4 }}>
                  注意：无人机和搬运工只能选择一种
                </div>
              </div>
              
              <div style={{ marginBottom: 16 }}>
                <Text style={{ marginBottom: 8, display: 'block' }}>方式一：无人机</Text>
                <Form.Item
                  name="droneIds"
                  label="无人机"
                  rules={[
                    { required: false, message: '请选择无人机' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        const porterIds = getFieldValue('porterIds');
                        if (value && value.length > 0 && porterIds && porterIds.length > 0) {
                          return Promise.reject(new Error('选择了无人机就不能选择搬运工'));
                        }
                        return Promise.resolve();
                      },
                    }),
                  ]}
                >
                  <Select
                    mode="multiple"
                    placeholder={drones.length > 0 ? "请选择无人机" : "暂无可用无人机，请检查设备管理"}
                    options={drones}
                    disabled={drones.length === 0}
                    notFoundContent={drones.length === 0 ? "暂无可用无人机，请检查设备管理页面" : "无匹配数据"}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
                
                <Form.Item
                  name="droneOperatorIds"
                  label="无人机操作员"
                  rules={[
                    { required: false, message: '请选择无人机操作员' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        const droneIds = getFieldValue('droneIds');
                        if (droneIds && droneIds.length > 0 && (!value || value.length === 0)) {
                          return Promise.reject(new Error('选择了无人机就必须选择无人机操作员'));
                        }
                        // 反向验证：选择了无人机操作员就必须选择无人机
                        if (value && value.length > 0 && (!droneIds || droneIds.length === 0)) {
                          return Promise.reject(new Error('选择了无人机操作员就必须选择无人机'));
                        }
                        return Promise.resolve();
                      },
                    }),
                  ]}
                >
                  <Select
                    mode="multiple"
                    placeholder="请选择无人机操作员"
                    options={droneOperators}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </div>
              
              <div>
                <Text style={{ marginBottom: 8, display: 'block' }}>方式二：搬运工</Text>
                <Form.Item
                  name="porterIds"
                  label="搬运工"
                  rules={[
                    { required: false, message: '请选择搬运工' },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        const droneIds = getFieldValue('droneIds');
                        if (value && value.length > 0 && droneIds && droneIds.length > 0) {
                          return Promise.reject(new Error('选择了搬运工就不能选择无人机'));
                        }
                        return Promise.resolve();
                      },
                    }),
                  ]}
                >
                  <Select
                    mode="multiple"
                    placeholder="请选择搬运工"
                    options={porters}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </div>
            </TabPane>
          </Tabs>
          
          {/* 公共字段 */}
          <Form.Item
            name="harvestRoute"
            label="采摘路线"
            rules={[{ required: false, message: '请输入采摘路线' }]}
          >
            <Input placeholder="请输入采摘路线" />
          </Form.Item>
          <Form.Item
            name="laborFee"
            label="劳务费"
            rules={[{ required: false, message: '请输入劳务费' }]}
          >
            <Input type="number" placeholder="请输入劳务费" min={0} step="0.01" />
          </Form.Item>
          <Form.Item
            name="startTime"
            label="开始时间"
            rules={[{ required: true, message: '请选择开始时间' }]}
          >
            <Input type="datetime-local" placeholder="请选择开始时间" />
          </Form.Item>
          <Form.Item
            name="endTime"
            label="结束时间"
            rules={[{ required: true, message: '请选择结束时间' }]}
          >
            <Input type="datetime-local" placeholder="请选择结束时间" />
          </Form.Item>
          <Form.Item
            name="salaryStandard"
            label="薪资标准"
            rules={[{ required: true, message: '请输入薪资标准' }]}
          >
            <Input type="number" placeholder="请输入薪资标准" />
          </Form.Item>
          <Form.Item
            name="remark"
            label="备注"
          >
            <Input.TextArea placeholder="请输入备注信息" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 地块任务弹窗 */}
      <Modal
        title={`已下达规划任务列表`}
        open={showPlotTasks}
        onCancel={() => setShowPlotTasks(false)}
        onOk={() => setShowPlotTasks(false)}
        width={800}
      >
        <div style={{ marginBottom: 20 }}>
          <h3>地块信息</h3>
          <Descriptions column={2}>
            <Descriptions.Item label="地块名称">{selectedPlot?.plotName}</Descriptions.Item>
            <Descriptions.Item label="水果类型">{selectedPlot?.fruitType}</Descriptions.Item>
            <Descriptions.Item label="面积">{selectedPlot?.area}</Descriptions.Item>
            <Descriptions.Item label="可采摘量">{selectedPlot?.pickableWeight} kg</Descriptions.Item>
          </Descriptions>
        </div>
        
        <div>
          <h3>规划任务</h3>
          {selectedPlotTasks.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f5f5f5' }}>
                    <th style={{ padding: '8px', border: '1px solid #ddd' }}>任务ID</th>
                    <th style={{ padding: '8px', border: '1px solid #ddd' }}>任务名称</th>
                    <th style={{ padding: '8px', border: '1px solid #ddd' }}>开始时间</th>
                    <th style={{ padding: '8px', border: '1px solid #ddd' }}>结束时间</th>
                    <th style={{ padding: '8px', border: '1px solid #ddd' }}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedPlotTasks.map((task) => (
                    <tr key={task.taskId}>
                      <td style={{ padding: '8px', border: '1px solid #ddd' }}>{task.taskId}</td>
                      <td style={{ padding: '8px', border: '1px solid #ddd' }}>{task.taskName}</td>
                      <td style={{ padding: '8px', border: '1px solid #ddd' }}>{task.startTime}</td>
                      <td style={{ padding: '8px', border: '1px solid #ddd' }}>{task.endTime}</td>
                      <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                        <Button type="link" icon={<EditOutlined />} onClick={() => {
                          setCurrentTask(task);
                          setShowPlotTasks(false);
                          setAssignModalVisible(true);
                        }}>分配资源</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <p>暂无已下达的规划任务</p>
              <Button type="primary" onClick={() => {
                setShowPlotTasks(false);
                message.info('请先在系统中创建并下达规划任务');
              }}>了解详情</Button>
            </div>
          )}
        </div>
      </Modal>



      {/* 编辑任务弹窗 */}
      <Modal
        title="编辑采摘任务"
        open={editTaskModalVisible}
        onCancel={() => setEditTaskModalVisible(false)}
        width={800}
        footer={[
          <Button key="cancel" onClick={() => setEditTaskModalVisible(false)}>
            取消
          </Button>,
          <Button key="submit" type="primary" onClick={() => {
            formRef.current?.submit();
          }}>
            确定
          </Button>,
        ]}
      >
        <Form
          ref={formRef}
          layout="vertical"
          onFinish={handleSubmitTaskEdit}
          initialValues={currentHarvestingTask}
        >
          <Form.Item
            name="harvestArea"
            label="采摘区域"
            rules={[{ required: true, message: '请输入采摘区域' }]}
          >
            <Input placeholder="请输入采摘区域" />
          </Form.Item>
          <Form.Item
            name="harvestRoute"
            label="采摘路线"
          >
            <Input placeholder="请输入采摘路线" />
          </Form.Item>
          <Form.Item
            name="startTime"
            label="开始时间"
            rules={[{ required: true, message: '请选择开始时间' }]}
          >
            <Input type="datetime-local" placeholder="请选择开始时间" />
          </Form.Item>
          <Form.Item
            name="endTime"
            label="结束时间"
            rules={[{ required: true, message: '请选择结束时间' }]}
          >
            <Input type="datetime-local" placeholder="请选择结束时间" />
          </Form.Item>
          <Form.Item
            name="droneId"
            label="无人机"
          >
            <Select 
              placeholder="请选择无人机（可选）"
              allowClear
              options={[
                { value: '', label: '无' },
                ...drones
              ]}
            />
          </Form.Item>
          <Form.Item
            name="operatorId"
            label="操作员ID"
            rules={[{ required: true, message: '请输入操作员ID' }]}
          >
            <Input placeholder="请输入操作员ID" />
          </Form.Item>
          <Form.Item
            name="salaryStandard"
            label="薪资标准"
            rules={[{ required: true, message: '请输入薪资标准' }]}
          >
            <Input type="number" placeholder="请输入薪资标准" />
          </Form.Item>
          <Form.Item
            name="laborFee"
            label="劳务费"
          >
            <Input type="number" placeholder="请输入劳务费" />
          </Form.Item>
          <Form.Item
            name="taskStatus"
            label="任务状态"
            rules={[{ required: true, message: '请选择任务状态' }]}
          >
            <Select placeholder="请选择任务状态">
              <Select.Option value="待执行">待执行</Select.Option>
              <Select.Option value="进行中">进行中</Select.Option>
              <Select.Option value="已完成">已完成</Select.Option>
              <Select.Option value="已取消">已取消</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="remark"
            label="备注"
          >
            <Input.TextArea placeholder="请输入备注信息" />
          </Form.Item>
        </Form>
      </Modal>
      
      {/* 排班编辑弹窗 */}
      <Modal
        title={currentSchedule ? "编辑排班" : "新增排班"}
        open={scheduleModalVisible}
        onCancel={() => setScheduleModalVisible(false)}
        width={800}
        footer={[
          <Button key="cancel" onClick={() => setScheduleModalVisible(false)}>
            取消
          </Button>,
          <Button key="submit" type="primary" onClick={() => {
            formRef.current?.submit();
          }}>
            确定
          </Button>,
        ]}
      >
        <Form
          ref={formRef}
          layout="vertical"
          onFinish={handleSubmitSchedule}
          onValuesChange={(changedValues, allValues) => {
            if (changedValues.taskId) {
              const task = tasks.find(t => t.taskId === changedValues.taskId);
              if (task) {
                const plotId = task.plotId;
                if (plotId) {
                  formRef.current?.setFieldsValue({ plotId });
                }
              }
            }
          }}
        >
          <Form.Item
            name="planId"
            label="规划ID"
            rules={[{ required: true, message: '请输入规划ID' }]}
          >
            <Input placeholder="请输入规划ID" />
          </Form.Item>
          <Form.Item
            name="date"
            label="日期"
            rules={[{ required: true, message: '请选择日期' }]}
          >
            <Input type="date" placeholder="请选择日期" />
          </Form.Item>
          <Form.Item
            name="startTime"
            label="开始时间"
            rules={[{ required: true, message: '请选择开始时间' }]}
          >
            <Input type="time" placeholder="请选择开始时间" />
          </Form.Item>
          <Form.Item
            name="endTime"
            label="结束时间"
            rules={[{ required: true, message: '请选择结束时间' }]}
          >
            <Input type="time" placeholder="请选择结束时间" />
          </Form.Item>
          <Form.Item
            name="routeNo"
            label="路线/批次号"
          >
            <Input placeholder="请输入路线或批次号（可选）" />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select placeholder="请选择状态">
              <Option value="待确认">待确认</Option>
              <Option value="已确认">已确认</Option>
              <Option value="已拒绝">已拒绝</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="taskId"
            label="关联任务"
          >
            <Select placeholder="请选择关联任务（可选）" allowClear>
              {harvestingTasks.map(task => (
                <Option key={task.taskId} value={task.taskId}>{task.taskId}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="plotId"
            label="关联地块"
          >
            <Select placeholder="请选择关联地块（可选）" allowClear>
              {landPlots.map(plot => (
                <Option key={plot.plotId} value={plot.plotId}>{plot.plotName}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="remark"
            label="备注"
          >
            <Input.TextArea placeholder="请输入备注信息" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ResourceDispatchTasks;