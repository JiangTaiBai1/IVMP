import React, { useState, useEffect, useRef } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Space,
  Typography,
  message,
  Modal,
  Form,
  DatePicker,
  InputNumber,
  Select,
  Statistic,
  Tabs,
  Table,
  Radio,
  Input,
  Tag,
  Progress,
  List,
  Drawer,
} from 'antd';
import {
  FileTextOutlined,
  CheckCircleOutlined,
  AppleOutlined,
  DollarOutlined,
  DownloadOutlined,
  BarChartOutlined,
  PieChartOutlined,
  AuditOutlined,
  EyeOutlined,
  DeleteOutlined,
  ReloadOutlined,
  UserOutlined,
  PauseCircleOutlined,
  UploadOutlined
} from '@ant-design/icons';
import ProForm, { ProFormDatePicker, ProFormDigit, ProFormText, ProFormSelect, ProFormTextArea, ProFormSlider } from '@ant-design/pro-form';
import ProTable, { ProColumns, ActionType } from '@ant-design/pro-table';
import dayjs from 'dayjs';

import harvestingApi from '@/services/xm/harvestingApi';
import { exportData } from '@/utils/exportUtils';

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

// 全局样式
const globalStyle = `
  .harvest-report-page {
    padding: 24px;
    background: linear-gradient(135deg, #f8fafc 0%, #f0f9ff 100%);
    min-height: 100vh;
  }
  .page-header {
    margin-bottom: 24px;
    padding: 20px 24px;
    background: white;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  }
  .page-header h2 {
    font-size: 22px;
    font-weight: 700;
    color: #1e293b;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .page-header p {
    color: #64748b;
    font-size: 14px;
    margin: 0;
  }
  .card-hover {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    border: none;
  }
  .card-hover:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
  }
  .stat-card {
    border-radius: 16px;
    color: white;
    overflow: hidden;
    position: relative;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .stat-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
  }
  .stat-card .ant-statistic-title {
    color: rgba(255, 255, 255, 0.9);
    font-size: 14px;
    font-weight: 500;
  }
  .stat-card .ant-statistic-content {
    color: white;
    font-size: 28px;
    font-weight: 700;
  }
  .stat-card .ant-statistic-content-prefix {
    margin-right: 8px;
    font-size: 20px;
  }
  .btn-primary {
    background: #1890ff;
    border: none;
    box-shadow: 0 2px 8px rgba(24, 144, 255, 0.3);
    transition: all 0.3s ease;
  }
  .btn-primary:hover {
    background: #40a9ff;
    box-shadow: 0 4px 12px rgba(24, 144, 255, 0.4);
  }
  .btn-secondary {
    border-color: #1890ff;
    color: #1890ff;
    transition: all 0.3s ease;
  }
  .btn-secondary:hover {
    background: #e6f7ff;
  }
  .form-container {
    background: white;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    margin-bottom: 20px;
  }
  .modal-title {
    display: flex;
    align-items: center;
    font-size: 16px;
    font-weight: 600;
    color: #333;
  }
  .stat-icon-bg {
    position: absolute;
    right: -15px;
    top: -15px;
    width: 80px;
    height: 80px;
    border-radius: 50%;
    opacity: 0.15;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .stat-icon-bg .anticon {
    font-size: 40px;
    color: white;
  }
  .harvesting-table {
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    overflow: hidden;
  }
  .harvesting-table .ant-table-thead > tr > th {
    background: #fafafa;
    font-weight: 600;
    font-size: 14px;
  }
  .harvesting-table .ant-table-tbody > tr:hover {
    background: #f5f5f5;
  }
  .harvesting-history-tag {
    border-radius: 4px;
    font-size: 12px;
    padding: 2px 8px;
  }
  .harvesting-history-button {
    margin-right: 8px;
    font-size: 12px;
  }
  .harvesting-history-stats-card {
    border-radius: 8px;
    border: 1px solid #e8e8e8;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }
  .harvesting-history-modal {
    border-radius: 8px;
  }
  .harvesting-history-drawer {
    border-radius: 8px 0 0 8px;
  }
  .harvesting-history-header {
    margin-bottom: 20px;
    padding-bottom: 12px;
    border-bottom: 1px solid #e8e8e8;
  }
  .harvesting-history-header h1 {
    font-size: 18px;
    font-weight: 600;
    color: #333;
    margin-bottom: 4px;
  }
  .harvesting-history-header p {
    color: #666;
    font-size: 14px;
    margin: 0;
  }
  .harvesting-history-charts {
    margin-bottom: 20px;
  }
  .harvesting-history-table {
    margin-bottom: 20px;
  }
  .tabs-container {
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    padding: 20px;
  }
  .chart-card {
    height: 300px;
  }
`;

// 采摘计划接口（对应XM_API.md中定义的/xm/plan接口）
interface HarvestingPlan {
  // 日报表核心字段
  reportId: string;
  planId: string;
  reportDate?: string;
  plotId?: string;
  plotName?: string;
  totalQuantity?: number;
  badQuantity?: number;
  reportUserId?: string;
  reportTime?: string;
  remark?: string;
  createTime?: string;
  updateTime?: string;
  // 兼容字段
  planName?: string;
  taskId?: string;
  taskName?: string;
  planDate?: string;
  startTime?: string;
  endTime?: string;
  estimatedQuantity?: number;
  actualQuantity?: number;
  planStatus?: string;
  progressStatus?: string;
  progressQuantity?: number;
  recordTime?: string;
  userName?: string;
  // 完整数据字段
  schedules?: any[];
  teams?: any[];
  landPlots?: any[];
  progressRecords?: any[];
  dailyReports?: any[];
}

// 采摘员阶段明细接口
interface PickerStageDetail {
  area: string;
  picker: string;
  quantity: number;
  badQuantity: number;
  issues: string;
  plot?: string;
  team?: string;
  reportTime?: string;
  remark?: string;
}

const HarvestReportPage: React.FC = () => {
  // 状态管理
  const [activeTab, setActiveTab] = useState('report'); // report, export, history
  const [reportDate, setReportDate] = useState(dayjs());
  const [reportPeriod, setReportPeriod] = useState('noon'); // noon, evening
  const [submitting, setSubmitting] = useState(false);
  const [dailyReportModalVisible, setDailyReportModalVisible] = useState(false);
  const [planList, setPlanList] = useState<HarvestingPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [reports, setReports] = useState<HarvestingPlan[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [detailDrawerVisible, setDetailDrawerVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<HarvestingPlan | null>(null);
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportFormat, setExportFormat] = useState<'excel' | 'csv' | 'pdf'>('excel');
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [reviewRecord, setReviewRecord] = useState<HarvestingPlan | null>(null);
  const [reviewTab, setReviewTab] = useState('summary');
  const [addReportModalVisible, setAddReportModalVisible] = useState(false);
  const [addReportForm] = Form.useForm();
  const [teams, setTeams] = useState<any[]>([]);
  const [landPlots, setLandPlots] = useState<any[]>([]);
  const [planLoading, setPlanLoading] = useState(false);
  const [reportUsers, setReportUsers] = useState<any[]>([]);
  // 规划下的所有人员
  const [planUsers, setPlanUsers] = useState<any[]>([]);
  // 当日状态数据
  const [noonReports, setNoonReports] = useState(0);
  const [eveningReports, setEveningReports] = useState(0);
  const [totalReports, setTotalReports] = useState(0);
  
  // 表单引用
  const [dailyReportForm] = Form.useForm();
  const [reviewForm] = ProForm.useForm();
  const actionRef = useRef<ActionType>();
  
  // 统计数据
  const [stats, setStats] = useState({
    total: 0,
    picking: 0,
    completed: 0,
    totalQuantity: 0,
  });
  
  // 采摘员阶段明细数据
  const [pickerDetails, setPickerDetails] = useState<PickerStageDetail[]>([

  ]);
  

  
  // 复盘分析相关状态
  const [reviewData, setReviewData] = useState({
    totalTasks: 0,
    completedTasks: 0,
    totalQuantity: 0,
    avgEfficiency: 0,
    issues: [
      { type: '资源分配', desc: '部分区域人手不足', severity: 'medium' },
      { type: '设备管理', desc: '采摘工具损坏率较高', severity: 'high' },
      { type: '流程优化', desc: '分果环节效率低下', severity: 'medium' },
    ],
    improvements: [
      { area: '资源管理', suggestion: '建立更合理的人员分配机制' },
      { area: '设备维护', suggestion: '定期检查和维护采摘工具' },
      { area: '流程优化', suggestion: '引入自动化分果设备' },
    ],
  });

  // 员工列表状态
  const [userList, setUserList] = useState<any[]>([]);

  // 加载规划列表和员工列表
  useEffect(() => {
    const loadData = async () => {
      // 加载规划列表
      setLoading(true);
      try {
        // 先获取规划列表
        const planListData = await harvestingApi.getPlanList({
          pageNum: 1,
          pageSize: 100,
        });
        
        // 兼容两种数据格式：
        // 1. 标准格式: {code: 200, data: {rows: [...], total: 18}}
        // 2. 直接格式: {list: [...], total: 18}
        let plans: any[] = [];
        
        if (planListData.code === 200 && planListData.data) {
          // 标准格式
          plans = planListData.data.rows || planListData.data.list || [];
        } else if (planListData.list) {
          // 直接格式
          plans = planListData.list;
        } else if (Array.isArray(planListData)) {
          // 直接是数组
          plans = planListData;
        }
        
        // 设置规划列表
        setPlanList(plans.map((plan: any) => ({
          planId: plan.planId,
          planName: plan.demandContent || plan.planName || '未命名计划',
          taskId: plan.taskId,
          taskName: plan.taskName || '未命名任务',
        })));
        
        // 按照历史记录页面的方式获取数据
        if (plans.length > 0) {
          // 步骤2: 并行获取所有规划的完整信息（包含日报）
          const allReports: any[] = [];
          const userSet = new Set<any>();
          
          // 使用 Promise.all 并行请求，提高性能
          // 限制并发数量为5个，避免过多并发请求
          const batchSize = 5;
          for (let i = 0; i < plans.length; i += batchSize) {
            const batch = plans.slice(i, i + batchSize);
            const batchPromises = batch.map(async (plan) => {
              try {
                const planId = plan.planId;
                if (!planId) return [];
                
                const fullData = await harvestingApi.getPlanFull(planId);
                
                // 响应拦截器已经解包了数据，fullData 直接就是 {plan, dailyReports, ...}
                if (fullData && fullData.plan) {
                  const dailyReports = fullData.dailyReports || [];
                  
                  // 提取上报人信息
                  dailyReports.forEach((report: any) => {
                    const reportUserId = report.reportUserId;
                    const reportUserName = report.reportUserName || report.userName;
                    if (reportUserId) {
                      userSet.add({
                        userId: reportUserId,
                        userName: reportUserName || reportUserId,
                      });
                    }
                  });
                  
                  // 将每个日报转换为表格数据
                  return dailyReports.map((report: any) => {
                    // 处理日期字段，确保格式正确
                    let reportDate = report.reportDate;
                    if (reportDate && typeof reportDate === 'string') {
                      // 尝试解析日期，确保格式正确
                      const date = new Date(reportDate);
                      if (!isNaN(date.getTime())) {
                        reportDate = date.toISOString().split('T')[0]; // 转换为 YYYY-MM-DD 格式
                      } else {
                        reportDate = null;
                      }
                    }
                    
                    return {
                      // 日报核心字段
                      reportId: report.reportId,
                      planId: report.planId,
                      reportDate: reportDate,
                      teamId: report.teamId,
                      teamName: report.teamName,
                      plotId: report.plotId,
                      plotName: report.plotName,
                      totalQuantity: report.totalQuantity || 0,
                      badQuantity: report.badQuantity || 0,
                      reportUserId: report.reportUserId,
                      userName: report.reportUserName || report.userName,
                      reportTime: report.reportTime,
                      remark: report.remark,
                      createTime: report.createTime,
                      updateTime: report.updateTime,
                      // 规划相关信息
                      planStatus: fullData.plan?.planStatus,
                      planCreateTime: fullData.plan?.planCreateTime,
                      demandContent: fullData.plan?.demandContent,
                      // 兼容字段
                      progressStatus: '已完成',
                      progressQuantity: report.totalQuantity || 0,
                      recordTime: report.reportTime,
                    };
                  });
                }
              } catch (error) {
                console.error(`获取规划 ${plan.planId} 的日报失败:`, error);
              }
              return [];
            });
            
            const batchResults = await Promise.all(batchPromises);
            batchResults.forEach(reports => {
              allReports.push(...reports);
            });
          }
          
          // 转换用户集合为数组
          const formattedUsers = Array.from(userSet).map(user => user);
          setUserList(formattedUsers);
          
          // 自动加载所有采摘员数据
          await loadAllReporters();
        }
      } catch (error) {
        console.error('获取规划数据失败:', error);
        message.error('获取规划数据失败');
      } finally {
        setLoading(false);
      }


    };

    loadData();
  }, []);



  // 加载报表数据
  useEffect(() => {
    const fetchReports = async () => {
      try {
        // 直接使用日报列表接口获取所有日报数据
        const reportListResponse = await harvestingApi.getDailyReportList({
          pageNum: 1,
          pageSize: 100,
        });
        
        
        
        // 兼容多种数据格式
        let reports: any[] = [];
        
        if (reportListResponse.code === 200 && reportListResponse.data) {
          // 标准格式
          reports = reportListResponse.data.rows || reportListResponse.data.list || [];
        } else if (reportListResponse.list) {
          // 直接格式
          reports = reportListResponse.list;
        } else if (Array.isArray(reportListResponse)) {
          // 直接是数组
          reports = reportListResponse;
        }
        
        // 获取用户列表，用于匹配用户名
        let userMap = new Map<string, string>();
        try {
          const userListResponse = await harvestingApi.getUserListDetail();
          let users: any[] = [];
          
          if (userListResponse.code === 200 && userListResponse.data) {
            users = userListResponse.data.rows || userListResponse.data.list || [];
          } else if (userListResponse.list) {
            users = userListResponse.list;
          } else if (Array.isArray(userListResponse)) {
            users = userListResponse;
          }
          
          // 创建用户ID到姓名的映射
          users.forEach(user => {
            const userId = user.userId || user.userId || user.id;
            const userName = user.userName || user.userName || user.name || user.realName || user.realName;
            if (userId && userName) {
              userMap.set(userId, userName);
            }
          });
        } catch (error) {
          console.error('获取员工列表失败:', error);
        }
        
        // 转换日报数据格式
          const formattedReports = reports.map((report: any) => {
            const reportUserId = report.reportUserId;
            let userName = report.reportUserName || report.userName;
            
            // 如果没有用户名，从用户映射中查找
            if (!userName && reportUserId) {
              userName = userMap.get(reportUserId) || reportUserId;
            }
            
            // 处理日期字段，确保格式正确
            let reportDate = '-';
            
            // 1. 首先尝试从报告日期字段获取
            if (report.reportDate) {
              const date = dayjs(report.reportDate);
              if (date.isValid()) {
                reportDate = date.format('YYYY-MM-DD');
              }
            }
            
            // 3. 如果没有找到日期，尝试从上报时间中提取
            if (reportDate === '-') {
              const timeValue = report.reportTime || report.recordTime;
              if (timeValue) {
                const date = dayjs(timeValue);
                if (date.isValid()) {
                  reportDate = date.format('YYYY-MM-DD');
                } else {
                  // 尝试直接从字符串中提取日期
                  const timeStr = String(timeValue);
                  const dateMatch = timeStr.match(/(\d{4}-\d{2}-\d{2})/);
                  if (dateMatch && dateMatch[1]) {
                    reportDate = dateMatch[1];
                  }
                }
              }
            }
            
            // 4. 如果仍然没有找到日期，尝试从创建时间中提取
            if (reportDate === '-') {
              const createTime = report.createTime;
              if (createTime) {
                const date = dayjs(createTime);
                if (date.isValid()) {
                  reportDate = date.format('YYYY-MM-DD');
                }
              }
            }
            
            // 处理上报时间字段，确保格式正确
            let reportTime = report.reportTime || report.createTime || report.updateTime;
            if (reportTime) {
              const time = dayjs(reportTime);
              if (time.isValid()) {
                reportTime = time.format('YYYY-MM-DD HH:mm');
              } else {
                reportTime = String(reportTime);
              }
            } else {
              reportTime = '-';
            }
            
            return {
              // 日报核心字段
              reportId: report.reportId,
              planId: report.planId,
              planName: report.planName || '未命名规划',
              reportDate: reportDate,
              teamId: report.teamId,
              teamName: report.teamName,
              plotId: report.plotId,
              plotName: report.plotName,
              totalQuantity: report.totalQuantity || 0,
              badQuantity: report.badQuantity || 0,
              reportUserId: reportUserId,
              userName: userName,
              reportTime: reportTime,
              remark: report.remark,
              createTime: report.createTime,
              updateTime: report.updateTime,
              // 兼容字段
              progressStatus: '已完成',
              progressQuantity: report.totalQuantity || 0,
              recordTime: reportTime,
            };
          });
        
        setReports(formattedReports);
      } catch (error) {
        message.error('获取报表数据失败');
      }
    };

    fetchReports();
  }, []);



  // 打开日报提交
  const handleOpenDailyReport = () => {
    dailyReportForm.resetFields();
    dailyReportForm.setFieldsValue({
      reportDate: dayjs(),
    });
    setDailyReportModalVisible(true);
  };

  // 打开新增日报模态框
  const handleOpenAddReport = async () => {
    addReportForm.resetFields();
    addReportForm.setFieldsValue({
      reportDate: dayjs(),
      totalQuantity: 0,
      badQuantity: 0,
    });
    setTeams([]);
    setLandPlots([]);
    
    // 获取采摘规划列表（只获取状态为"已完成"的规划）
    try {
      const planListData = await harvestingApi.getPlanList({
        pageNum: 1,
        pageSize: 100,
      });
      
      const plans = planListData.list || planListData.rows || [];
      // 只保留状态为"已完成"的规划
      const completedPlans = plans.filter((plan: any) => {
        const status = plan.planStatus || '';
        return status === '已完成';
      });
      
      setPlanList(completedPlans);
    } catch (error) {
      console.error('获取规划列表失败:', error);
      message.warning('获取规划列表失败');
    }
    
    setAddReportModalVisible(true);
  };

  // 加载所有采摘任务下的上报人
  const loadAllReporters = async () => {
    setPlanLoading(true);
    try {
      // 获取所有采摘任务列表
      const taskListResponse = await harvestingApi.getHarvestingList({
        pageNum: 1,
        pageSize: 100,
      });
      
      // 兼容多种数据格式
      let tasks: any[] = [];
      if (taskListResponse.code === 200 && taskListResponse.data) {
        tasks = taskListResponse.data.rows || taskListResponse.data.list || [];
      } else if (taskListResponse.list) {
        tasks = taskListResponse.list;
      } else if (Array.isArray(taskListResponse)) {
        tasks = taskListResponse;
      }
      
      // 过滤出状态为执行中和待执行的任务
      const filteredTasks = tasks.filter((task) => {
        const status = task.taskStatus || task.status || '';
        return status === '执行中' || status === '待执行';
      });
      
      if (filteredTasks.length === 0) {
        message.info('暂无执行中或待执行的采摘任务数据');
        setPickerDetails([]);
        return;
      }
      
      // 提取所有采摘任务中的操作员
      const allPickers = new Set<any>();
      const userIds = new Set<string>();
      
      console.log('Processing tasks:', filteredTasks);
      
      filteredTasks.forEach((task) => {
        const operatorId = task.operatorId || task.operatorId;
        const taskId = task.taskId || task.taskId;
        const planId = task.planId || task.planId;
        const harvestArea = task.harvestArea || task.harvestArea || '未知区域'; // 提取采摘区域
        
        console.log('Task details:', {
          operatorId,
          taskId,
          planId,
          harvestArea,
          task
        });
        
        // 只处理操作员
        if (operatorId && taskId) {
          userIds.add(operatorId);
          // 尝试从任务中获取操作员姓名，如果没有则使用ID
          const operatorName = task.operatorName || task.userName || task.username || task.name || operatorId;
          allPickers.add({
            userId: operatorId,
            userName: operatorName,
            source: '操作员',
            planId: planId,
            taskId: taskId,
            harvestArea: harvestArea // 添加采摘区域
          });
        }
      });
      
      console.log('Extracted pickers:', Array.from(allPickers));
      console.log('Extracted userIds:', Array.from(userIds));
      
      // 尝试从员工列表API获取姓名
      if (userIds.size > 0) {
        try {
          const userListResponse = await harvestingApi.getUserListDetail();
          console.log('员工列表API响应:', userListResponse);
          let users: any[] = [];
          
          if (userListResponse.code === 200 && userListResponse.data) {
            users = userListResponse.data.rows || userListResponse.data.list || [];
          } else if (userListResponse.list) {
            users = userListResponse.list;
          } else if (Array.isArray(userListResponse)) {
            users = userListResponse;
          }
          
          console.log('获取到的员工列表:', users);
          
          // 创建用户ID到姓名的映射
          const userMap = new Map<string, string>();
          users.forEach(user => {
            console.log('员工数据:', user);
            const userId = user.userId || user.userId || user.id;
            const userName = user.userName || user.userName || user.name || user.realName || user.realName;
            if (userId && userName) {
              userMap.set(userId, userName);
              console.log(`映射用户ID ${userId} 到姓名 ${userName}`);
            }
          });
          
          console.log('用户ID到姓名的映射:', Array.from(userMap.entries()));
          
          // 更新上报人姓名
          const updatedPickers = Array.from(allPickers).map(picker => {
            const userName = userMap.get(picker.userId);
            return {
              ...picker,
              userName: userName || picker.userId
            };
          });
          
          setPlanUsers(updatedPickers);
          
          // 更新上报人阶段明细数据
          const updatedPickerDetails = updatedPickers.map((picker, index) => ({
            area: picker.harvestArea || `区域${index + 1}`,
            picker: picker.userName,
            quantity: 0,
            badQuantity: 0,
            issues: '',
            plot: '未知地块', // 从任务中提取地块信息
            team: '未知班组', // 从任务中提取班组信息
            reportTime: dayjs().format('YYYY-MM-DD HH:mm'),
            remark: `来自${picker.source}，任务ID: ${picker.taskId}`,
            userId: picker.userId,
            taskId: picker.taskId,
            planId: picker.planId
          }));
          
          console.log('updatedPickers:', updatedPickers);
          console.log('updatedPickerDetails:', updatedPickerDetails);
          
          setPickerDetails(updatedPickerDetails);
          
          console.log('获取到的所有采摘任务:', filteredTasks);
          console.log('获取到的所有上报人:', updatedPickers);
          console.log('更新后的上报人明细数据:', updatedPickerDetails);
          
          // 显示调试信息
          message.info(`获取到 ${filteredTasks.length} 个执行中或待执行的采摘任务, ${updatedPickers.length} 个上报人`);
        } catch (error) {
          console.error('获取员工列表失败:', error);
          // 如果获取员工列表失败，使用原始数据
          const formattedPickers = Array.from(allPickers).map(picker => ({
            ...picker,
            userName: picker.userName || picker.userId
          }));
          
          setPlanUsers(formattedPickers);
          
          // 更新上报人阶段明细数据
          const updatedPickerDetails = formattedPickers.map((picker, index) => ({
            area: picker.harvestArea || `区域${index + 1}`,
            picker: picker.userName,
            quantity: 0,
            badQuantity: 0,
            issues: '',
            plot: '未知地块', // 从任务中提取地块信息
            team: '未知班组', // 从任务中提取班组信息
            reportTime: dayjs().format('YYYY-MM-DD HH:mm'),
            remark: `来自${picker.source}，任务ID: ${picker.taskId}`,
            userId: picker.userId,
            taskId: picker.taskId,
            planId: picker.planId
          }));
          
          setPickerDetails(updatedPickerDetails);
          
          // 显示调试信息
          message.info(`获取到 ${filteredTasks.length} 个执行中或待执行的采摘任务, ${formattedPickers.length} 个上报人`);
        }
      } else {
        const formattedPickers = Array.from(allPickers);
        setPlanUsers(formattedPickers);
        
        // 更新上报人阶段明细数据
        const updatedPickerDetails = formattedPickers.map((picker, index) => ({
          area: picker.harvestArea || `区域${index + 1}`,
          picker: picker.userName || picker.userId,
          quantity: 0,
          badQuantity: 0,
          issues: '',
          plot: '未知地块', // 从任务中提取地块信息
          team: '未知班组', // 从任务中提取班组信息
          reportTime: dayjs().format('YYYY-MM-DD HH:mm'),
          remark: `来自${picker.source}，任务ID: ${picker.taskId}`,
          userId: picker.userId,
          taskId: picker.taskId,
          planId: picker.planId
        }));
        
        setPickerDetails(updatedPickerDetails);
        
        // 显示调试信息
          message.info(`获取到 ${filteredTasks.length} 个执行中或待执行的采摘任务, ${formattedPickers.length} 个上报人`);
      }
    } catch (error) {
      console.error('获取上报人数据失败:', error);
      message.error('获取上报人数据失败');
      setPickerDetails([]);
    } finally {
      setPlanLoading(false);
    }
  };

  // 提交日报
  const handleSubmitDailyReport = async (values: any) => {
    try {
      setSubmitting(true);
      
      if (!values.planId) {
        message.error('请选择采摘计划');
        return;
      }

      // 先获取规划完整信息以获取班组和地块
      const fullData = await harvestingApi.getPlanFull(values.planId);
      
      // 构建日报数据，确保与数据库字段匹配 (xm_daily_report 表)
      let reportDate = '';
      if (values.reportDate && typeof values.reportDate.format === 'function') {
        reportDate = values.reportDate.format('YYYY-MM-DD');
      } else if (values.reportDate) {
        // 如果是字符串或其他格式，尝试转换
        reportDate = dayjs(values.reportDate).format('YYYY-MM-DD');
      }
      
      // 构建日报数据，使用真实后端API
      // 生成REP001格式的日报ID
      const reportId = `REP${String(reports.length + 1).padStart(3, '0')}`;
      const currentTime = dayjs().format('YYYY-MM-DD HH:mm:ss');
      
      // 获取当前选中的上报人信息
      console.log('Form values:', values);
      console.log('Plan users:', planUsers);
      
      // 直接使用values.userId作为上报人ID
      const reportUserId = values.userId || 'CZY001';
      console.log('Values userId:', values.userId);
      console.log('Report user ID:', reportUserId);
      
      // 尝试从planUsers中查找对应的姓名
      const selectedPicker = planUsers.find(user => 
        user.userId === reportUserId
      );
      
      console.log('Selected picker:', selectedPicker);
      
      // 如果找到了，使用planUsers中的姓名，否则使用手动映射
      let reportUserName = selectedPicker?.userName;
      if (!reportUserName) {
        const manualUserMap: Record<string, string> = {
          'CZY001': '王强',
          'CZY002': '赵敏',
          'CZY003': '李华',
          'CZY421': '王大',
          'DBG001': '张伟',
          'SJ001': '刘洋',
          'SJ003': '张三',
          'SJ004': '李四',
          'FGC001': '陈静',
          'BYG002': '王五'
        };
        reportUserName = manualUserMap[reportUserId] || reportUserId;
      }
      
      console.log('Report user info:', { reportUserId, reportUserName });
      
      const reportData = {
        reportId: reportId,
        planId: values.planId,
        reportDate: reportDate,
        teamId: fullData?.plan?.teamId || fullData?.teams?.[0]?.teamId || 'TEAM001', // 使用默认班组ID，避免外键约束错误
        teamName: fullData?.plan?.teamName || fullData?.teams?.[0]?.teamName || '默认班组',
        plotId: fullData?.plan?.plotId || fullData?.landPlots?.[0]?.plotId || 'PLOT001', // 使用默认地块ID，避免外键约束错误
        plotName: fullData?.plan?.plotName || fullData?.landPlots?.[0]?.plotName || '默认地块',
        totalQuantity: values.totalQuantity || 0,
        badQuantity: values.badQuantity || 0,
        reportUserId: reportUserId, // 使用选中的上报人ID
        reportUserName: reportUserName, // 使用选中的上报人姓名
        reportTime: currentTime,
        remark: values.remark || '无备注',
      };
      
      console.log('提交日报数据:', reportData);
      
      // 使用真实后端API创建日报
      const response = await harvestingApi.createDailyReport(reportData);
      
      message.success('日报提交成功');
      setDailyReportModalVisible(false);
      dailyReportForm.resetFields();
      
      // 重新加载报表数据，确保显示最新的日报
      const fetchReports = async () => {
        try {
          const reportListResponse = await harvestingApi.getDailyReportList({
            pageNum: 1,
            pageSize: 100,
          });
          
          // 兼容多种数据格式
          let reports: any[] = [];
          
          if (reportListResponse.code === 200 && reportListResponse.data) {
            reports = reportListResponse.data.rows || reportListResponse.data.list || [];
          } else if (reportListResponse.list) {
            reports = reportListResponse.list;
          } else if (Array.isArray(reportListResponse)) {
            reports = reportListResponse;
          }
          
          // 获取用户列表，用于匹配用户名
          let userMap = new Map<string, string>();
          try {
            const userListResponse = await harvestingApi.getUserListDetail();
            console.log('员工列表API响应:', userListResponse);
            let users: any[] = [];
            
            if (userListResponse.code === 200 && userListResponse.data) {
              users = userListResponse.data.rows || userListResponse.data.list || [];
            } else if (userListResponse.list) {
              users = userListResponse.list;
            } else if (Array.isArray(userListResponse)) {
              users = userListResponse;
            }
            
            console.log('获取到的员工列表:', users);
            
            // 创建用户ID到姓名的映射
            users.forEach(user => {
              console.log('员工数据:', user);
              const userId = user.userId || user.userId || user.id;
              const userName = user.userName || user.userName || user.name || user.realName || user.realName;
              if (userId && userName) {
                userMap.set(userId, userName);
                console.log(`映射用户ID ${userId} 到姓名 ${userName}`);
              }
            });
            
            console.log('用户ID到姓名的映射:', Array.from(userMap.entries()));
          } catch (error) {
            console.error('获取员工列表失败:', error);
          }
          
          // 转换日报数据格式
          const formattedReports = reports.map((report: any) => {
            const reportUserId = report.reportUserId;
            let userName = report.reportUserName || report.userName;
            
            // 如果没有用户名，从用户映射中查找
            if (!userName && reportUserId) {
              userName = userMap.get(reportUserId) || reportUserId;
            }
            
            return {
              reportId: report.reportId,
              planId: report.planId,
              taskId: report.taskId,
              planName: report.planName || '未命名规划',
              reportDate: report.reportDate,
              teamId: report.teamId,
              teamName: report.teamName,
              plotId: report.plotId,
              plotName: report.plotName,
              totalQuantity: report.totalQuantity || 0,
              badQuantity: report.badQuantity || 0,
              reportUserId: reportUserId,
              userName: userName,
              reportTime: report.reportTime,
              remark: report.remark,
              createTime: report.createTime,
              updateTime: report.updateTime,
              progressStatus: '已完成',
              progressQuantity: report.totalQuantity || 0,
              recordTime: report.reportTime,
            };
          });
          
          setReports(formattedReports);
        } catch (error) {
          console.error('获取报表数据失败:', error);
        }
      };
      
      // 调用重新加载函数
      await fetchReports();
      
      // 刷新表格
      actionRef.current?.reload();
      
      // 更新当日状态数据
      if (reportPeriod === 'noon') {
        setNoonReports(prev => prev + 1);
      } else {
        setEveningReports(prev => prev + 1);
      }
      setTotalReports(prev => prev + 1);
    } catch (error) {
      console.error('提交日报失败:', error);
      message.error('提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  // 打开复盘分析模态框
  const handleOpenReview = (record: HarvestingPlan) => {
    setReviewRecord(record);
    setReviewData({
      totalTasks: 12,
      completedTasks: 10,
      totalQuantity: 15000,
      avgEfficiency: 85,
      issues: [
        { type: '资源分配', desc: '部分区域人手不足', severity: 'medium' },
        { type: '设备管理', desc: '采摘工具损坏率较高', severity: 'high' },
        { type: '流程优化', desc: '分果环节效率低下', severity: 'medium' },
      ],
      improvements: [
        { area: '资源管理', suggestion: '建立更合理的人员分配机制' },
        { area: '设备维护', suggestion: '定期检查和维护采摘工具' },
        { area: '流程优化', suggestion: '引入自动化分果设备' },
      ],
    });
    reviewForm.setFieldsValue({
      taskName: record.taskName || record.taskId,
      reviewDate: dayjs(),
      overallScore: 85,
      summary: '',
      lessonsLearned: '',
      nextActions: '',
    });
    setReviewModalVisible(true);
  };

  // 提交复盘报告
  const handleSubmitReview = () => {
    message.success('复盘报告提交成功');
    setReviewModalVisible(false);
  };

  // 提交新增日报
  const handleSubmitAddReport = async (values: any) => {
    try {
      setSubmitting(true);
      
      // 获取选中的班组和地块信息
      const selectedTeam = teams.find(team => (team.teamId || team.teamId) === values.teamId);
      const selectedPlot = landPlots.find(plot => (plot.plotId || plot.plotId) === values.plotId);
      
      // 构建日报数据，使用真实后端API
      const reportId = Date.now().toString();
      const reportData = {
        reportId: reportId,
        planId: values.planId,
        reportDate: values.reportDate.format('YYYY-MM-DD'),
        teamId: values.teamId,
        teamName: selectedTeam ? (selectedTeam.teamName) : '',
        plotId: values.plotId,
        plotName: selectedPlot ? (selectedPlot.plotName) : '',
        totalQuantity: values.totalQuantity || 0,
        badQuantity: values.badQuantity || 0,
        reportUserId: values.reportUserId || '',
        reportUserName: values.reportUserName,
        remark: values.remark || '',
      };
      
      console.log('提交新增日报数据:', reportData);
      
      // 使用真实后端API创建日报
      const response = await harvestingApi.createDailyReport(reportData);
      
      message.success('日报新增成功');
      setAddReportModalVisible(false);
      addReportForm.resetFields();
      
      // 重新加载报表数据，确保显示最新的日报
      const fetchReports = async () => {
        try {
          const reportListResponse = await harvestingApi.getDailyReportList({
            pageNum: 1,
            pageSize: 100,
          });
          
          // 兼容多种数据格式
          let reports: any[] = [];
          
          if (reportListResponse.code === 200 && reportListResponse.data) {
            reports = reportListResponse.data.rows || reportListResponse.data.list || [];
          } else if (reportListResponse.list) {
            reports = reportListResponse.list;
          } else if (Array.isArray(reportListResponse)) {
            reports = reportListResponse;
          }
          
          // 转换日报数据格式
          const formattedReports = reports.map((report: any) => ({
            reportId: report.reportId,
            planId: report.planId,
            planName: report.planName || '未命名规划',
            reportDate: report.reportDate,
            teamId: report.teamId,
            teamName: report.teamName,
            plotId: report.plotId,
            plotName: report.plotName,
            totalQuantity: report.totalQuantity || 0,
            badQuantity: report.badQuantity || 0,
            reportUserId: report.reportUserId,
            userName: report.reportUserName || report.userName,
            reportTime: report.reportTime,
            remark: report.remark,
            createTime: report.createTime,
            updateTime: report.updateTime,
            progressStatus: '已完成',
            progressQuantity: report.totalQuantity || 0,
            recordTime: report.reportTime,
          }));
          
          setReports(formattedReports);
        } catch (error) {
          console.error('获取报表数据失败:', error);
        }
      };
      
      // 调用重新加载函数
      await fetchReports();
      
      // 刷新表格
      actionRef.current?.reload();
      
      // 更新当日状态数据
      setNoonReports(prev => prev + 1);
      setTotalReports(prev => prev + 1);
    } catch (error) {
      console.error('提交日报失败:', error);
      message.error('提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  // 处理新增日报模态框中的规划选择变化
  const handleAddReportPlanChange = async (planId: string) => {
    if (!planId) {
      setTeams([]);
      setLandPlots([]);
      setReportUsers([]);
      return;
    }
    
    setPlanLoading(true);
    try {
      const fullData = await harvestingApi.getPlanFull(planId);
      
      if (fullData) {
        // 提取班组数据
        const planTeams = fullData.teams || fullData.teamList || fullData.team || fullData.teamsList || [];
        setTeams(planTeams);
        
        // 提取地块数据
        const planLandPlots = fullData.landPlots || fullData.plotList || fullData.plots || fullData.landPlotList || [];
        setLandPlots(planLandPlots);
        
        // 提取上报人数据
        const dailyReports = fullData.dailyReports || fullData.reportList || fullData.reports || fullData.dailyReportList || [];
        const users = new Set<any>();
        
        dailyReports.forEach((report: any) => {
          const reportUserId = report.reportUserId;
          const reportUserName = report.reportUserName || report.userName;
          if (reportUserId || reportUserName) {
            users.add({
              userId: reportUserId || reportUserName,
              userName: reportUserName || reportUserId,
            });
          }
        });
        
        const planReportUsers = Array.from(users);
        setReportUsers(planReportUsers);
      }
    } catch (error) {
      console.error('获取规划详情失败:', error);
      message.error('获取规划详情失败');
    } finally {
      setPlanLoading(false);
    }
  };

  // 新增日报模态框
  const AddReportModal = () => (
    <Modal
      title="新增日报"
      open={addReportModalVisible}
      onCancel={() => setAddReportModalVisible(false)}
      footer={[
        <Button key="cancel" onClick={() => setAddReportModalVisible(false)}>
          取消
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={submitting}
          onClick={() => addReportForm.submit()}
        >
          提交
        </Button>,
      ]}
    >
      <Form
        form={addReportForm}
        layout="vertical"
        onFinish={handleSubmitAddReport}
      >
        <Form.Item
          name="reportDate"
          label="日报日期"
          rules={[{ required: true, message: '请选择日报日期' }]}
        >
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="planId"
          label="采摘规划"
          rules={[{ required: true, message: '请选择采摘规划' }]}
        >
          <Select 
            style={{ width: '100%' }} 
            placeholder="请选择采摘规划"
            onChange={handleAddReportPlanChange}
            loading={planLoading}
          >
            {planList.map(plan => (
              <Option key={plan.planId} value={plan.planId}>
                {plan.planName} ({plan.planId})
              </Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item
          name="reportUserId"
          label="上报人ID"
          rules={[{ required: true, message: '请选择上报人' }]}
        >
          <Select style={{ width: '100%' }} placeholder="请选择上报人">
            {reportUsers.map(user => (
              <Option key={user.userId || user.userName} value={user.userId}>
                {user.userName} ({user.userId})
              </Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item
          name="reportUserName"
          label="上报人姓名"
          rules={[{ required: true, message: '请选择上报人姓名' }]}
        >
          <Select style={{ width: '100%' }} placeholder="请选择上报人姓名">
            {reportUsers.map(user => (
              <Option key={user.userId || user.userName} value={user.userName}>
                {user.userName}
              </Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item
          name="teamId"
          label="班组"
          rules={[{ required: true, message: '请选择班组' }]}
        >
          <Select style={{ width: '100%' }} placeholder="请选择班组">
            {teams.length > 0 ? (
              teams.map(team => {
                const teamId = team.teamId || team.teamId || team.id;
                const teamName = team.teamName || team.teamName || team.name;
                return (
                  <Option key={teamId} value={teamId}>
                    {teamName}
                  </Option>
                );
              })
            ) : (
              <Option value="">暂无数据</Option>
            )}
          </Select>
        </Form.Item>
        <Form.Item
          name="plotId"
          label="地块"
          rules={[{ required: true, message: '请选择地块' }]}
        >
          <Select style={{ width: '100%' }} placeholder="请选择地块">
            {landPlots.length > 0 ? (
              landPlots.map(plot => {
                const plotId = plot.plotId || plot.plotId || plot.id;
                const plotName = plot.plotName || plot.plotName || plot.name;
                return (
                  <Option key={plotId} value={plotId}>
                    {plotName}
                  </Option>
                );
              })
            ) : (
              <Option value="">暂无数据</Option>
            )}
          </Select>
        </Form.Item>
        <Form.Item
          name="totalQuantity"
          label="总产量(kg)"
          rules={[{ required: true, message: '请输入总产量' }]}
        >
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="badQuantity"
          label="坏果(kg)"
          rules={[{ required: true, message: '请输入坏果量' }]}
        >
          <InputNumber min={0} step={10} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item
          name="remark"
          label="备注"
        >
          <Input.TextArea rows={3} placeholder="请输入备注" />
        </Form.Item>
      </Form>
    </Modal>
  );

  // 编辑日报
  const handleViewDetail = async (record: HarvestingPlan) => {
    try {
      // 直接使用当前记录作为编辑对象，只关注日报内容
      setSelectedRecord({
        ...record,
      });
    } catch (error) {
      console.error('获取日报详情失败:', error);
      message.error('获取日报详情失败');
      setSelectedRecord(record);
    }
    setDetailDrawerVisible(true);
  };

  // 删除报表 - 使用日报删除接口
  const handleDelete = (id: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这条日报吗？',
      onOk: async () => {
        try {
          // 使用日报删除接口 DELETE /xm/daily_report/{reportIds}
          await harvestingApi.deleteDailyReport(id);
          message.success('删除成功');
          actionRef.current?.reload();
        } catch (error) {
          message.error('删除失败');
        }
      },
    });
  };

  // 批量删除 - 使用日报删除接口
  const handleBatchDelete = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的日报');
      return;
    }

    Modal.confirm({
      title: '确认批量删除',
      content: `确定要删除选中的 ${selectedRowKeys.length} 条日报吗？`,
      onOk: async () => {
        try {
          // 批量删除日报
          const ids = selectedRowKeys.join(',');
          await harvestingApi.deleteDailyReport(ids);
          setSelectedRowKeys([]);
          message.success('批量删除成功');
          actionRef.current?.reload();
        } catch (error) {
          message.error('批量删除失败');
        }
      },
    });
  };

  // 导出报表
  const handleExport = (record?: HarvestingPlan) => {
    if (record) {
      // 导出单个记录
      setExportFormat('excel');
      setExportModalVisible(true);
    } else {
      // 导出选中记录
      if (selectedRowKeys.length === 0) {
        message.warning('请选择要导出的报表');
        return;
      }
      setExportFormat('excel');
      setExportModalVisible(true);
    }
  };

  // 确认导出 - 使用前端导出工具
  const handleExportConfirm = async () => {
    try {
      // 获取当前表格数据
      const currentData = await actionRef.current?.getCurrentData();
      
      // 过滤出选中的数据
      const exportDataList = selectedRowKeys.length > 0 
        ? currentData?.filter((item: HarvestingPlan) => selectedRowKeys.includes(item.reportId)) || []
        : currentData || [];

      // 使用前端导出工具
      exportData(exportDataList, `日报_${dayjs().format('YYYY-MM-DD_HH-mm-ss')}`);

      message.success('导出成功');
      setExportModalVisible(false);
    } catch (error) {
      message.error('导出失败');
    }
  };

  // 导出所有日报数据
  const handleExportAll = async () => {
    try {
      // 获取所有日报数据
      const reportListResponse = await harvestingApi.getDailyReportList({
        pageNum: 1,
        pageSize: 1000,
      });
      
      // 兼容多种数据格式
      let allReports: any[] = [];
      
      if (reportListResponse.code === 200 && reportListResponse.data) {
        allReports = reportListResponse.data.rows || reportListResponse.data.list || [];
      } else if (reportListResponse.list) {
        allReports = reportListResponse.list;
      } else if (Array.isArray(reportListResponse)) {
        allReports = reportListResponse;
      }
      
      if (allReports.length === 0) {
        message.warning('暂无数据可导出');
        return;
      }
      
      // 转换数据格式
      const exportDataList = allReports.map((report: any) => ({
        '日报ID': report.reportId,
        '规划ID': report.planId,
        '日报日期': report.reportDate,
        '地块': report.plotName || report.plotId || '-',
        '产量(kg)': report.totalQuantity || 0,
        '坏果(kg)': report.badQuantity || 0,
        '上报人': report.reportUserName || report.reportUserId || '-',
        '上报时间': report.reportTime || '-',
        '备注': report.remark || '-',
      }));
      
      // 使用前端导出工具
      exportData(exportDataList, `日报_${dayjs().format('YYYY-MM-DD_HH-mm-ss')}`);
      
      message.success('导出全部成功');
    } catch (error) {
      console.error('导出全部失败:', error);
      message.error('导出全部失败');
    }
  };

  // 渲染阶段标签
  const getStageTag = (stage: string) => {
    const stageMap: Record<string, { color: string; text: string }> = {
      '待执行': { color: '#d9d9d9', text: '待执行' },
      '执行中': { color: '#1890ff', text: '执行中' },
      '已完成': { color: '#52c41a', text: '已完成' },
      '已暂停': { color: '#faad14', text: '已暂停' },
      '已取消': { color: '#ff4d4f', text: '已取消' },
      preparation: { color: '#1890ff', text: '准备阶段' },
      picking: { color: '#faad14', text: '采摘阶段' },
      sorting_rough: { color: '#fa8c16', text: '分果粗记录' },
      sorting_fine: { color: '#fa541c', text: '分果精记录' },
      quality_check: { color: '#13c2c2', text: '质检阶段' },
      packaging: { color: '#52c41a', text: '包装阶段' },
      transport_orchard_factory: { color: '#722ed1', text: '运输(园区-工厂)' },
      transport_factory_market: { color: '#eb2f96', text: '运输(工厂-市场)' },
      completed: { color: '#52c41a', text: '已完成' },
    };

    const stageInfo = stageMap[stage] || { color: '#d9d9d9', text: stage || '未知状态' };
    return (
      <Tag color={stageInfo.color} className="harvesting-history-tag">
        {stageInfo.text}
      </Tag>
    );
  };

  // 处理采摘员阶段明细变化
  const handlePickerDetailChange = (index: number, field: keyof PickerStageDetail, value: any) => {
    const newPickerDetails = [...pickerDetails];
    newPickerDetails[index] = {
      ...newPickerDetails[index],
      [field]: value,
    };
    setPickerDetails(newPickerDetails);
  };

  // 表格形式的日报提交
  const handleSubmitTableReport = async () => {
    try {
      setSubmitting(true);
      
      // 获取表单数据
      const formValues = dailyReportForm.getFieldsValue();
      const reportDate = formValues.reportDate ? formValues.reportDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD');
      
      if (pickerDetails.length === 0) {
        message.error('请先加载采摘员数据');
        return;
      }
      
      // 获取所有采摘任务列表，建立task_id到plan_id的映射
      const taskListResponse = await harvestingApi.getHarvestingList({
        pageNum: 1,
        pageSize: 100,
      });
      
      let tasks: any[] = [];
      if (taskListResponse.code === 200 && taskListResponse.data) {
        tasks = taskListResponse.data.rows || taskListResponse.data.list || [];
      } else if (taskListResponse.list) {
        tasks = taskListResponse.list;
      } else if (Array.isArray(taskListResponse)) {
        tasks = taskListResponse;
      }
      
      // 建立task_id到plan_id的映射
      const taskToPlanMap = new Map<string, string>();
      tasks.forEach((task: any) => {
        const taskId = task.taskId || task.taskId;
        const planId = task.planId || task.planId;
        if (taskId && planId) {
          taskToPlanMap.set(taskId, planId);
        }
      });
      
      console.log('Task to Plan mapping:', Array.from(taskToPlanMap.entries()));
      
      // 为每个picker获取对应的plan_id
      const pickerDetailsWithPlan = pickerDetails.map(picker => {
        const taskId = picker.taskId;
        const planId = picker.planId || taskToPlanMap.get(taskId);
        return {
          ...picker,
          planId: planId
        };
      });
      
      // 过滤掉没有plan_id的picker
      const validPickers = pickerDetailsWithPlan.filter(picker => picker.planId);
      
      console.log('Picker details:', pickerDetails);
      console.log('Picker details with plan:', pickerDetailsWithPlan);
      console.log('Valid pickers:', validPickers);
      
      if (validPickers.length === 0) {
        message.error('无法获取有效的规划ID，请检查采摘任务数据');
        return;
      }
      
      // 按规划ID分组采摘员数据
      const pickersByPlan = validPickers.reduce((groups, picker) => {
        const planId = picker.planId;
        if (!groups[planId]) {
          groups[planId] = [];
        }
        groups[planId].push(picker);
        return groups;
      }, {} as Record<string, any[]>);
      
      // 计算所有规划的总产量和总坏果量
      const totalQuantity = validPickers.reduce((sum, item) => sum + (item.quantity || 0), 0);
      const totalBadQuantity = validPickers.reduce((sum, item) => sum + (item.badQuantity || 0), 0);
      
      // 收集所有采摘员的备注信息
      const allIssues = validPickers
        .map(picker => picker.issues)
        .filter(Boolean)
        .join('; ');
      
      // 获取第一个有效的plan_id
      const validPlanId = Object.keys(pickersByPlan)[0];
      
      // 为每个采摘员创建单独的日报记录
      const currentTime = dayjs().format('YYYY-MM-DD HH:mm:ss');
      
      // 遍历所有有效的采摘员，只为产量或坏果量大于0的采摘员创建日报记录
      for (let i = 0; i < validPickers.length; i++) {
        const picker = validPickers[i];
        
        // 只处理产量或坏果量大于0的采摘员
        if ((picker.quantity || 0) > 0 || (picker.badQuantity || 0) > 0) {
          // 生成唯一的日报ID，使用时间戳确保唯一性
          const timestamp = Date.now().toString().slice(-6);
          const reportId = `REP${timestamp}`;
          
          // 使用当前采摘员的信息作为上报人
          const reportUserId = picker.userId || 'CZY001';
          const reportUserName = picker.picker || '未知用户';
          
          console.log('Using picker as reporter:', { reportUserId, reportUserName });
          
          const reportData = {
            reportId: reportId,
            planId: picker.planId,
            reportDate: reportDate,
            teamId: 'TEAM001', // 使用默认班组ID，避免外键约束错误
            teamName: '默认班组',
            plotId: 'PLOT001', // 使用默认地块ID，避免外键约束错误
            plotName: '默认地块',
            totalQuantity: picker.quantity || 0,
            badQuantity: picker.badQuantity || 0,
            reportUserId: reportUserId, // 使用当前采摘员的ID
            reportUserName: reportUserName, // 使用当前采摘员的姓名
            reportTime: currentTime,
            remark: picker.issues || '',
          };
          
          console.log('提交日报数据:', reportData);
          
          // 使用真实后端API创建日报（只提交，不导出）
          await harvestingApi.createDailyReport(reportData);
        }
      }
      
      message.success('日报提交成功');
      
      // 重新加载报表数据，确保显示最新的日报
      const fetchReports = async () => {
        try {
          const reportListResponse = await harvestingApi.getDailyReportList({
            pageNum: 1,
            pageSize: 100,
          });
          
          // 兼容多种数据格式
          let reports: any[] = [];
          
          if (reportListResponse.code === 200 && reportListResponse.data) {
            reports = reportListResponse.data.rows || reportListResponse.data.list || [];
          } else if (reportListResponse.list) {
            reports = reportListResponse.list;
          } else if (Array.isArray(reportListResponse)) {
            reports = reportListResponse;
          }
          
          // 获取用户列表，用于匹配用户名
          let userMap = new Map<string, string>();
          try {
            const userListResponse = await harvestingApi.getUserListDetail();
            console.log('员工列表API响应:', userListResponse);
            let users: any[] = [];
            
            if (userListResponse.code === 200 && userListResponse.data) {
              users = userListResponse.data.rows || userListResponse.data.list || [];
            } else if (userListResponse.list) {
              users = userListResponse.list;
            } else if (Array.isArray(userListResponse)) {
              users = userListResponse;
            }
            
            console.log('获取到的员工列表:', users);
            
            // 创建用户ID到姓名的映射
            users.forEach(user => {
              console.log('员工数据:', user);
              const userId = user.userId || user.userId || user.id;
              const userName = user.userName || user.userName || user.name || user.realName || user.realName;
              if (userId && userName) {
                userMap.set(userId, userName);
                console.log(`映射用户ID ${userId} 到姓名 ${userName}`);
              }
            });
            
            console.log('用户ID到姓名的映射:', Array.from(userMap.entries()));
          } catch (error) {
            console.error('获取员工列表失败:', error);
          }
          
          // 转换日报数据格式
          const formattedReports = reports.map((report: any) => {
            const reportUserId = report.reportUserId;
            let userName = report.reportUserName || report.userName;
            
            // 如果没有用户名，从用户映射中查找
            if (!userName && reportUserId) {
              userName = userMap.get(reportUserId) || reportUserId;
            }
            
            return {
              reportId: report.reportId,
              planId: report.planId,
              taskId: report.taskId,
              planName: report.planName || '未命名规划',
              reportDate: report.reportDate,
              teamId: report.teamId,
              teamName: report.teamName,
              plotId: report.plotId,
              plotName: report.plotName,
              totalQuantity: report.totalQuantity || 0,
              badQuantity: report.badQuantity || 0,
              reportUserId: reportUserId,
              userName: userName,
              reportTime: report.reportTime,
              remark: report.remark,
              createTime: report.createTime,
              updateTime: report.updateTime,
              progressStatus: '已完成',
              progressQuantity: report.totalQuantity || 0,
              recordTime: report.reportTime,
            };
          });
          
          setReports(formattedReports);
        } catch (error) {
          console.error('获取报表数据失败:', error);
        }
      };
      
      // 调用重新加载函数
      await fetchReports();
      
      // 刷新表格
      actionRef.current?.reload();
      
      // 更新当日状态数据
      if (reportPeriod === 'noon') {
        setNoonReports(prev => prev + 1);
      } else {
        setEveningReports(prev => prev + 1);
      }
      setTotalReports(prev => prev + 1);
      
      // 重置采摘员明细数据
      const resetPickerDetails = pickerDetails.map(item => ({
        ...item,
        quantity: 0,
        badQuantity: 0,
        issues: '',
      }));
      setPickerDetails(resetPickerDetails);
    } catch (error) {
      console.error('提交日报失败:', error);
      message.error('提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };



  // 上报人阶段明细表列定义
  const pickerStageColumns = [
    {
      title: '区域',
      dataIndex: 'area',
      key: 'area',
      width: 80,
      render: (text: string) => (
        <div style={{ color: '#666' }}>{text || '-'}</div>
      ),
    },
    {
      title: '上报人',
      dataIndex: 'picker',
      key: 'picker',
      width: 100,
      render: (text: string) => (
        <div style={{ color: '#666' }}>{text || '-'}</div>
      ),
    },
    {
      title: '规划ID',
      dataIndex: 'planId',
      key: 'planId',
      width: 120,
      render: (text: string) => (
        <div style={{ color: '#666', fontSize: '12px' }}>{text || '-'}</div>
      ),
    },
    {
      title: '用户ID',
      dataIndex: 'userId',
      key: 'userId',
      width: 120,
      render: (text: string) => (
        <div style={{ color: '#666', fontSize: '12px' }}>{text || '-'}</div>
      ),
    },
    {
      title: '产量(kg)',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 120,
      render: (text: number, record: PickerStageDetail, index: number) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Button 
            size="small" 
            onClick={() => handlePickerDetailChange(index, 'quantity', Math.max(0, (record.quantity || 0) - 10))}
          >
            -
          </Button>
          <InputNumber 
            style={{ width: 80, margin: '0 8px' }} 
            min={0} 
            step={10}
            value={record.quantity || 0}
            onChange={(value) => handlePickerDetailChange(index, 'quantity', value || 0)}
          />
          <Button 
            size="small" 
            onClick={() => handlePickerDetailChange(index, 'quantity', (record.quantity || 0) + 10)}
          >
            +
          </Button>
        </div>
      ),
    },
    {
      title: '坏果(kg)',
      dataIndex: 'badQuantity',
      key: 'badQuantity',
      width: 100,
      render: (text: number, record: PickerStageDetail, index: number) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Button 
            size="small" 
            onClick={() => handlePickerDetailChange(index, 'badQuantity', Math.max(0, (record.badQuantity || 0) - 10))}
          >
            -
          </Button>
          <InputNumber 
            style={{ width: 80, margin: '0 8px' }} 
            min={0} 
            step={10}
            value={record.badQuantity || 0}
            onChange={(value) => handlePickerDetailChange(index, 'badQuantity', value || 0)}
          />
          <Button 
            size="small" 
            onClick={() => handlePickerDetailChange(index, 'badQuantity', (record.badQuantity || 0) + 10)}
          >
            +
          </Button>
        </div>
      ),
    },
    {
      title: '备注',
      dataIndex: 'issues',
      key: 'issues',
      render: (text: string, record: PickerStageDetail, index: number) => (
        <Input 
          placeholder="请输入备注" 
          value={record.issues || ''}
          onChange={(e) => handlePickerDetailChange(index, 'issues' as keyof PickerStageDetail, e.target.value)}
        />
      ),
    },
  ];

  // 表格列定义
  const columns: ProColumns<HarvestingPlan>[] = [
    {
      title: '日报ID',
      dataIndex: 'reportId',
      width: 80,
      copyable: true,
      search: false,
    },
    {
      title: '规划ID',
      dataIndex: 'planId',
      width: 80,
      copyable: true,
      search: {
        type: 'text',
        placeholder: '请输入规划ID',
      },
    },
    {
      title: '日报日期',
      dataIndex: 'reportDate',
      width: 90,
      sorter: true,
      search: {
        type: 'date',
        placeholder: '请选择日期',
      },
      render: (text) => {
        console.log('渲染日期:', text);
        if (!text || text === '-') return '-';
        try {
          // 尝试多种日期格式解析
          const date = dayjs(text);
          if (date.isValid()) {
            return date.format('YYYY-MM-DD');
          } else {
            return '-';
          }
        } catch (error) {
          console.error('日期渲染错误:', error);
          return '-';
        }
      },
    },
    {
      title: '地块',
      dataIndex: 'plotName',
      width: 80,
      render: (text, record) => text || record.plotId || '-',
      search: false,
    },
    {
      title: '产量(kg)',
      dataIndex: 'totalQuantity',
      width: 80,
      render: (text) => text ? `${text} kg` : '-',
      search: false,
    },
    {
      title: '坏果(kg)',
      dataIndex: 'badQuantity',
      width: 70,
      render: (text) => text ? `${text} kg` : '-',
      search: false,
    },
    {
      title: '上报人',
      dataIndex: 'userName',
      width: 70,
      render: (text, record) => text || record.reportUserId || '-',
      search: false,
    },
    {
      title: '上报时间',
      dataIndex: 'reportTime',
      width: 110,
      valueType: 'text',
      sorter: true,
      search: false,
      render: (text) => {
        if (!text) return '-';
        try {
          const date = dayjs(text);
          if (date.isValid()) {
            return date.format('YYYY-MM-DD HH:mm');
          } else {
            return '-';
          }
        } catch (error) {
          return '-';
        }
      },
    },
    {
      title: '备注',
      dataIndex: 'remark',
      width: 100,
      ellipsis: true,
      search: false,
      render: (text) => text || '-',
    },
    {
      title: '操作',
      valueType: 'option',
      width: 120,
      render: (_, record) => [
        <a key="edit" onClick={() => handleViewDetail(record)} className="harvesting-history-button">
          <EyeOutlined /> 编辑
        </a>,
        <a key="delete" onClick={() => handleDelete(record.reportId)} style={{ color: '#ff4d4f' }} className="harvesting-history-button">
          <DeleteOutlined /> 删除
        </a>,
      ],
    },
  ];

  return (
    <div className="harvest-report-page">
      <style>{globalStyle}</style>
      <div>
        <div className="page-header">
          <h2>采摘上报报表</h2>
          <p>采摘总负责人：中午上报当日采摘情况</p>
        </div>

        {/* 标签页 */}
        <div className="tabs-container">
          <Tabs 
            activeKey={activeTab} 
            onChange={setActiveTab} 
            style={{ marginBottom: 20 }} 
            tabBarStyle={{ 
              marginBottom: 20, 
              borderBottom: '1px solid #e8e8e8' 
            }} 
            tabActiveKeyStyle={{ 
              color: '#1890ff', 
              fontWeight: 600 
            }} 
          >
          <TabPane tab="日报上报" key="report">
            {/* 日报上报表格 */}
            <Card className="card-hover" title="">
              <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                  <Form form={dailyReportForm} layout="inline">
                    <Form.Item label="上报日期" name="reportDate" rules={[{ required: true, message: '请选择上报日期' }]}>
                      <DatePicker style={{ width: 200 }} defaultValue={dayjs()} />
                    </Form.Item>
                    <Form.Item label="上报阶段">
                      <Radio.Group 
                        value="noon" 
                        style={{ marginLeft: 8 }}
                      >
                        <Radio value="noon">中午</Radio>
                      </Radio.Group>
                    </Form.Item>
                  </Form>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Button 
                    type="primary" 
                    onClick={loadAllReporters}
                    loading={planLoading}
                  >
                    加载所有上报人
                  </Button>
                  <Button 
                    type="primary" 
                    onClick={handleSubmitTableReport}
                    disabled={pickerDetails.length === 0}
                  >
                    提交上报
                  </Button>
                </div>
              </div>
              <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ marginRight: 16, color: '#666' }}>当日状态：</span>
                  <span style={{ color: '#52c41a' }}>中午: 已上报{noonReports}/{pickerDetails.length}</span>
                </div>
              </div>
              <div style={{ marginBottom: 20 }}>
                <Tabs 
                  defaultActiveKey="noon" 
                  style={{ marginBottom: 16 }}
                >
                  <TabPane tab="中午上报" key="noon" />
                </Tabs>
              </div>
                <div style={{ marginBottom: 20 }}>
                  <h3 style={{ marginBottom: 16, color: '#333' }}>上报人阶段明细</h3>
                  <Table 
                    dataSource={pickerDetails} 
                    columns={pickerStageColumns} 
                    pagination={{
                      defaultPageSize: 10,
                      showSizeChanger: true,
                      showQuickJumper: true,
                      showTotal: (total) => `共 ${total} 条记录`,
                    }}
                    bordered
                  />
                </div>
                <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                  <div style={{ marginRight: 20 }}>
                    <span style={{ marginRight: 16 }}>合计采摘: {pickerDetails.reduce((sum, item) => sum + (item.quantity || 0), 0)}kg</span>
                    <span>记录条数: {pickerDetails.length}</span>
                  </div>
                </div>
                
                {/* 上报总结 */}
                {/* <div style={{ marginBottom: 20 }}>
                  <h3 style={{ marginBottom: 12, color: '#333' }}>上报总结</h3>
                  <Form form={dailyReportForm} layout="vertical">
                    <Form.Item 
                      name="summary" 
                      label=""
                    >
                      <Input.TextArea 
                        placeholder="请输入今日采摘总结（如天气情况、采摘进度、遇到的问题等）" 
                        rows={4}
                        style={{ width: '100%' }}
                      />
                    </Form.Item>
                  </Form>
                </div> */}
            </Card>
          </TabPane>
          
          <TabPane tab="历史报表" key="history">
            {/* 页面标题 */}
            <div className="harvesting-history-header">
              <h1>采摘计划历史</h1>
              <p>查看和分析历史采摘计划</p>
            </div>

            {/* 报表表格 */}
            <div className="harvesting-history-table">
              <ProTable<HarvestingPlan>
                columns={columns}
                toolBarRender={() => [
                  <Button
                    key="export"
                    icon={<DownloadOutlined />}
                    onClick={() => handleExportAll()}
                  >
                    导出全部
                  </Button>,
                ]}
                request={async (params) => {
                  try {
                    // 处理日期查询参数
                    let reportDate = undefined;
                    if (params.reportDate && typeof params.reportDate === 'object' && params.reportDate.format) {
                      reportDate = params.reportDate.format('YYYY-MM-DD');
                    } else if (params.reportDate) {
                      reportDate = String(params.reportDate);
                    }
                    
                    // 构建查询参数
                    const queryParams: any = {
                      pageNum: params.current || 1,
                      pageSize: params.pageSize || 10,
                      planId: params.planId,
                      reportDate: reportDate,
                      reportUserId: params.reportUserId,
                      plotName: params.plotName,
                    };
                    
                    // 移除undefined或空字符串的参数
                    Object.keys(queryParams).forEach((key: string) => {
                      if (queryParams[key] === undefined || queryParams[key] === '') {
                        delete queryParams[key];
                      }
                    });
                    
                    // 直接使用日报列表接口获取数据
                    const reportListResponse = await harvestingApi.getDailyReportList(queryParams);
                    
                    console.log('获取日报列表响应:', reportListResponse);
                    
                    // 兼容多种数据格式
                    let reports: any[] = [];
                    let total = 0;
                    
                    if (reportListResponse.code === 200 && reportListResponse.data) {
                      // 标准格式
                      reports = reportListResponse.data.rows || reportListResponse.data.list || [];
                      total = reportListResponse.data.total || 0;
                    } else if (reportListResponse.list) {
                      // 直接格式
                      reports = reportListResponse.list;
                      total = reportListResponse.total || reports.length;
                    } else if (Array.isArray(reportListResponse)) {
                      // 直接是数组
                      reports = reportListResponse;
                      total = reports.length;
                    }
                    

                    
                    // 提取所有上报人ID
                    const reportUserIds = new Set<string>();
                    reports.forEach(report => {
                      const reportUserId = report.reportUserId;
                      if (reportUserId) {
                        reportUserIds.add(reportUserId);
                      }
                    });
                    
                    // 尝试从员工列表API获取姓名
                    let userMap = new Map<string, string>();
                    try {
                      const userListResponse = await harvestingApi.getUserListDetail();
                      console.log('员工列表API响应:', userListResponse);
                      let users: any[] = [];
                      
                      if (userListResponse.code === 200 && userListResponse.data) {
                        users = userListResponse.data.rows || userListResponse.data.list || [];
                      } else if (userListResponse.list) {
                        users = userListResponse.list;
                      } else if (Array.isArray(userListResponse)) {
                        users = userListResponse;
                      }
                      
                      console.log('获取到的员工列表:', users);
                      
                      // 创建用户ID到姓名的映射
                      users.forEach(user => {
                        console.log('员工数据:', user);
                        const userId = user.userId || user.userId || user.id;
                        const userName = user.userName || user.userName || user.name || user.realName || user.realName;
                        if (userId && userName) {
                          userMap.set(userId, userName);
                          console.log(`映射用户ID ${userId} 到姓名 ${userName}`);
                        }
                      });
                      
                      console.log('用户ID到姓名的映射:', Array.from(userMap.entries()));
                    } catch (error) {
                      console.error('获取员工列表失败:', error);
                    }
                    
                    // 转换日报数据格式
                    const formattedReports = reports.map((report: any) => {
                      console.log('原始日报数据:', report);
                      
                      // 处理日期字段，确保格式正确
                      let reportDate = '-';
                      
                      // 1. 首先尝试从报告日期字段获取
                      if (report.reportDate) {
                        const date = dayjs(report.reportDate);
                        if (date.isValid()) {
                          reportDate = date.format('YYYY-MM-DD');
                        }
                      }
                      
                      // 2. 如果没有找到日期，尝试从上报时间中提取
                      if (reportDate === '-') {
                        const timeValue = report.reportTime || report.recordTime;
                        if (timeValue) {
                          const date = dayjs(timeValue);
                          if (date.isValid()) {
                            reportDate = date.format('YYYY-MM-DD');
                          } else {
                            // 尝试直接从字符串中提取日期
                            const timeStr = String(timeValue);
                            const dateMatch = timeStr.match(/(\d{4}-\d{2}-\d{2})/);
                            if (dateMatch && dateMatch[1]) {
                              reportDate = dateMatch[1];
                            }
                          }
                        }
                      }
                      
                      // 4. 如果仍然没有找到日期，尝试从创建时间中提取
                      if (reportDate === '-') {
                        const createTime = report.createTime;
                        if (createTime) {
                          const date = dayjs(createTime);
                          if (date.isValid()) {
                            reportDate = date.format('YYYY-MM-DD');
                          }
                        }
                      }
                      
                      console.log('处理后的reportDate:', reportDate);
                      
                      // 处理上报时间字段，确保格式正确
                      let reportTime = report.reportTime || report.createTime || report.updateTime;
                      console.log('原始reportTime:', reportTime, '类型:', typeof reportTime);
                      if (reportTime) {
                        // 尝试解析时间，确保格式正确
                        const time = dayjs(reportTime);
                        console.log('解析时间结果:', time.isValid(), time.format('YYYY-MM-DD HH:mm'));
                        if (time.isValid()) {
                          // 始终格式化为完整时间
                          reportTime = time.format('YYYY-MM-DD HH:mm');
                        } else {
                          reportTime = String(reportTime); // 转换为字符串
                        }
                      } else {
                        reportTime = '-';
                      }
                      console.log('处理后的reportTime:', reportTime);
                      
                      // 处理上报人姓名
                      const reportUserId = report.reportUserId;
                      let userName = report.reportUserName || report.userName;
                      
                      console.log('Processing report user:', { reportUserId, userName });
                      
                      // 从用户映射中查找姓名
                      if (!userName && reportUserId) {
                        userName = userMap.get(reportUserId) || reportUserId;
                      }
                      
                      // 如果仍然没有姓名，使用手动映射
                      if (!userName) {
                        const manualUserMap: Record<string, string> = {
                          'CZY001': '王强',
                          'CZY002': '赵敏',
                          'CZY003': '李华',
                          'CZY421': '王大',
                          'DBG001': '张伟',
                          'SJ001': '刘洋',
                          'SJ003': '张三',
                          'SJ004': '李四',
                          'FGC001': '陈静',
                          'BYG002': '王五'
                        };
                        // 确保reportUserId不是undefined
                        if (reportUserId) {
                          userName = manualUserMap[reportUserId] || '未知用户';
                        } else {
                          userName = '未知用户';
                        }
                      }
                      
                      console.log('Final user info:', { reportUserId, userName });
                      
                      console.log('日报数据处理结果:', {
                        reportUserId,
                        userName,
                        reportDate,
                        reportTime,
                        reportId: report.reportId
                      });
                      
                      return {
                        // 日报核心字段
                        reportId: report.reportId,
                        planId: report.planId,
                        reportDate: reportDate,
                        teamId: report.teamId,
                        teamName: report.teamName || report.teamId || '-',
                        plotId: report.plotId,
                        plotName: report.plotName || report.plotId || '-',
                        totalQuantity: report.totalQuantity || 0,
                        badQuantity: report.badQuantity || 0,
                        reportUserId: reportUserId,
                        userName: userName,
                        reportTime: reportTime,
                        remark: report.remark || '-',
                        createTime: report.createTime,
                        updateTime: report.updateTime,
                        // 兼容字段
                        progressStatus: '已完成',
                        progressQuantity: report.totalQuantity || 0,
                        recordTime: reportTime,
                      };
                    });
                    
                    setReports(formattedReports);
                    console.log('返回数据:', {
                      data: formattedReports.length,
                      success: true,
                      total: total,
                      firstReport: formattedReports[0]
                    });
                    return {
                      data: formattedReports,
                      success: true,
                      total: total,
                    };
                  } catch (error) {
                    console.error('加载日报数据失败:', error);
                    return {
                      data: [],
                      success: false,
                      total: 0,
                    };
                  }
                }}
                rowKey="reportId"
                search={{
                  labelWidth: 'auto',
                }}
                pagination={{
                  defaultPageSize: 10,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total) => `共 ${total} 条记录`,
                }}
                actionRef={actionRef}
                rowSelection={{
                  selectedRowKeys,
                  onChange: (keys) => setSelectedRowKeys(keys),
                }}
                tableAlertRender={({ selectedRowKeys }) => (
                  <Space size={24}>
                    <span>
                      已选择 <a style={{ fontWeight: 600 }}>{selectedRowKeys.length}</a> 项
                    </span>
                  </Space>
                )}
                tableAlertOptionRender={() => (
                  <Space size={16}>
                    <a onClick={handleBatchDelete} style={{ color: '#ff4d4f' }}>
                      批量删除
                    </a>
                    <a onClick={() => handleExport()}>批量导出</a>
                  </Space>
                )}
                size="middle"
                bordered={true}
              />
            </div>
          </TabPane>
          </Tabs>
        </div>

        {/* 日报提交模态框 */}
        <Modal
          title={
            <div className="modal-title">
              <FileTextOutlined style={{ marginRight: 8, color: '#667eea' }} />
              采摘日报提交
            </div>
          }
          open={dailyReportModalVisible}
          onCancel={() => setDailyReportModalVisible(false)}
          footer={null}
          width={600}
        >
          <ProForm
            form={dailyReportForm}
            layout="horizontal"
            onFinish={handleSubmitDailyReport}
            submitter={{
              render: (props) => (
                <div style={{ marginTop: 32, textAlign: 'center' }}>
                  <Button 
                    onClick={() => setDailyReportModalVisible(false)}
                    className="btn-secondary"
                    style={{ marginRight: 16 }}
                  >
                    取消
                  </Button>
                  <Button 
                    type="primary" 
                    htmlType="submit"
                    className="btn-primary"
                    loading={submitting}
                  >
                    提交日报
                  </Button>
                </div>
              ),
            }}
          >
            <ProFormDatePicker
              name="reportDate"
              label="日期"
              rules={[{ required: true, message: '请选择日期' }]}
              initialValue={dayjs()}
            />
            <ProFormSelect
              name="planId"
              label="采摘计划"
              rules={[{ required: true, message: '请选择采摘计划' }]}
              options={planList.map(plan => ({
                label: `${plan.planName} (${plan.planId})`,
                value: plan.planId,
              }))}
              placeholder="请选择采摘计划"
            />
            <ProFormSelect
              name="userId"
              label="上报人"
              rules={[{ required: true, message: '请选择上报人' }]}
              options={planUsers.map(user => ({
                label: `${user.userName} (${user.userId})`,
                value: user.userId,
              }))}
              placeholder="请选择上报人"
              onChange={(value) => console.log('Selected userId:', value)}
            />
            <ProFormDigit
                name="totalQuantity"
                label="产量(kg)"
                rules={[{ required: true, message: '请输入产量' }]}
                min={0}
              />
              <ProFormDigit
                name="badQuantity"
                label="坏果数量(kg)"
                min={0}
              />
            <ProFormTextArea
              name="remark"
              label="备注"
              placeholder="请输入备注"
              rows={3}
            />
          </ProForm>
        </Modal>

        {/* 导出格式选择模态框 */}
        <Modal
          title="选择导出格式"
          open={exportModalVisible}
          onOk={handleExportConfirm}
          onCancel={() => setExportModalVisible(false)}
          okText="导出"
          cancelText="取消"
          className="harvesting-history-modal"
        >
          <Radio.Group
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as 'excel' | 'csv' | 'pdf')}
            style={{ width: '100%' }}
          >
            <Radio.Button style={{ width: '33.33%' }} value="excel">Excel</Radio.Button>
            <Radio.Button style={{ width: '33.33%' }} value="csv">CSV</Radio.Button>
            <Radio.Button style={{ width: '33.33%' }} value="pdf">PDF</Radio.Button>
          </Radio.Group>
        </Modal>

        {/* 日报编辑模态框 */}
        <Modal
          title="编辑日报"
          open={detailDrawerVisible}
          onCancel={() => {
            setDetailDrawerVisible(false);
            setSelectedRecord(null);
          }}
          footer={null}
          className="harvesting-history-modal"
          width={600}
        >
          {selectedRecord && (
            <ProForm
              layout="horizontal"
              initialValues={{
                reportDate: selectedRecord.reportDate ? dayjs(selectedRecord.reportDate) : dayjs(),
                planId: selectedRecord.planId,
                totalQuantity: selectedRecord.totalQuantity || 0,
                badQuantity: selectedRecord.badQuantity || 0,
                remark: selectedRecord.remark || '',
              }}
              onFinish={async (values) => {
                try {
                  // 构建编辑数据
                  let reportDate = '';
                  if (values.reportDate && typeof values.reportDate.format === 'function') {
                    reportDate = values.reportDate.format('YYYY-MM-DD');
                  } else if (values.reportDate) {
                    reportDate = dayjs(values.reportDate).format('YYYY-MM-DD');
                  }
                  
                  const updateData = {
                    reportId: selectedRecord.reportId,
                    planId: values.planId,
                    reportDate: reportDate,
                    totalQuantity: values.totalQuantity || 0,
                    badQuantity: values.badQuantity || 0,
                    remark: values.remark || '',
                  };
                  
                  // 调用编辑接口
                  await harvestingApi.updateDailyReport(updateData);
                  message.success('日报编辑成功');
                  setDetailDrawerVisible(false);
                  setSelectedRecord(null);
                  // 刷新表格
                  actionRef.current?.reload();
                } catch (error) {
                  console.error('编辑日报失败:', error);
                  message.error('编辑失败，请重试');
                }
              }}
              submitter={{
                render: (props) => (
                  <div style={{ marginTop: 24, textAlign: 'center' }}>
                    <Button 
                      onClick={() => {
                        setDetailDrawerVisible(false);
                        setSelectedRecord(null);
                      }}
                      className="btn-secondary"
                      style={{ marginRight: 16 }}
                    >
                      取消
                    </Button>
                    <Button 
                      type="primary" 
                      htmlType="submit"
                      className="btn-primary"
                    >
                      保存修改
                    </Button>
                  </div>
                ),
              }}
            >
              <ProFormDatePicker
                name="reportDate"
                label="日报日期"
                rules={[{ required: true, message: '请选择日期' }]}
              />
              <ProFormSelect
                name="planId"
                label="采摘计划"
                rules={[{ required: true, message: '请选择采摘计划' }]}
                options={planList.map(plan => ({
                  label: `${plan.planName} (${plan.planId})`,
                  value: plan.planId,
                }))}
                placeholder="请选择采摘计划"
              />
              <ProFormDigit
                name="totalQuantity"
                label="产量(kg)"
                rules={[{ required: true, message: '请输入产量' }]}
                min={0}
              />
              <ProFormDigit
                name="badQuantity"
                label="坏果(kg)"
                min={0}
                step={10}
              />
              <ProFormTextArea
                name="remark"
                label="备注"
                placeholder="请输入备注"
                rows={3}
              />
            </ProForm>
          )}
        </Modal>

        {/* 复盘分析模态框 */}
        <Modal
          title={
            <span>
              <AuditOutlined style={{ marginRight: 8 }} />
              复盘分析 - {reviewRecord?.planName || reviewRecord?.taskName}
            </span>
          }
          open={reviewModalVisible}
          onCancel={() => setReviewModalVisible(false)}
          footer={null}
          width={800}
          bodyStyle={{ padding: 0 }}
          className="harvesting-history-modal"
        >
          <Tabs
            activeKey={reviewTab}
            onChange={setReviewTab}
            items={[
              {
                key: 'summary',
                label: '概览',
                children: (
                  <div style={{ padding: '16px' }}>
                    <Row gutter={[16, 16]}>
                      <Col span={6}>
                        <Card className="harvesting-history-stats-card">
                          <Statistic
                            title="总任务数"
                            value={reviewData.totalTasks}
                            prefix={<FileTextOutlined />}
                          />
                        </Card>
                      </Col>
                      <Col span={6}>
                        <Card className="harvesting-history-stats-card">
                          <Statistic
                            title="已完成任务"
                            value={reviewData.completedTasks}
                            prefix={<CheckCircleOutlined />}
                            valueStyle={{ color: '#52c41a' }}
                          />
                        </Card>
                      </Col>
                      <Col span={6}>
                        <Card className="harvesting-history-stats-card">
                          <Statistic
                            title="总产量(kg)"
                            value={reviewData.totalQuantity}
                            prefix={<BarChartOutlined />}
                          />
                        </Card>
                      </Col>
                      <Col span={6}>
                        <Card className="harvesting-history-stats-card">
                          <Statistic
                            title="平均效率(%)"
                            value={reviewData.avgEfficiency}
                            prefix={<PieChartOutlined />}
                            valueStyle={{ color: '#1890ff' }}
                          />
                        </Card>
                      </Col>
                    </Row>
                    <Card title="任务完成情况" style={{ marginTop: 16 }}>
                      <Progress
                        percent={Math.round((reviewData.completedTasks / reviewData.totalTasks) * 100) || 0}
                        status="active"
                        strokeColor={{ from: '#108ee9', to: '#87d068' }}
                        strokeWidth={10}
                        format={(percent) => `${percent}%`}
                      />
                      <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between' }}>
                        <span>已完成: {reviewData.completedTasks} 个任务</span>
                        <span>总任务: {reviewData.totalTasks} 个</span>
                      </div>
                    </Card>
                  </div>
                ),
              },
              {
                key: 'issues',
                label: '问题分析',
                children: (
                  <div style={{ padding: '16px' }}>
                    <Card title="发现的问题">
                      <List
                        dataSource={reviewData.issues}
                        renderItem={(item: any) => (
                          <List.Item>
                            <List.Item.Meta
                              avatar={
                                <Tag color={item.severity === 'high' ? 'red' : item.severity === 'medium' ? 'orange' : 'blue'} className="harvesting-history-tag">
                                  {item.type}
                                </Tag>
                              }
                              title={item.desc}
                              description={`严重程度: ${item.severity === 'high' ? '高' : item.severity === 'medium' ? '中' : '低'}`}
                            />
                          </List.Item>
                        )}
                      />
                    </Card>
                  </div>
                ),
              },
              {
                key: 'improvements',
                label: '改进建议',
                children: (
                  <div style={{ padding: '16px' }}>
                    <Card title="改进建议">
                      <List
                        dataSource={reviewData.improvements}
                        renderItem={(item: any) => (
                          <List.Item>
                            <List.Item.Meta
                              avatar={<Tag color="green" className="harvesting-history-tag">{item.area}</Tag>}
                              title={item.suggestion}
                            />
                          </List.Item>
                        )}
                      />
                    </Card>
                  </div>
                ),
              },
              {
                key: 'report',
                label: '复盘报告',
                children: (
                  <div style={{ padding: '16px' }}>
                    <ProForm
                      form={reviewForm}
                      onFinish={handleSubmitReview}
                      submitter={{
                        searchConfig: {
                          submitText: '提交复盘报告',
                        },
                        resetButtonProps: {
                          children: '重置',
                        },
                      }}
                    >
                      <ProFormText
                        name="taskName"
                        label="任务名称"
                        disabled
                      />
                      <ProFormDatePicker
                        name="reviewDate"
                        label="复盘日期"
                        rules={[{ required: true, message: '请选择复盘日期' }]}
                      />
                      <ProFormSlider
                        name="overallScore"
                        label="总体评分"
                        min={0}
                        max={100}
                        marks={{
                          0: '差',
                          50: '一般',
                          75: '良好',
                          100: '优秀',
                        }}
                      />
                      <ProFormTextArea
                        name="summary"
                        label="复盘总结"
                        placeholder="请输入本次任务的复盘总结"
                        fieldProps={{
                          rows: 4,
                        }}
                      />
                      <ProFormTextArea
                        name="lessonsLearned"
                        label="经验教训"
                        placeholder="请输入本次任务的经验教训"
                        fieldProps={{
                          rows: 4,
                        }}
                      />
                      <ProFormTextArea
                        name="nextActions"
                        label="后续行动"
                        placeholder="请输入后续改进措施"
                        fieldProps={{
                          rows: 4,
                        }}
                      />
                    </ProForm>
                  </div>
                ),
              },
            ]}
          />
        </Modal>
        
        {/* 新增日报模态框 */}
        <AddReportModal />
      </div>
    </div>
  );
};

export default HarvestReportPage;