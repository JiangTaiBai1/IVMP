// src/pages/user/list.tsx
import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Space,
  Input,
  Card,
  Tag,
  Switch,
  Modal,
  Form,
  Select,
  message,
  Row,
  Col,
  Tooltip,
  Badge,
  Avatar,
  Dropdown,
  Menu,
  Empty,
  Spin,
  Divider,
  Tabs,
  Timeline,
  Statistic,
} from "antd";
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  ExportOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  TeamOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
  DownloadOutlined,
  PrinterOutlined,
  MessageOutlined,
  FieldTimeOutlined,
  GiftOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { userApi } from "@/services/xm/userApi";
import ReactECharts from 'echarts-for-react';
import dayjs from "dayjs";

const { TabPane } = Tabs;
const { Option } = Select;

// 类型定义
  // 用户数据接口 - 对应数据库 xm_sys_user 表
  interface User {
    userId: string;           // 用户/员工唯一标识
    userName: string;         // 真实姓名
    account: string;          // 登录账号
    phone: string;            // 手机号
    roleId: string;           // 关联角色ID
    roleName: string;         // 角色名称（关联xm_sys_role表）
    userStatus: number;       // 账号状态（1-正常，0-禁用）
    createTime?: string;      // 创建时间
    updateTime?: string;      // 更新时间
    avatar?: string;          // 头像URL
    // 采摘管理扩展字段
    todayPickWeight?: number; // 今日采摘重量(kg)
    totalPickWeight?: number; // 累计采摘重量(kg)
    workArea?: string;        // 工作区域/果园片区
    checkInStatus?: number;   // 考勤状态（0-未打卡，1-已上班，2-已下班）
    // 班组信息
    teamId?: string;          // 班组ID
    teamName?: string;        // 班组名称
  }

  // 角色数据接口
  interface Role {
    roleId: string;
    roleName: string;
    roleIntro?: string;
  }

const UserList: React.FC = () => {
  // 状态管理
  const [list, setList] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useState({
    pageNum: 1,
    pageSize: 10,
    keyword: "",
    workType: "",
    status: "",
  });
  
  // 筛选状态
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchText, setSearchText] = useState<string>('');

  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();
  const [roleList, setRoleList] = useState<Role[]>([]);
  const [userIdToTeamNameMap, setUserIdToTeamNameMap] = useState<Map<string, string>>(new Map());
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userDetailVisible, setUserDetailVisible] = useState(false);



  // 获取角色列表
  const fetchRoleList = async (): Promise<Role[]> => {
    try {
      const res = await userApi.getRoleList({ pageNum: 1, pageSize: 100 });
      
      // 处理响应数据：request拦截器已经将数据转换为 { list, total } 格式
      let dataList: any[] = [];
      if (res && (res as any).list) {
        // 拦截器转换后的格式：{ list, total }
        dataList = (res as any).list;
      } else {
        // 原始响应格式：{ code, rows, total } 或 { code, data: { rows, total } }
        dataList = (res as any).rows || (res as any).data?.rows || (res as any).list || (res as any).data?.list || [];
      }
      
      // 统一角色字段名（后端返回下划线命名，前端使用驼峰命名）
      dataList = dataList.map((item: any) => ({
        ...item,
        roleId: String(item.roleId || ''),
        roleName: item.roleName || '未知角色',
        roleIntro: item.roleIntro || '',
      }));
      
      console.log('角色列表数据:', dataList);
      setRoleList(dataList);
      return dataList;
    } catch (error: any) {
      console.error("获取角色列表失败：", error);
      message.error("获取角色列表失败");
      return [];
    }
  };

  // 获取用户列表
  const fetchUserList = async (searchParams?: any, roles?: Role[]) => {
    try {
      setLoading(true);
      const currentParams = searchParams || params;
      // 使用传入的角色列表或当前state中的角色列表
      const currentRoles = roles || roleList;
      
      // 构建API查询参数
      const apiParams: any = {
        pageNum: currentParams.pageNum,
        pageSize: currentParams.pageSize, // 使用实际的分页参数
      };
      
      // 添加keyword搜索（支持账号、姓名、手机号模糊搜索）
      if (currentParams.keyword) {
        apiParams.keyword = currentParams.keyword;
      }
      
      // 添加角色筛选
      if (currentParams.workType) {
        apiParams.roleId = currentParams.workType;
      }
      
      // 添加状态筛选
      if (currentParams.status !== undefined && currentParams.status !== '') {
        apiParams.userStatus = currentParams.status;
      }
      
      console.log('API请求参数:', apiParams);
      const res = await userApi.getUserListDetail(apiParams);
      
      // 处理响应数据：request拦截器已经将数据转换为 { list, total } 格式
      // 或者保持原始格式 { code, rows, total }
      let dataList: any[] = [];
      
      if (res && res.list) {
        // 拦截器转换后的格式：{ list, total }
        dataList = res.list;
      } else if (res && (res.code === 200 || res.data || res.rows)) {
        // 原始响应格式：{ code, rows, total } 或 { code, data: { rows, total } }
        dataList = res.rows || res.data?.rows || res.data?.list || res.data || [];
      }
      
      // 首先统一字段名（后端返回下划线命名，前端使用驼峰命名）
      dataList = dataList.map((item: any) => ({
        ...item,
        userId: item.userId,
        userName: item.userName,
        account: item.account,
        phone: item.phone,
        roleId: String(item.roleId || ''),
        userStatus: item.userStatus ?? 1,
        createTime: item.createTime,
        updateTime: item.updateTime,
        todayPickWeight: item.todayPickWeight || 0,
        totalPickWeight: item.totalPickWeight || 0,
        workArea: item.workArea || '-',
        checkInStatus: item.checkInStatus || 0,
      }));

      // 为每个用户添加 roleName（根据 roleId 从 roleList 中查找）
      dataList = dataList.map((item: User) => {
        const role = currentRoles.find((r: Role) => r.roleId === item.roleId);
        return {
          ...item,
          roleName: role ? role.roleName : item.roleName || '未知角色',
        };
      });
      
      // 只显示特定角色：采摘员、搬运工、司机、无人机操作员
      console.log('过滤前的用户数据:', dataList.map(item => ({ userName: item.userName, roleName: item.roleName })));
      
      dataList = dataList.filter((item: User) => {
        const roleName = item.roleName || '';
        const account = item.account || '';
        // 只保留指定角色
        const allowedRoles = ['采摘员', '搬运工', '司机', '无人机操作员'];
        const isAllowed = allowedRoles.includes(roleName) &&
               account !== 'admin' &&
               account !== 'administrator';
        if (isAllowed) {
          console.log('保留用户:', item.userName, '角色:', roleName);
        } else {
          console.log('过滤用户:', item.userName, '角色:', roleName);
        }
        return isAllowed;
      });
      
      console.log('过滤后的用户数据:', dataList.map(item => ({ userName: item.userName, roleName: item.roleName })));
      
      console.log('用户数据（含角色，已过滤管理员）:', dataList);
      console.log('roleList:', currentRoles);

      setList(dataList);
      // 从响应中获取总数量，确保分页显示正确
      const totalCount = res.total || res.data?.total || 0;
      setTotal(totalCount);
    } catch (error) {
      console.error('获取用户列表失败:', error);
      message.error('获取用户列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 初始化加载 - 先获取角色列表，再获取用户列表（确保用户数据能正确映射角色信息）
  useEffect(() => {
    const init = async () => {
      const roles = await fetchRoleList();
      fetchUserList(params, roles);
    };
    init();
  }, []);

  // 搜索
  const handleSearch = () => {
    const newParams = { ...params, pageNum: 1 };
    setParams(newParams);
    fetchUserList(newParams);
  };

  // 重置
  const handleReset = () => {
    const newParams = { pageNum: 1, pageSize: 10, keyword: "", workType: "", status: "" };
    setParams(newParams);
    setRoleFilter('all');
    setStatusFilter('all');
    setSearchText('');
    fetchUserList(newParams);
  };

  // 分页变化
  const handleTableChange = (pagination: any) => {
    const newParams = {
      ...params,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    };
    setParams(newParams);
    fetchUserList(newParams);
  };

  // 打开模态框
  const handleOpenModal = (user?: User) => {
    setEditingUser(user);
    if (user) {
      form.setFieldsValue({
        userName: user.userName,
        account: user.account,
        roleId: user.roleId,
        userStatus: user.userStatus,
        phone: user.phone,
        email: user.email,
      });
    } else {
      form.resetFields();
    }
    setModalVisible(true);
  };

  // 保存员工信息
  const handleSaveUser = async (values: any) => {
    try {
      if (editingUser) {
        // 编辑员工 - 使用PUT /xm/user
        await userApi.updateUser({
          userId: editingUser.userId,
          userName: values.userName,
          account: values.account,
          roleId: values.roleId,
          userStatus: values.userStatus,
          phone: values.phone,
          email: values.email,
        });
        message.success("修改成功");
        setModalVisible(false);
        fetchUserList(params);
      } else {
        // 检查姓名是否重复
        const isNameDuplicate = list.some(user => user.userName === values.userName);
        
        if (isNameDuplicate) {
          // 弹出确认对话框
          Modal.confirm({
            title: "姓名重复",
            content: `姓名"${values.userName}"已存在，确定要继续添加吗？`,
            onOk: async () => {
              // 根据角色生成有规律的ID
              const generateUserId = () => {
                const prefix = getRolePrefix(values.roleId);
                const num = Date.now().toString().slice(-3);
                return `${prefix}${num.padStart(3, '0')}`;
              };

              await userApi.addUser({
                userId: generateUserId(),
                userName: values.userName,
                account: values.account,
                password: values.password,
                roleId: values.roleId,
                userStatus: values.userStatus,
                phone: values.phone,
                email: values.email,
              });
              message.success("新增成功");
              setModalVisible(false);
              fetchUserList(params);
            },
            onCancel: () => {
              // 取消添加
            }
          });
        } else {
          // 姓名不重复，直接添加
          // 根据角色生成有规律的ID
          const generateUserId = () => {
            const prefix = getRolePrefix(values.roleId);
            const num = Date.now().toString().slice(-3);
            return `${prefix}${num.padStart(3, '0')}`;
          };

          await userApi.addUser({
            userId: generateUserId(),
            userName: values.userName,
            account: values.account,
            password: values.password,
            roleId: values.roleId,
            userStatus: values.userStatus,
            phone: values.phone,
            email: values.email,
          });
          message.success("新增成功");
          setModalVisible(false);
          fetchUserList(params);
        }
      }
    } catch (error: any) {
      console.error("保存失败：", error);
      // 错误已经在响应拦截器中处理，这里不再重复显示
      // 只记录日志，不显示错误消息
    }
  };

  // 处理保存（用于Modal的onOk）
  const handleSave = () => {
    form.validateFields().then(values => {
      handleSaveUser(values);
    }).catch(info => {
      console.log('验证失败:', info);
    });
  };

  // 删除员工
  const handleDelete = (userId: string) => {
    Modal.confirm({
      title: "确认删除",
      content: "确定要删除该员工吗？",
      onOk: async () => {
        try {
          await userApi.deleteUser(userId);
          message.success("删除成功");
          fetchUserList(params);
        } catch (error) {
          console.error("删除失败：", error);
          message.error("删除失败");
        }
      },
    });
  };

  // 切换状态
  const handleStatusChange = async (userId: string, checked: boolean) => {
    try {
      // 找到当前用户数据
      const user = list.find(u => u.userId === userId);
      if (!user) return;

      // 调用updateUser接口更新状态
      await userApi.updateUser({
        userId: userId,
        userName: user.userName,
        account: user.account,
        roleId: user.roleId,
        userStatus: checked ? 1 : 0,
        phone: user.phone,
      });
      message.success("状态更新成功");
      fetchUserList(params);
    } catch (error) {
      console.error("状态更新失败：", error);
      message.error("状态更新失败");
    }
  };

  // 查看员工详情
  const handleViewUser = (user: User) => {
    setSelectedUser(user);
    setUserDetailVisible(true);
  };

  // 根据角色生成有规律的ID
  const getRolePrefix = (roleId: string): string => {
    console.log('=== 开始生成角色前缀 ===');
    console.log('输入的角色ID:', roleId);
    console.log('当前角色列表:', roleList);
    console.log('角色列表长度:', roleList.length);
    
    let prefix = 'FGY'; // 默认前缀
    
    // 方法1：根据角色ID在角色列表中查找
    const role = roleList.find(r => r.roleId === roleId);
    if (role) {
      console.log('根据角色ID找到的角色:', role);
      switch (role.roleName) {
        case '采摘员':
          prefix = 'CZY';
          break;
        case '打包工':
        case '打包员':
          prefix = 'DBG';
          break;
        case '司机':
          prefix = 'SJ';
          break;
        case '分果厂':
          prefix = 'FGC';
          break;
        case '管理员':
          prefix = 'GLY';
          break;
        case '财务':
          prefix = 'CW';
          break;
        case '采摘总负责人':
        case '采摘总负责':
          prefix = 'CZZF';
          break;
        case '搬运工':
          prefix = 'BYG';
          break;
        case '无人机操作员':
          prefix = 'WRJCZY';
          break;
        case '分果员':
          prefix = 'FGY';
          break;
        default:
          prefix = 'FGY';
      }
      console.log('通过角色列表确定的前缀:', prefix);
    } else {
      // 方法2：直接根据角色ID字符串内容判断
      console.log('在角色列表中未找到角色，尝试根据角色ID字符串判断');
      const roleIdStr = String(roleId);
      if (roleIdStr.includes('采摘')) {
        prefix = 'CYY';
        console.log('根据角色ID字符串确定的前缀:', prefix);
      } else if (roleIdStr.includes('打包')) {
        prefix = 'DBG';
        console.log('根据角色ID字符串确定的前缀:', prefix);
      } else if (roleIdStr.includes('司机')) {
        prefix = 'SJ';
        console.log('根据角色ID字符串确定的前缀:', prefix);
      } else if (roleIdStr.includes('分果厂')) {
        prefix = 'FGC';
        console.log('根据角色ID字符串确定的前缀:', prefix);
      } else if (roleIdStr.includes('管理员')) {
        prefix = 'GLY';
        console.log('根据角色ID字符串确定的前缀:', prefix);
      } else if (roleIdStr.includes('财务')) {
        prefix = 'CW';
        console.log('根据角色ID字符串确定的前缀:', prefix);
      } else if (roleIdStr.includes('总负责')) {
        prefix = 'CZZF';
        console.log('根据角色ID字符串确定的前缀:', prefix);
      } else if (roleIdStr.includes('搬运')) {
        prefix = 'BYG';
        console.log('根据角色ID字符串确定的前缀:', prefix);
      } else if (roleIdStr.includes('无人机')) {
        prefix = 'WRJ';
        console.log('根据角色ID字符串确定的前缀:', prefix);
      } else if (roleIdStr.includes('分果')) {
        prefix = 'FGY';
        console.log('根据角色ID字符串确定的前缀:', prefix);
      } else {
        // 方法3：如果以上都失败，根据选择的角色名称（从表单值中获取）
        console.log('无法从角色ID中提取角色类型，使用默认前缀');
      }
    }
    
    console.log('最终生成的前缀:', prefix);
    console.log('=== 结束生成角色前缀 ===');
    return prefix;
  };

  // 导出数据
  const handleExport = async () => {
    try {
      setLoading(true);
      
      // 获取token
      const token = localStorage.getItem("token") || "";
      
      // 构建查询参数
      const queryParams = new URLSearchParams();
      if (params.keyword) queryParams.append('keyword', params.keyword);
      if (params.workType) queryParams.append('roleId', params.workType);
      if (params.status !== '') queryParams.append('status', params.status);
      
      // 使用原生fetch导出文件（绕过响应拦截器）
      const response = await fetch(`/prod-api/user/export?${queryParams.toString()}`, {
        method: 'GET',
        headers: {
          'Authorization': token.startsWith('Bearer ') ? token : `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error(`导出失败: ${response.status} ${response.statusText}`);
      }
      
      // 获取文件blob
      const blob = await response.blob();
      
      // 处理文件下载
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      // 从响应头获取文件名，或使用默认名称
      const contentDisposition = response.headers.get('content-disposition');
      let filename = `员工列表_${dayjs().format('YYYY-MM-DD_HH-mm-ss')}.xlsx`;
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = decodeURIComponent(filenameMatch[1].replace(/['"]/g, ''));
        }
      }
      
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      
      // 清理
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      message.success("导出成功");
    } catch (error) {
      console.error("导出失败：", error);
      message.error(error instanceof Error ? error.message : "导出失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  };

  // 发送消息
  const handleSendMessage = (user: User) => {
    message.info(`正在向${user.userName}发送消息...`);
  };

  // 图表配置：工种分布环形图
  // 表格列定义 - 适配采摘总负责人管理需求
  const columns = [
    {
      title: "员工信息",
      key: "userInfo",
      width: 180,
      render: (_: any, record: User) => (
        <Space direction="vertical" size={2}>
          <Space>
            <Space direction="vertical" size={0}>
              <span style={{ fontWeight: 600 }}>{record.userName}</span>
              <span style={{ fontSize: 12, color: '#999' }}>{record.userId}</span>
            </Space>
          </Space>
        </Space>
      )
    },
    {
      title: "登录账号",
      dataIndex: "account",
      key: "account",
      width: 120,
      render: (account: string) => (
        <span style={{ fontFamily: 'monospace', color: '#666' }}>{account}</span>
      )
    },
    {
      title: "角色/工种",
      dataIndex: "roleName",
      key: "roleName",
      width: 120,
      render: (roleName: string) => {
        const colorMap: Record<string, string> = {
          '采摘员': '#E57373',
          '打包工': '#8D6E63',
          '司机': '#4FC3F7',
          '分果厂': '#FFB74D',
          '管理员': '#9575CD',
          '财务': '#F06292',
          '采摘总负责人': '#43A047',
          '搬运工': '#FF8A65',
          '无人机操作员': '#64B5F6',
          '分果员': '#BA68C8',
          'admin': '#78909C',
        };
        return <Tag color={colorMap[roleName] || 'default'}>{roleName || '未分配'}</Tag>;
      }
    },
    {
      title: "手机号",
      dataIndex: "phone",
      key: "phone",
      width: 130,
      render: (phone: string) => (
        <Space>
          <PhoneOutlined style={{ color: '#52c41a' }} />
          <span>{phone}</span>
        </Space>
      )
    },

    {
      title: "状态",
      dataIndex: "userStatus",
      key: "userStatus",
      width: 100,
      render: (userStatus: number, record: User) => (
        <Switch
          checked={userStatus === 1}
          onChange={(checked) => handleStatusChange(record.userId, checked)}
          checkedChildren="启用"
          unCheckedChildren="禁用"
        />
      )
    },
    {
       title: "创建时间",
       dataIndex: "createTime",
       key: "createTime",
       width: 160,
       render: (createTime: string) => (
         <Space>
           <CalendarOutlined style={{ color: '#999' }} />
           <span style={{ fontSize: 12, color: '#666' }}>
             {createTime ? dayjs(createTime).format('YYYY-MM-DD HH:mm') : '-'}
           </span>
         </Space>
       )
     },
    {
      title: "操作",
      key: "action",
      width: 150,
      fixed: 'right' as const,
      render: (_: any, record: User) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleOpenModal(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.userId)}
          >
            删除
          </Button>
        </Space>
      )
    }
  ];

  // 图表数据处理
  const getRoleDistribution = () => {
    const roleMap: Record<string, number> = {};
    list.forEach(user => {
      const roleName = user.roleName || '未分配';
      roleMap[roleName] = (roleMap[roleName] || 0) + 1;
    });
    return Object.entries(roleMap).map(([name, value]) => ({ name, value }));
  };

  const getStatusDistribution = () => {
    const statusMap = {
      启用: 0,
      禁用: 0
    };
    list.forEach(user => {
      if (user.userStatus === 1) {
        statusMap.启用 += 1;
      } else {
        statusMap.禁用 += 1;
      }
    });
    return Object.entries(statusMap).map(([name, value]) => ({ name, value }));
  };

  // 图表配置
  const roleDistributionOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'horizontal',
      bottom: 10,
      data: getRoleDistribution().map(item => item.name)
    },
    series: [
      {
        name: '工种分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '18',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: getRoleDistribution()
      }
    ]
  };

  const statusDistributionOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'horizontal',
      bottom: 10,
      data: getStatusDistribution().map(item => item.name)
    },
    series: [
      {
        name: '状态分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '18',
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: getStatusDistribution()
      }
    ]
  };

  return (
    <div style={{ padding: 24, background: 'linear-gradient(135deg, #eef4ff 0%, #f7fbff 45%, #f3f8ff 100%)', minHeight: '100vh' }}>
      <Card
        bordered={false}
        style={{
          marginBottom: 20,
          borderRadius: 18,
          background: 'linear-gradient(135deg, #eef5ff 0%, #e0eeff 45%, #e9e9ff 100%)',
          border: '1px solid #dbeafe',
          boxShadow: '0 10px 24px rgba(59, 130, 246, 0.12)',
        }}
        bodyStyle={{ padding: '20px 24px' }}
      >
        <div style={{ color: '#1e3a8a', fontSize: 24, fontWeight: 700, letterSpacing: 0.5 }}>采摘员工管理</div>
        <div style={{ color: '#475569', marginTop: 6, fontSize: 13 }}>
          统一管理员工账号、角色分配、班组信息与在岗状态
        </div>
      </Card>
      {/* 统计卡片和图表 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card 
            style={{ 
              borderRadius: 16, 
              background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              border: '1px solid #e5e7eb'
            }}
            hoverable
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)';
              (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.1)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
              (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.06)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '6px' }}>总员工数</div>
                <div style={{ fontSize: '36px', fontWeight: '700', color: '#1f2937' }}>
                  {list.length}
                </div>
              </div>
              <div style={{ 
                width: '56px',
                height: '56px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
              }}>
                <TeamOutlined style={{ fontSize: '24px', color: '#fff' }} />
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card 
            style={{ 
              borderRadius: 16, 
              background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
              boxShadow: '0 4px 20px rgba(16, 185, 129, 0.15)',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              border: '1px solid #a7f3d0'
            }}
            hoverable
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)';
              (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(16, 185, 129, 0.2)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
              (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(16, 185, 129, 0.15)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '13px', color: '#065f46', marginBottom: '6px' }}>启用员工</div>
                <div style={{ fontSize: '36px', fontWeight: '700', color: '#064e3b' }}>
                  {list.filter(u => u.userStatus === 1).length}
                </div>
              </div>
              <div style={{ 
                width: '56px',
                height: '56px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
              }}>
                <CheckCircleOutlined style={{ fontSize: '24px', color: '#fff' }} />
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card 
            style={{ 
              borderRadius: 16, 
              background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
              boxShadow: '0 4px 20px rgba(239, 68, 68, 0.15)',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              border: '1px solid #fecaca'
            }}
            hoverable
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)';
              (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(239, 68, 68, 0.2)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
              (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(239, 68, 68, 0.15)';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '13px', color: '#991b1b', marginBottom: '6px' }}>禁用员工</div>
                <div style={{ fontSize: '36px', fontWeight: '700', color: '#7f1d1d' }}>
                  {list.filter(u => u.userStatus === 0).length}
                </div>
              </div>
              <div style={{ 
                width: '56px',
                height: '56px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
              }}>
                <ExclamationCircleOutlined style={{ fontSize: '24px', color: '#fff' }} />
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 图表区域 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} md={12}>
          <Card 
            title="工种分布" 
            bordered={false} 
            style={{ 
              borderRadius: 16, 
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease'
            }}
            hoverable
          >
            <ReactECharts option={roleDistributionOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card 
            title="状态分布" 
            bordered={false} 
            style={{ 
              borderRadius: 16, 
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease'
            }}
            hoverable
          >
            <ReactECharts option={statusDistributionOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>

      {/* 员工列表 */}
      <Card
        title={<Space><TeamOutlined style={{ fontSize: '18px', color: '#1890ff' }} />员工列表</Space>}
        bordered={false}
        style={{ 
          marginBottom: 24,
          borderRadius: 16,
          boxShadow: '0 10px 28px rgba(15, 23, 42, 0.08)'
        }}
        bodyStyle={{ padding: 18 }}
      >
        {/* 搜索和筛选区域 */}
        <div
          style={{
            marginBottom: 16,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center',
            background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)',
            border: '1px solid #e2e8f0',
            borderRadius: 14,
            padding: 12,
          }}
        >
          <Input
            placeholder="搜索姓名/账号/手机号"
            value={params.keyword}
            onChange={(e) => setParams({ ...params, keyword: e.target.value })}
            style={{ width: 240, borderRadius: 10 }}
            prefix={<SearchOutlined />}
            allowClear
            onPressEnter={handleSearch}
          />
          <Select
              placeholder="工种"
              style={{ width: 140 }}
              allowClear
              value={params.workType || undefined}
              onChange={(v) => setParams({ ...params, workType: v })}
            >
              {roleList
                .filter(role => {
                  // 只显示允许的角色
                  const allowedRoles = ['采摘员', '搬运工', '司机', '无人机操作员'];
                  return allowedRoles.includes(role.roleName);
                })
                .map(role => (
                  <Option key={role.roleId} value={role.roleId}>
                    {role.roleName}
                  </Option>
                ))}
            </Select>
          <Select
            placeholder="状态"
            style={{ width: 100 }}
            allowClear
            value={params.status !== '' ? params.status : undefined}
            onChange={(v) => setParams({ ...params, status: v })}
          >
            <Option value={1}>启用</Option>
            <Option value={0}>禁用</Option>
          </Select>
          <Button type="primary" onClick={handleSearch} style={{ borderRadius: 10 }}>查询</Button>
          <Button onClick={handleReset} style={{ borderRadius: 10 }}>重置</Button>
          <div style={{ marginLeft: 'auto' }}>
            <Space>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()} style={{ borderRadius: 10 }}>
                新增
              </Button>
              <Button icon={<DownloadOutlined />} onClick={handleExport} style={{ borderRadius: 10 }}>导出</Button>
            </Space>
          </div>
        </div>
        
        {/* 员工表格 */}
        <Table
          columns={columns}
          dataSource={list}
          rowKey="userId"
          loading={loading}
          style={{ borderRadius: 12, overflow: 'hidden' }}
          rowClassName={(_, index) => (index % 2 === 0 ? 'table-row-light' : 'table-row-deep')}
          pagination={{
            current: params.pageNum,
            pageSize: params.pageSize,
            total: total,
            showTotal: (total) => `共 ${total} 条`,
            showSizeChanger: true,
            showQuickJumper: true,
            style: { marginTop: 16 }
          }}
          onChange={handleTableChange}
        />
      </Card>

      {/* 新增/编辑模态框 */}
      <Modal
        title={editingUser ? "编辑员工" : "新增员工"}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => setModalVisible(false)}
        width={600}
        okText="保存"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="userName"
                label="真实姓名"
                rules={[{ required: true, message: "请输入真实姓名" }]}
              >
                <Input placeholder="请输入真实姓名" prefix={<UserOutlined />} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="account"
                label="登录账号"
                rules={[{ required: true, message: "请输入登录账号" }]}
              >
                <Input placeholder="请输入登录账号" disabled={!!editingUser} />
              </Form.Item>
            </Col>
          </Row>

          {!editingUser && (
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="password"
                  label="密码"
                  rules={[{ required: true, message: "请输入密码" }]}
                >
                  <Input.Password placeholder="请输入密码" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="confirmPassword"
                  label="确认密码"
                  dependencies={['password']}
                  rules={[
                    { required: true, message: "请确认密码" },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue('password') === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error('两次输入的密码不一致'));
                      },
                    }),
                  ]}
                >
                  <Input.Password placeholder="请再次输入密码" />
                </Form.Item>
              </Col>
            </Row>
          )}

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="手机号"
                rules={[
                  { required: true, message: "请输入手机号" },
                  { pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号" }
                ]}
              >
                <Input placeholder="请输入手机号" prefix={<PhoneOutlined />} maxLength={11} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="roleId"
                label="角色/工种"
                rules={[{ required: true, message: "请选择角色" }]}
              >
                <Select placeholder="请选择角色">
                  {roleList
                    .filter((role) => {
                      // 只显示允许的角色
                      const allowedRoles = ['采摘员', '搬运工', '司机', '无人机操作员'];
                      return allowedRoles.includes(role.roleName);
                    })
                    .map((role) => (
                      <Select.Option key={role.roleId} value={role.roleId}>
                        {role.roleName}
                      </Select.Option>
                    ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="userStatus" label="账号状态" initialValue={1}>
                <Select>
                  <Select.Option value={1}>正常</Select.Option>
                  <Select.Option value={0}>禁用</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>


    </div>
  );
};

export default UserList;