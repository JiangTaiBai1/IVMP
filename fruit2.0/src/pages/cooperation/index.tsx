// src/pages/cooperation/index.tsx
import React, { useState, useEffect } from "react";
import GlobalHeader from '@/components/GlobalHeader';
import {
  Card,
  Row,
  Col,
  Table,
  Button,
  Space,
  Input,
  InputNumber,
  Modal,
  Form,
  Select,
  DatePicker,
  Tag,
  message,
  Tabs,
  Descriptions,
  Divider,
  Alert,
  Progress,
  Statistic,
  Pagination,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DollarOutlined,
  TeamOutlined,
  FileTextOutlined,
  ReloadOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { partnerApi } from "@/services/xm/partnerApi";
import { taskApi } from "@/services/xm/taskApi";
import dayjs from "dayjs";

// 类型定义
interface Partner {
  partnerId: string;
  partnerCode: string;
  partnerName: string;
  partnerType: string;
  contactPerson: string;
  contactPhone: string;
  address: string;
  businessLicense: string;
  taxId: string;
  bankName: string;
  bankAccount: string;
  cooperationStart: string;
  cooperationEnd: string;
  status: number;
  createUserId?: string;
  createTime?: string;
  updateTime?: string;
}

interface PartnerTask {
  id: number;
  partnerId: string;
  taskId: string;
  taskAmount: number;
  assignUserId?: string;
  assignTime?: string;
  remark?: string;
  createTime: string;
}

interface Settlement {
  settlementId: string;
  partnerId: string;
  settlementNo: string;
  settlementMonth: string;
  totalTaskAmount: number;
  deductionAmount: number;
  settlementAmount: number;
  settlementStatus: string;
  applyUserId: string;
  applyTime: string;
  createTime: string;
  checkUserId?: string;
  checkTime?: string;
  invoiceNo?: string;
  payTime?: string;
}

const CooperationPage = () => {
  // 状态管理
  const [activeTab, setActiveTab] = useState("partner");
  const [partners, setPartners] = useState<Partner[]>([]);
  const [tasks, setTasks] = useState<PartnerTask[]>([]);
  const [bills, setBills] = useState<Settlement[]>([]);
  const [taskList, setTaskList] = useState<{ value: string; label: string }[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<"add" | "edit">('add');
  const [currentPartner, setCurrentPartner] = useState<Partner | null>(null);
  const [partnerDetailVisible, setPartnerDetailVisible] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [taskLoading, setTaskLoading] = useState(false);
  const [billLoading, setBillLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [taskPagination, setTaskPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [billPagination, setBillPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  
  // 查询表单状态
  const [partnerSearchForm] = Form.useForm();
  const [taskSearchForm] = Form.useForm();
  const [billSearchForm] = Form.useForm();

  // 加载合作方列表
  const loadPartnerList = async (pageNum = 1, pageSize = 10, searchParams = {}) => {
    setLoading(true);
    try {
      const res = await partnerApi.getPartnerList({ pageNum, pageSize, ...searchParams });
      // utils/request.ts 返回格式: { list: [], total: 0 }
      if (res && res.list) {
        setPartners(res.list || []);
        setPagination({
          current: pageNum,
          pageSize,
          total: res.total || 0,
        });
      } else {
        message.error("获取合作方列表失败");
      }
    } catch (error) {
      console.error("获取合作方列表失败:", error);
      message.error("获取合作方列表失败");
    } finally {
      setLoading(false);
    }
  };

  // 加载任务列表
  const loadTaskListOptions = async () => {
    try {
      const res = await taskApi.getTaskList({ pageNum: 1, pageSize: 100 });
      if (res && res.list) {
        const taskOptions = res.list.map((task: any) => ({
          value: task.taskId,
          label: task.taskName
        }));
        setTaskList(taskOptions);
      }
    } catch (error) {
      console.error("获取任务列表失败:", error);
    }
  };

  // 加载任务列表
  const loadTaskList = async (pageNum = 1, pageSize = 10, searchParams = {}) => {
    setTaskLoading(true);
    try {
      const res = await partnerApi.getPartnerTaskList({ pageNum, pageSize, ...searchParams });
      // utils/request.ts 返回格式: { list: [], total: 0 }
      if (res && res.list) {
        setTasks(res.list || []);
        setTaskPagination({
          current: pageNum,
          pageSize,
          total: res.total || 0,
        });
      } else {
        message.error("获取任务列表失败");
      }
    } catch (error) {
      console.error("获取任务列表失败:", error);
      message.error("获取任务列表失败");
    } finally {
      setTaskLoading(false);
    }
  };

  // 加载结算列表
  const loadSettlementList = async (pageNum = 1, pageSize = 10, searchParams = {}) => {
    setBillLoading(true);
    try {
      // 处理搜索参数，确保结算月份格式正确
      const processedParams = {
        ...searchParams,
        settlementMonth: searchParams.settlementMonth ? 
          (typeof searchParams.settlementMonth === 'object' ? searchParams.settlementMonth.format('YYYY-MM') : searchParams.settlementMonth) : 
          undefined
      };
      
      const res = await partnerApi.getSettlementList({ pageNum, pageSize, ...processedParams });
      // utils/request.ts 返回格式: { list: [], total: 0 }
      if (res && res.list) {
        setBills(res.list || []);
        setBillPagination({
          current: pageNum,
          pageSize,
          total: res.total || 0,
        });
      } else {
        message.error("获取结算列表失败");
      }
    } catch (error) {
      console.error("获取结算列表失败:", error);
      message.error("获取结算列表失败");
    } finally {
      setBillLoading(false);
    }
  };

  // 处理合作方查询
  const handlePartnerSearch = async (values: any) => {
    loadPartnerList(1, 10, values);
  };

  // 处理任务查询
  const handleTaskSearch = async (values: any) => {
    const searchParams = {
      ...values,
      partnerId: values.partnerId || undefined,
      taskId: values.taskId || undefined
    };
    loadTaskList(1, 10, searchParams);
  };

  // 处理对账查询
  const handleBillSearch = async (values: any) => {
    // 处理结算月份，转换为YYYY-MM格式
    const searchParams = {
      ...values,
      settlementMonth: values.settlementMonth ? values.settlementMonth.format('YYYY-MM') : undefined
    };
    loadSettlementList(1, 10, searchParams);
  };

  // 处理重置
  const handleReset = (form: any) => {
    form.resetFields();
    if (activeTab === "partner") {
      loadPartnerList();
    } else if (activeTab === "task") {
      loadTaskList();
    } else if (activeTab === "bill") {
      loadSettlementList();
    }
  };

  // 初始加载
  useEffect(() => {
    loadPartnerList();
    loadTaskListOptions();
  }, []);

  // 切换标签页时加载对应数据
  useEffect(() => {
    if (activeTab === "partner") {
      loadPartnerList();
    } else if (activeTab === "task") {
      loadTaskList();
    } else if (activeTab === "bill") {
      loadSettlementList();
    }
  }, [activeTab]);

  // 处理合作方操作
  const handleAddPartner = () => {
    setModalType("add");
    form.resetFields();
    setModalVisible(true);
  };

  const handleEditPartner = (partner: Partner) => {
    setModalType("edit");
    setCurrentPartner(partner);
    form.setFieldsValue({
      ...partner,
      cooperationStart: partner.cooperationStart ? dayjs(partner.cooperationStart) : null,
      cooperationEnd: partner.cooperationEnd ? dayjs(partner.cooperationEnd) : null,
    });
    setModalVisible(true);
  };

  const handleDeletePartner = async (partnerId: string) => {
    Modal.confirm({
      title: "确认删除",
      content: "确定要删除该合作方吗？",
      onOk: async () => {
        try {
          await partnerApi.deletePartner(partnerId);
          message.success("删除成功");
          loadPartnerList(pagination.current, pagination.pageSize);
        } catch (error) {
          console.error("删除合作方失败:", error);
          message.error("删除失败");
        }
      },
    });
  };

  const handleSavePartner = async () => {
    try {
      const values = await form.validateFields();
      
      // 生成partnerId和partnerCode
      const generatePartnerId = () => {
        return `PARTNER${Date.now().toString().slice(-3).padStart(3, '0')}`;
      };
      
      const generatePartnerCode = () => {
        return `PARTNER${Date.now().toString().slice(-3).padStart(3, '0')}`;
      };
      
      const formData = {
        ...values,
        partnerId: modalType === 'add' ? generatePartnerId() : currentPartner?.partnerId,
        partnerCode: modalType === 'add' ? generatePartnerCode() : values.partnerCode,
        cooperationStart: values.cooperationStart ? values.cooperationStart.format("YYYY-MM-DD") : null,
        cooperationEnd: values.cooperationEnd ? values.cooperationEnd.format("YYYY-MM-DD") : null,
      };

      if (modalType === "add") {
        await partnerApi.addPartner(formData);
        message.success("新增成功");
        setModalVisible(false);
        loadPartnerList();
      } else if (currentPartner) {
        await partnerApi.updatePartner({
          ...formData,
          partnerId: currentPartner.partnerId,
        });
        message.success("修改成功");
        setModalVisible(false);
        loadPartnerList(pagination.current, pagination.pageSize);
      }
    } catch (error) {
      console.error("保存失败:", error);
    }
  };

  // 查看合作方详情
  const handleViewPartner = (partner: Partner) => {
    setSelectedPartner(partner);
    setPartnerDetailVisible(true);
  };

  // 任务分配相关状态
  const [taskModalVisible, setTaskModalVisible] = useState(false);
  const [taskModalType, setTaskModalType] = useState<"add" | "edit">('add');
  const [currentTask, setCurrentTask] = useState<PartnerTask | null>(null);
  const [taskForm] = Form.useForm();

  // 处理任务操作
  const handleAddTask = () => {
    setTaskModalType('add');
    taskForm.resetFields();
    setTaskModalVisible(true);
  };

  const handleEditTask = (record: PartnerTask) => {
    setTaskModalType('edit');
    setCurrentTask(record);
    taskForm.setFieldsValue({
      partnerId: record.partnerId,
      taskId: record.taskId,
      taskAmount: record.taskAmount,
      remark: record.remark
    });
    setTaskModalVisible(true);
  };

  const handleDeleteTask = async (id: number) => {
    Modal.confirm({
      title: "确认删除",
      content: "确定要删除该任务分配吗？",
      onOk: async () => {
        try {
          await partnerApi.deletePartnerTask(id.toString());
          message.success("删除成功");
          loadTaskList(taskPagination.current, taskPagination.pageSize);
        } catch (error) {
          console.error("删除任务失败:", error);
          message.error("删除失败");
        }
      },
    });
  };

  const handleSaveTask = async () => {
    try {
      const values = await taskForm.validateFields();
      
      // 检查是否已经存在相同的合作方-任务组合
      if (taskModalType === 'add') {
        const existingTask = tasks.find(task => 
          task.partnerId === values.partnerId && task.taskId === values.taskId
        );
        if (existingTask) {
          message.error("该任务已分配给此合作方，不能重复分配");
          return;
        }
      }
      
      // 获取当前登录用户ID
      const userInfoStr = localStorage.getItem('userInfo');
      const userInfo = userInfoStr ? JSON.parse(userInfoStr) : null;
      const assignUserId = userInfo?.userId || 'system';
      
      // 格式化日期为后端期望的格式: yyyy-MM-dd HH:mm:ss
      const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      };
      
      const taskData = {
        ...values,
        assignUserId,
        assignTime: formatDate(new Date()),
        createTime: taskModalType === 'add' ? formatDate(new Date()) : currentTask?.createTime
      };
      
      if (taskModalType === 'add') {
        await partnerApi.assignTaskToPartner(taskData);
        message.success("分配任务成功");
      } else if (currentTask) {
        await partnerApi.updatePartnerTask({
          ...taskData,
          id: currentTask.id
        });
        message.success("更新任务成功");
      }
      setTaskModalVisible(false);
      loadTaskList(taskPagination.current, taskPagination.pageSize);
    } catch (error) {
      console.error("保存任务失败:", error);
      message.error("保存任务失败");
    }
  };

  const handleTrackTask = (record: PartnerTask) => {
    Modal.info({
      title: "任务详情",
      width: 600,
      content: (
        <div>
          <p><strong>ID:</strong> {record.id}</p>
          <p><strong>合作方ID:</strong> {record.partnerId}</p>
          <p><strong>任务ID:</strong> {record.taskId}</p>
          <p><strong>任务金额:</strong> ￥{record.taskAmount || 0}</p>
          <p><strong>分配人ID:</strong> {record.assignUserId || '-'}</p>
          <p><strong>分配时间:</strong> {record.assignTime || '-'}</p>
          <p><strong>备注:</strong> {record.remark || '-'}</p>
          <p><strong>创建时间:</strong> {record.createTime}</p>
        </div>
      ),
    });
  };



  // 合作方列定义
  const partnerColumns = [
    { title: "合作方ID", dataIndex: "partnerId", key: "partnerId" },
    { title: "合作方编号", dataIndex: "partnerCode", key: "partnerCode" },
    { title: "合作方名称", dataIndex: "partnerName", key: "partnerName" },
    { title: "类型", dataIndex: "partnerType", key: "partnerType" },
    { title: "联系人", dataIndex: "contactPerson", key: "contactPerson" },
    { title: "联系电话", dataIndex: "contactPhone", key: "contactPhone" },
    { title: "状态", dataIndex: "status", key: "status", render: (status: number) => (
      <Tag color={status === 1 ? "green" : "red"}>
        {status === 1 ? "正常" : "禁用"}
      </Tag>
    )},
    {
      title: "操作",
      key: "action",
      render: (_: any, record: Partner) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditPartner(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDeletePartner(record.partnerId)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  // 任务列定义
  const taskColumns = [
    { title: "ID", dataIndex: "id", key: "id" },
    { title: "合作方ID", dataIndex: "partnerId", key: "partnerId" },
    { title: "任务ID", dataIndex: "taskId", key: "taskId" },
    { title: "任务金额", dataIndex: "taskAmount", key: "taskAmount", render: (taskAmount: number) => `￥${taskAmount || 0}` },
    { title: "分配人ID", dataIndex: "assignUserId", key: "assignUserId", render: (assignUserId: string) => assignUserId || '-' },
    { title: "分配时间", dataIndex: "assignTime", key: "assignTime", render: (assignTime: string) => assignTime || '-' },
    { title: "备注", dataIndex: "remark", key: "remark", render: (remark: string) => remark || '-' },
    { title: "创建时间", dataIndex: "createTime", key: "createTime" },
    { title: "操作",
      key: "action",
      render: (_: any, record: PartnerTask) => (
        <Space>
          <Button
            type="link"
            onClick={() => handleTrackTask(record)}
          >
            跟踪
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditTask(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteTask(record.id)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  // 账单列定义
  const billColumns = [
    { title: "结算单ID", dataIndex: "settlementId", key: "settlementId" },
    { title: "合作方ID", dataIndex: "partnerId", key: "partnerId" },
    { title: "结算单号", dataIndex: "settlementNo", key: "settlementNo" },
    { title: "结算月份", dataIndex: "settlementMonth", key: "settlementMonth" },
    { title: "任务总金额", dataIndex: "totalTaskAmount", key: "totalTaskAmount", render: (totalTaskAmount: number) => `￥${totalTaskAmount}` },
    { title: "扣款金额", dataIndex: "deductionAmount", key: "deductionAmount", render: (deductionAmount: number) => `￥${deductionAmount}` },
    { title: "结算金额", dataIndex: "settlementAmount", key: "settlementAmount", render: (settlementAmount: number) => `￥${settlementAmount}` },
    { title: "状态", dataIndex: "settlementStatus", key: "settlementStatus", render: (settlementStatus: string) => (
      <Tag color={settlementStatus === "已核对" ? "green" : settlementStatus === "待核对" ? "orange" : "blue"}>{settlementStatus}</Tag>
    )},
    { title: "申请时间", dataIndex: "applyTime", key: "applyTime" },
    { title: "确认时间", dataIndex: "checkTime", key: "checkTime" },
    { title: "付款时间", dataIndex: "payTime", key: "payTime" },
  ];

  // 计算统计数据
  const totalPartners = partners.length;
  const activePartners = partners.filter(p => p.status === 1).length;
  const disabledPartners = partners.filter(p => p.status === 0).length;
  const totalTasks = tasks.length;
  const totalTaskAmount = tasks.reduce((sum, task) => sum + (task.taskAmount || 0), 0);
  const totalBills = bills.length;
  const totalSettlementAmount = bills.reduce((sum, bill) => sum + (bill.settlementAmount || 0), 0);
  const pendingBills = bills.filter(bill => bill.settlementStatus === '待核对').length;

  return (
    <div style={{ padding: '0 24px 24px 24px', background: 'linear-gradient(135deg, #f5f7fa 0%, #e4edf5 100%)', minHeight: '100vh' }}>
      <GlobalHeader />
      <Card
        title={
          <Space>
            <TeamOutlined style={{ color: '#1890ff' }} />
            <span style={{ fontSize: '18px', fontWeight: 'bold' }}>合作方管理</span>
          </Space>
        }
        bordered={false}
        style={{ marginBottom: 24, borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
      >
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          {/* 合作方信息维护 */}
          <Tabs.TabPane tab="合作方信息维护" key="partner">
            <div style={{ marginBottom: 24 }}>
              <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={8}>
                  <Card style={{ borderRadius: 8, background: 'linear-gradient(135deg, #ffffff 0%, #e6f7ff 100%)' }}>
                    <Statistic
                      title="总合作方"
                      value={totalPartners}
                      prefix={<TeamOutlined />}
                      valueStyle={{ color: '#1890ff' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card style={{ borderRadius: 8, background: 'linear-gradient(135deg, #ffffff 0%, #f6ffed 100%)' }}>
                    <Statistic
                      title="活跃合作方"
                      value={activePartners}
                      prefix={<CheckCircleOutlined />}
                      valueStyle={{ color: '#52c41a' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card style={{ borderRadius: 8, background: 'linear-gradient(135deg, #ffffff 0%, #fff1f0 100%)' }}>
                    <Statistic
                      title="禁用合作方"
                      value={disabledPartners}
                      prefix={<CloseCircleOutlined />}
                      valueStyle={{ color: '#ff4d4f' }}
                    />
                  </Card>
                </Col>
              </Row>
              
              <div style={{ marginBottom: 20, textAlign: 'right' }}>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddPartner}>
                  新增合作方
                </Button>
              </div>
              
              <Card style={{ marginBottom: 20, borderRadius: 8 }}>
                <Form
                  form={partnerSearchForm}
                  layout="inline"
                  onFinish={handlePartnerSearch}
                >
                  <Form.Item name="partnerName" label="合作方名称">
                    <Input placeholder="请输入合作方名称" allowClear style={{ width: 200 }} />
                  </Form.Item>
                  <Form.Item name="partnerType" label="类型">
                    <Select placeholder="选择类型" allowClear style={{ width: 150 }}>
                      <Select.Option value="分果厂">分果厂</Select.Option>
                      <Select.Option value="供应商">供应商</Select.Option>
                      <Select.Option value="物流商">物流商</Select.Option>
                    </Select>
                  </Form.Item>
                  <Form.Item name="status" label="状态">
                    <Select placeholder="选择状态" allowClear style={{ width: 120 }}>
                      <Select.Option value={1}>正常</Select.Option>
                      <Select.Option value={0}>禁用</Select.Option>
                    </Select>
                  </Form.Item>
                  <Form.Item>
                    <Space>
                      <Button type="primary" icon={<SearchOutlined />} htmlType="submit">
                        搜索
                      </Button>
                      <Button icon={<ReloadOutlined />} onClick={() => handleReset(partnerSearchForm)}>
                        重置
                      </Button>
                    </Space>
                  </Form.Item>
                </Form>
              </Card>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 16 }}>
                {partners.map(partner => (
                  <Card 
                    key={partner.partnerId} 
                    style={{ 
                      borderRadius: 8, 
                      transition: 'all 0.3s',
                      background: partner.partnerType === '分果厂' ? 'linear-gradient(135deg, #ffffff 0%, #e6f7ff 100%)' : 
                                 partner.partnerType === '供应商' ? 'linear-gradient(135deg, #ffffff 0%, #f6ffed 100%)' : 
                                 'linear-gradient(135deg, #ffffff 0%, #fff7e6 100%)'
                    }}
                    hoverable
                    actions={[
                      <Button key="view" type="link" icon={<SearchOutlined />} onClick={() => handleViewPartner(partner)}>
                        查看
                      </Button>,
                      <Button key="edit" type="link" icon={<EditOutlined />} onClick={() => handleEditPartner(partner)}>
                        编辑
                      </Button>,
                      <Button key="delete" type="link" danger icon={<DeleteOutlined />} onClick={() => handleDeletePartner(partner.partnerId)}>
                        删除
                      </Button>
                    ]}
                  >
                    <Descriptions size="small" column={1}>
                      <Descriptions.Item label="合作方ID">{partner.partnerId}</Descriptions.Item>
                      <Descriptions.Item label="合作方名称">
                        <span style={{ fontWeight: 'bold' }}>{partner.partnerName}</span>
                      </Descriptions.Item>
                      <Descriptions.Item label="类型">
                        <Tag color={partner.partnerType === '分果厂' ? 'blue' : partner.partnerType === '供应商' ? 'green' : 'orange'}>
                          {partner.partnerType}
                        </Tag>
                      </Descriptions.Item>
                      <Descriptions.Item label="联系人">{partner.contactPerson}</Descriptions.Item>
                      <Descriptions.Item label="联系电话">{partner.contactPhone}</Descriptions.Item>
                      <Descriptions.Item label="状态">
                        <Tag color={partner.status === 1 ? 'green' : 'red'}>
                          {partner.status === 1 ? '正常' : '禁用'}
                        </Tag>
                      </Descriptions.Item>
                      <Descriptions.Item label="合作期限">
                        {partner.cooperationStart} 至 {partner.cooperationEnd}
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>
                ))}
                {partners.length === 0 && (
                  <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px 0' }}>
                    <Alert
                      message="暂无合作方数据"
                      description="点击上方的'新增合作方'按钮添加新的合作方"
                      type="info"
                      showIcon
                    />
                  </div>
                )}
              </div>
              
              {partners.length > 0 && (
                <div style={{ marginTop: 20, textAlign: 'center' }}>
                  <Pagination
                    current={pagination.current}
                    pageSize={pagination.pageSize}
                    total={pagination.total}
                    showSizeChanger
                    pageSizeOptions={['10', '20', '50', '100']}
                    showTotal={(total) => `共 ${total} 条记录`}
                    onChange={(page, pageSize) => {
                      loadPartnerList(page, pageSize, partnerSearchForm.getFieldsValue());
                    }}
                    onShowSizeChange={(current, pageSize) => {
                      loadPartnerList(1, pageSize, partnerSearchForm.getFieldsValue());
                    }}
                  />
                </div>
              )}
            </div>
          </Tabs.TabPane>

          {/* 任务分配与跟踪 */}
          <Tabs.TabPane tab="任务分配与跟踪" key="task">
            <div style={{ marginBottom: 24 }}>
              <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={12}>
                  <Card style={{ borderRadius: 8, background: 'linear-gradient(135deg, #ffffff 0%, #e6f7ff 100%)' }}>
                    <Statistic
                      title="总任务数"
                      value={totalTasks}
                      prefix={<FileTextOutlined />}
                      valueStyle={{ color: '#1890ff' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={12}>
                  <Card style={{ borderRadius: 8, background: 'linear-gradient(135deg, #ffffff 0%, #f6ffed 100%)' }}>
                    <Statistic
                      title="任务总金额"
                      value={totalTaskAmount}
                      prefix={<DollarOutlined />}
                      valueStyle={{ color: '#52c41a' }}
                      suffix="元"
                    />
                  </Card>
                </Col>
              </Row>
              
              <div style={{ marginBottom: 20, textAlign: 'right' }}>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAddTask}>
                  分配任务
                </Button>
              </div>
              
              <Card style={{ marginBottom: 20, borderRadius: 8 }}>
                <Form
                  form={taskSearchForm}
                  layout="inline"
                  onFinish={handleTaskSearch}
                >
                  <Form.Item name="partnerId" label="合作方ID">
                    <Input placeholder="请输入合作方ID" allowClear style={{ width: 200 }} />
                  </Form.Item>
                  <Form.Item name="taskId" label="任务ID">
                    <Input placeholder="请输入任务ID" allowClear style={{ width: 200 }} />
                  </Form.Item>
                  <Form.Item>
                    <Space>
                      <Button type="primary" icon={<SearchOutlined />} htmlType="submit">
                        搜索
                      </Button>
                      <Button icon={<ReloadOutlined />} onClick={() => handleReset(taskSearchForm)}>
                        重置
                      </Button>
                    </Space>
                  </Form.Item>
                </Form>
              </Card>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: 16 }}>
                {tasks.map(task => (
                  <Card key={task.id} style={{ borderRadius: 8, transition: 'all 0.3s' }}
                    hoverable
                    actions={[
                      <Button key="track" type="link" onClick={() => handleTrackTask(task)}>
                        跟踪
                      </Button>,
                      <Button key="edit" type="link" icon={<EditOutlined />} onClick={() => handleEditTask(task)}>
                        编辑
                      </Button>,
                      <Button key="delete" type="link" danger icon={<DeleteOutlined />} onClick={() => handleDeleteTask(task.id)}>
                        删除
                      </Button>
                    ]}
                  >
                    <Descriptions size="small" column={2}>
                      <Descriptions.Item label="任务ID">{task.taskId}</Descriptions.Item>
                      <Descriptions.Item label="合作方ID">{task.partnerId}</Descriptions.Item>
                      <Descriptions.Item label="任务金额">
                        <span style={{ color: '#52c41a', fontWeight: 'bold' }}>¥{task.taskAmount || 0}</span>
                      </Descriptions.Item>
                      <Descriptions.Item label="分配人">{task.assignUserId || '-'}</Descriptions.Item>
                      <Descriptions.Item label="分配时间" span={2}>
                        {task.assignTime || '-'}
                      </Descriptions.Item>
                      {task.remark && (
                        <Descriptions.Item label="备注" span={2}>
                          {task.remark}
                        </Descriptions.Item>
                      )}
                      <Descriptions.Item label="创建时间" span={2}>
                        {task.createTime}
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>
                ))}
                {tasks.length === 0 && (
                  <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px 0' }}>
                    <Alert
                      message="暂无任务数据"
                      description="点击上方的'分配任务'按钮添加新的任务"
                      type="info"
                      showIcon
                    />
                  </div>
                )}
              </div>
              
              {tasks.length > 0 && (
                <div style={{ marginTop: 20, textAlign: 'center' }}>
                  <Pagination
                    current={taskPagination.current}
                    pageSize={taskPagination.pageSize}
                    total={taskPagination.total}
                    showSizeChanger
                    pageSizeOptions={['10', '20', '50', '100']}
                    showTotal={(total) => `共 ${total} 条记录`}
                    onChange={(page, pageSize) => {
                      loadTaskList(page, pageSize, taskSearchForm.getFieldsValue());
                    }}
                    onShowSizeChange={(current, pageSize) => {
                      loadTaskList(1, pageSize, taskSearchForm.getFieldsValue());
                    }}
                  />
                </div>
              )}
            </div>
          </Tabs.TabPane>

          {/* 对账信息查看 */}
          <Tabs.TabPane tab="对账信息查看" key="bill">
            <div style={{ marginBottom: 24 }}>
              <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={8}>
                  <Card style={{ borderRadius: 8, background: 'linear-gradient(135deg, #ffffff 0%, #e6f7ff 100%)' }}>
                    <Statistic
                      title="总账单数"
                      value={totalBills}
                      prefix={<FileTextOutlined />}
                      valueStyle={{ color: '#1890ff' }}
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card style={{ borderRadius: 8, background: 'linear-gradient(135deg, #ffffff 0%, #f6ffed 100%)' }}>
                    <Statistic
                      title="结算总金额"
                      value={totalSettlementAmount}
                      prefix={<DollarOutlined />}
                      valueStyle={{ color: '#52c41a' }}
                      suffix="元"
                    />
                  </Card>
                </Col>
                <Col xs={24} sm={8}>
                  <Card style={{ borderRadius: 8, background: 'linear-gradient(135deg, #ffffff 0%, #fff1f0 100%)' }}>
                    <Statistic
                      title="待核对账单"
                      value={pendingBills}
                      prefix={<ClockCircleOutlined />}
                      valueStyle={{ color: '#ff4d4f' }}
                    />
                  </Card>
                </Col>
              </Row>
              
              <Card style={{ marginBottom: 20, borderRadius: 8 }}>
                <Form
                  form={billSearchForm}
                  layout="inline"
                  onFinish={handleBillSearch}
                >
                  <Form.Item name="partnerId" label="合作方ID">
                    <Input placeholder="请输入合作方ID" allowClear style={{ width: 200 }} />
                  </Form.Item>
                  <Form.Item name="settlementMonth" label="结算月份">
                    <DatePicker.MonthPicker style={{ width: 150 }} format="YYYY-MM" />
                  </Form.Item>
                  <Form.Item name="settlementStatus" label="状态">
                    <Select placeholder="选择状态" allowClear style={{ width: 120 }}>
                      <Select.Option value="待核对">待核对</Select.Option>
                      <Select.Option value="已核对">已核对</Select.Option>
                      <Select.Option value="已付款">已付款</Select.Option>
                    </Select>
                  </Form.Item>
                  <Form.Item>
                    <Space>
                      <Button type="primary" icon={<SearchOutlined />} htmlType="submit">
                        搜索
                      </Button>
                      <Button icon={<ReloadOutlined />} onClick={() => handleReset(billSearchForm)}>
                        重置
                      </Button>
                    </Space>
                  </Form.Item>
                </Form>
              </Card>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(450px, 1fr))', gap: 16 }}>
                {bills.map(bill => (
                  <Card key={bill.settlementId} style={{ borderRadius: 8, transition: 'all 0.3s' }}
                    hoverable
                    cover={
                      <div style={{ padding: '16px', background: bill.settlementStatus === '已付款' ? '#f6ffed' : bill.settlementStatus === '已核对' ? '#e6f7ff' : '#fff7e6' }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <span style={{ fontSize: '14px', color: '#666' }}>结算单号: </span>
                            <span style={{ fontWeight: 'bold' }}>{bill.settlementNo}</span>
                          </div>
                          <Tag color={bill.settlementStatus === '已付款' ? 'green' : bill.settlementStatus === '已核对' ? 'blue' : 'orange'}>
                            {bill.settlementStatus}
                          </Tag>
                        </div>
                      </div>
                    }
                  >
                    <Descriptions size="small" column={2}>
                      <Descriptions.Item label="合作方ID">{bill.partnerId}</Descriptions.Item>
                      <Descriptions.Item label="结算月份">{bill.settlementMonth}</Descriptions.Item>
                      <Descriptions.Item label="任务总金额">¥{bill.totalTaskAmount}</Descriptions.Item>
                      <Descriptions.Item label="扣款金额">¥{bill.deductionAmount}</Descriptions.Item>
                      <Descriptions.Item label="结算金额" span={2}>
                        <span style={{ color: '#52c41a', fontWeight: 'bold', fontSize: '16px' }}>¥{bill.settlementAmount}</span>
                      </Descriptions.Item>
                      <Descriptions.Item label="申请时间">{bill.applyTime}</Descriptions.Item>
                      <Descriptions.Item label="确认时间">{bill.checkTime || '-'}</Descriptions.Item>
                      <Descriptions.Item label="付款时间" span={2}>
                        {bill.payTime || '-'}
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>
                ))}
                {bills.length === 0 && (
                  <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px 0' }}>
                    <Alert
                      message="暂无对账数据"
                      description="财务人员会根据任务生成对账信息"
                      type="info"
                      showIcon
                    />
                  </div>
                )}
              </div>
              
              {bills.length > 0 && (
                <div style={{ marginTop: 20, textAlign: 'center' }}>
                  <Pagination
                    current={billPagination.current}
                    pageSize={billPagination.pageSize}
                    total={billPagination.total}
                    showSizeChanger
                    pageSizeOptions={['10', '20', '50', '100']}
                    showTotal={(total) => `共 ${total} 条记录`}
                    onChange={(page, pageSize) => {
                      loadSettlementList(page, pageSize, billSearchForm.getFieldsValue());
                    }}
                    onShowSizeChange={(current, pageSize) => {
                      loadSettlementList(1, pageSize, billSearchForm.getFieldsValue());
                    }}
                  />
                </div>
              )}
            </div>
          </Tabs.TabPane>
        </Tabs>
      </Card>

      {/* 合作方编辑模态框 */}
      <Modal
        title={modalType === "add" ? "新增合作方" : "编辑合作方"}
        open={modalVisible}
        onOk={handleSavePartner}
        onCancel={() => setModalVisible(false)}
        width={600}
        style={{ borderRadius: 8 }}
      >
        <Form form={form} layout="vertical">
          {modalType === "edit" && (
          <Form.Item
            name="partnerCode"
            label="合作方编号"
            rules={[{ required: true, message: "请输入合作方编号" }]}
          >
            <Input placeholder="请输入合作方编号" />
          </Form.Item>
          )}
          <Form.Item
            name="partnerName"
            label="合作方名称"
            rules={[{ required: true, message: "请输入合作方名称" }]}
          >
            <Input placeholder="请输入合作方名称" />
          </Form.Item>
          <Form.Item
            name="partnerType"
            label="类型"
            rules={[{ required: true, message: "请选择类型" }]}
          >
            <Select placeholder="请选择类型">
              <Select.Option value="分果厂">分果厂</Select.Option>
              <Select.Option value="供应商">供应商</Select.Option>
              <Select.Option value="物流商">物流商</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="contactPerson"
            label="联系人"
            rules={[{ required: true, message: "请输入联系人" }]}
          >
            <Input placeholder="请输入联系人" />
          </Form.Item>
          <Form.Item
            name="contactPhone"
            label="联系电话"
            rules={[{ required: true, message: "请输入联系电话" }]}
          >
            <Input placeholder="请输入联系电话" />
          </Form.Item>
          <Form.Item
            name="address"
            label="地址"
            rules={[{ required: true, message: "请输入地址" }]}
          >
            <Input placeholder="请输入地址" />
          </Form.Item>
          <Form.Item
            name="businessLicense"
            label="营业执照号"
            rules={[{ required: true, message: "请输入营业执照号" }]}
          >
            <Input placeholder="请输入营业执照号" />
          </Form.Item>
          <Form.Item
            name="taxId"
            label="税务登记号"
            rules={[{ required: true, message: "请输入税务登记号" }]}
          >
            <Input placeholder="请输入税务登记号" />
          </Form.Item>
          <Form.Item
            name="bankName"
            label="开户银行"
            rules={[{ required: true, message: "请输入开户银行" }]}
          >
            <Input placeholder="请输入开户银行" />
          </Form.Item>
          <Form.Item
            name="bankAccount"
            label="银行账号"
            rules={[{ required: true, message: "请输入银行账号" }]}
          >
            <Input placeholder="请输入银行账号" />
          </Form.Item>
          <Form.Item
            name="cooperationStart"
            label="合作开始日期"
            rules={[{ required: true, message: "请选择合作开始日期" }]}
          >
            <DatePicker style={{ width: "100%" }} placeholder="请选择合作开始日期" />
          </Form.Item>
          <Form.Item
            name="cooperationEnd"
            label="合作结束日期"
            rules={[{ required: true, message: "请选择合作结束日期" }]}
          >
            <DatePicker style={{ width: "100%" }} placeholder="请选择合作结束日期" />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: "请选择状态" }]}
          >
            <Select placeholder="请选择状态">
              <Select.Option value={1}>正常</Select.Option>
              <Select.Option value={0}>禁用</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* 任务分配模态框 */}
      <Modal
        title={taskModalType === "add" ? "分配任务" : "编辑任务分配"}
        open={taskModalVisible}
        onOk={handleSaveTask}
        onCancel={() => setTaskModalVisible(false)}
        width={500}
        style={{ borderRadius: 8 }}
      >
        <Form form={taskForm} layout="vertical">
          <Form.Item
            name="partnerId"
            label="合作方"
            rules={[{ required: true, message: "请选择合作方" }]}
          >
            <Select placeholder="请选择合作方">
              {partners.map(partner => (
                <Select.Option key={partner.partnerId} value={partner.partnerId}>
                  {partner.partnerName}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="taskId"
            label="任务"
            rules={[{ required: true, message: "请选择任务" }]}
          >
            <Select placeholder="请选择任务">
              {taskList.map(task => (
                <Select.Option key={task.value} value={task.value}>
                  {task.label}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="taskAmount"
            label="任务金额"
            rules={[{ required: true, message: "请输入任务金额" }]}
          >
            <InputNumber style={{ width: '100%' }} min={0} placeholder="请输入任务金额" />
          </Form.Item>
          <Form.Item
            name="remark"
            label="备注"
          >
            <Input.TextArea rows={3} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 合作方详情模态框 */}
      <Modal
        title={<Space><SearchOutlined />合作方详情</Space>}
        open={partnerDetailVisible}
        onCancel={() => setPartnerDetailVisible(false)}
        footer={null}
        width={700}
        style={{ borderRadius: 8 }}
      >
        {selectedPartner && (
          <div>
            <Card style={{ marginBottom: 20, background: selectedPartner.partnerType === '分果厂' ? 'linear-gradient(135deg, #ffffff 0%, #e6f7ff 100%)' : 
                                 selectedPartner.partnerType === '供应商' ? 'linear-gradient(135deg, #ffffff 0%, #f6ffed 100%)' : 
                                 'linear-gradient(135deg, #ffffff 0%, #fff7e6 100%)' }}
            >
              <Descriptions column={2} bordered>
                <Descriptions.Item label="合作方ID" span={2}>
                  <span style={{ fontWeight: 'bold' }}>{selectedPartner.partnerId}</span>
                </Descriptions.Item>
                <Descriptions.Item label="合作方编号">{selectedPartner.partnerCode}</Descriptions.Item>
                <Descriptions.Item label="合作方名称">
                  <span style={{ fontWeight: 'bold' }}>{selectedPartner.partnerName}</span>
                </Descriptions.Item>
                <Descriptions.Item label="类型">
                  <Tag color={selectedPartner.partnerType === '分果厂' ? 'blue' : selectedPartner.partnerType === '供应商' ? 'green' : 'orange'}>
                    {selectedPartner.partnerType}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="状态">
                  <Tag color={selectedPartner.status === 1 ? 'green' : 'red'}>
                    {selectedPartner.status === 1 ? '正常' : '禁用'}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="联系人">{selectedPartner.contactPerson}</Descriptions.Item>
                <Descriptions.Item label="联系电话">{selectedPartner.contactPhone}</Descriptions.Item>
                <Descriptions.Item label="地址">{selectedPartner.address}</Descriptions.Item>
                <Descriptions.Item label="营业执照号">{selectedPartner.businessLicense}</Descriptions.Item>
                <Descriptions.Item label="税务登记号">{selectedPartner.taxId}</Descriptions.Item>
                <Descriptions.Item label="开户银行">{selectedPartner.bankName}</Descriptions.Item>
                <Descriptions.Item label="银行账号">{selectedPartner.bankAccount}</Descriptions.Item>
                <Descriptions.Item label="合作开始日期">{selectedPartner.cooperationStart}</Descriptions.Item>
                <Descriptions.Item label="合作结束日期">{selectedPartner.cooperationEnd}</Descriptions.Item>
                <Descriptions.Item label="创建时间">{selectedPartner.createTime || '-'}</Descriptions.Item>
                <Descriptions.Item label="更新时间">{selectedPartner.updateTime || '-'}</Descriptions.Item>
              </Descriptions>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CooperationPage;