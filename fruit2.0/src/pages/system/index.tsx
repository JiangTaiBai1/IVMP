import React, { useMemo, useState, useEffect } from "react";
import {
  Card,
  Tabs,
  Table,
  Button,
  Space,
  Input,
  Modal,
  Form,
  Select,
  Tag,
  message,
  Row,
  Col,
  Statistic,
  Badge,
  Tooltip,
  Popconfirm,
  Avatar,
  Checkbox,
  Spin,
} from "antd";
import {
  UserOutlined,
  LockOutlined,
  SettingOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  SafetyOutlined,
  HistoryOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
  DownloadOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  KeyOutlined,
} from "@ant-design/icons";
import { userApi } from '@/services/xm/userApi';
import baseApi from '@/services/xm/baseApi';

const { TabPane } = Tabs;
const { Option } = Select;
const { OptGroup } = Select;

const splitCommaText = (value: any) =>
  String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(item => item && item !== '-');


type RoleRecord = {
  roleId?: React.Key;
  roleName?: string;
  roleDesc?: string;
  [key: string]: any;
};

type PermissionRecord = {
  userId?: React.Key;
  userName?: string;
  account?: string;
  roleName?: string;
  roleIntro?: string;
  permissionIds?: string;
  permissionNames?: string;
  userStatus?: number | string;
  [key: string]: any;
};

type LogRecord = {
  logId?: React.Key;
  operatorName?: string;
  operationType?: string;
  operationContent?: string;
  ip?: string;
  operationTime?: string;
  status?: number | string;
  [key: string]: any;
};

const SystemManagementPage = () => {
  const [activeTab, setActiveTab] = useState("roles");
  const [roles, setRoles] = useState<any[]>([]);
  const [permissions, setPermissions] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState("add");
  const [currentRole, setCurrentRole] = useState<any>(null);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [logSearchKeyword, setLogSearchKeyword] = useState("");
  const [permissionSearchText, setPermissionSearchText] = useState("");
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [logModalVisible, setLogModalVisible] = useState(false);
  const [logForm] = Form.useForm();

  // 权限分配相关状态
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [permissionForm] = Form.useForm();
  const [allPermissions, setAllPermissions] = useState<any[]>([]);
  const [rolePermissions, setRolePermissions] = useState<any[]>([]);
  const [rolePermissionRelations, setRolePermissionRelations] = useState<any[]>([]);
  const [groupedPermissions, setGroupedPermissions] = useState<Map<string, any[]>>(new Map());
  const [permissionSearchKeyword, setPermissionSearchKeyword] = useState('');
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());

  const permissionStats = useMemo(() => {
    // 使用 allPermissions 作为权限数量的数据源，与分配权限弹窗保持一致
    return {
      userCount: permissions.length,
      uniquePermissionCount: allPermissions.length,
    };
  }, [permissions, allPermissions]);

  // 一级类别映射
  const categoryMap: { [key: string]: string[] } = {
    '任务': ['任务', 'task', 'Task'],
    '分果': ['分果', 'sort', 'Sort', 'grading', 'Grading'],
    '运输': ['运输', 'transport', 'Transport', 'ship', 'Ship'],
    '合作方': ['合作方', 'partner', 'Partner', 'supplier', 'Supplier'],
    '工资': ['工资', 'salary', 'Salary', 'wage', 'Wage'],
    '打包': ['打包', 'pack', 'Pack', 'package', 'Package'],
    '扫描交接': ['扫描', '交接', 'scan', 'Scan', 'handover', 'Handover'],
    '损耗': ['损耗', 'loss', 'Loss', 'waste', 'Waste'],
    '日志': ['日志', 'log', 'Log', 'record', 'Record'],
    '无人机设备': ['无人机', '设备', 'drone', 'Drone', 'device', 'Device', 'equipment', 'Equipment'],
    '月度盈亏': ['月度', '盈亏', 'monthly', 'Monthly', 'profit', 'Profit', 'loss', 'Loss'],
    '水果库存': ['水果', '库存', 'fruit', 'Fruit', 'inventory', 'Inventory', 'stock', 'Stock'],
    '水果等级': ['水果', '等级', 'fruit', 'Fruit', 'grade', 'Grade', 'level', 'Level'],
    '物流': ['物流', 'logistics', 'Logistics', 'shipping', 'Shipping'],
    '箱单': ['箱单', 'box', 'Box', 'order', 'Order', 'list', 'List'],
    '粗分': ['粗分', 'rough', 'Rough', 'sort', 'Sort'],
    '结算': ['结算', 'settlement', 'Settlement', 'payment', 'Payment'],
    '考勤': ['考勤', 'attendance', 'Attendance', 'check', 'Check'],
    '耗材库存': ['耗材', '库存', 'consumable', 'Consumable', 'inventory', 'Inventory', 'stock', 'Stock'],
    '薪资': ['薪资', 'salary', 'Salary', 'wage', 'Wage'],
    '补货申请': ['补货', '申请', 'replenish', 'Replenish', 'apply', 'Apply', 'request', 'Request'],
    '规划': ['规划', 'plan', 'Plan', 'planning', 'Planning'],
    '订单': ['订单', 'order', 'Order'],
    '财务': ['财务', 'finance', 'Finance', 'account', 'Account'],
    '质检': ['质检', 'quality', 'Quality', 'inspection', 'Inspection'],
    '采摘': ['采摘', 'harvest', 'Harvest', 'pick', 'Pick']
  };

  // 将权限按模块分组
  const groupPermissionsByModule = (permissionsList: any[]) => {
    const groups = new Map<string, any[]>();

    permissionsList.forEach(permission => {
      const permissionName = permission.permissionName || '';
      let moduleName = '其他';
      let operationName = permissionName;

      // 首先尝试根据一级类别映射确定模块名称
      for (const [category, keywords] of Object.entries(categoryMap)) {
        if (keywords.some(keyword => permissionName.includes(keyword))) {
          moduleName = category;
          break;
        }
      }

      // 如果没有匹配到一级类别，尝试按原始方式提取模块名称
      if (moduleName === '其他') {
        // 提取模块名称（假设权限名称格式为 "模块-操作"）
        const dashIndex = permissionName.indexOf('-');
        if (dashIndex > 0) {
          moduleName = permissionName.substring(0, dashIndex);
          operationName = permissionName.substring(dashIndex + 1);
        } else {
          // 如果没有横线，尝试按空格分割
          const spaceIndex = permissionName.indexOf(' ');
          if (spaceIndex > 0) {
            moduleName = permissionName.substring(0, spaceIndex);
            operationName = permissionName.substring(spaceIndex + 1);
          } else {
            operationName = permissionName;
          }
        }
      }

      if (!groups.has(moduleName)) {
        groups.set(moduleName, []);
      }

      groups.get(moduleName)!.push({
        ...permission,
        displayName: operationName,
        fullName: permissionName
      });
    });

    // 对每个模块内的权限进行排序
    groups.forEach((perms, module) => {
      perms.sort((a, b) => a.displayName.localeCompare(b.displayName));
    });

    return groups;
  };

  const loadRoles = async () => {
    setLoading(true);
    try {
      const res: any = await userApi.getRoleList({ pageNum: 1, pageSize: 100 });
      console.log('角色列表原始响应：', res);
      const rawList = res.list || res.rows || res.data || [];
      const data = rawList.map((item: any) => ({
        ...item,
        roleId: item.roleId || item.id,
        roleName: item.roleName || '-',
        roleDesc: item.roleDesc || item.roleIntro || '-',
      }));
      console.log('处理后的角色数据：', data);
      setRoles(data);
    } catch (error) {
      console.error('获取角色列表失败:', error);
      message.error('获取角色列表失败');
    } finally {
      setLoading(false);
    }
  };

  const loadPermissions = async () => {
    try {
      const res: any = await userApi.getUserListDetail({ pageNum: 1, pageSize: 200 });
      console.log('员工权限聚合原始响应：', res);
      const rawList = res.list || res.rows || res.records || res.data || [];
      const data = rawList.map((item: any) => ({
        ...item,
        userId: item.userId || item.id,
        userName: item.userName || '-',
        account: item.account || '-',
        roleName: item.roleName || '-',
        roleIntro: item.roleIntro || '-',
        permissionIds: item.permissionIds || '-',
        permissionNames: item.permissionNames || '-',
        userStatus: item.userStatus ?? 1,
      }));
      console.log('处理后的员工权限数据：', data);
      setPermissions(data);
    } catch (error) {
      console.error('获取权限列表失败:', error);
      message.error('获取员工权限失败，请联系管理员授权');
    }
  };

  const loadLogs = async () => {
    try {
      const res: any = await baseApi.getLogList({ pageNum: 1, pageSize: 100 });
      console.log('后端返回的原始数据：', res);

      const rawList = res.list || res.rows || res.records || res.data || [];

      // 创建 userId -> userName 的映射
      const userMap = new Map();
      permissions.forEach(p => {
        if (p.userId && p.userName) {
          userMap.set(String(p.userId), p.userName);
        }
      });

      const data = rawList.map((item: any) => {
        // 获取状态值，兼容多种字段名
        let statusValue = item.operationStatus ??
          item.status ??
          0;

        // 统一转为数字
        if (typeof statusValue === 'string') {
          statusValue = parseInt(statusValue);
        }

        // 确保是 0 或 1
        statusValue = statusValue === 1 ? 1 : 0;

        return {
          logId: item.logId || item.id || item.operationId,
          operatorName: userMap.get(String(item.userId)) || item.userId || item.userName || '-',
          operationType: item.operationType || '-',
          operationContent: item.operationContent || '-',
          ip: item.ipAddress || item.ip || '-',
          operationTime: item.operationTime || '-',
          status: statusValue
        };
      });

      console.log('处理后的日志数据：', data);
      setLogs(data);
    } catch (error) {
      console.error('获取日志列表失败:', error);
    }
  };

  const loadAllPermissions = async () => {
    try {
      const res: any = await userApi.getPermissionList({ pageNum: 1, pageSize: 200 });
      const rawList = res.list || res.rows || res.data || [];
      const data = rawList.map((item: any) => ({
        ...item,
        permissionId: item.permissionId || item.permission_id || item.id,
        permissionName: item.permissionName || item.permission_name || '-',
        permissionDesc: item.permissionDesc || item.permission_desc || '-',
      }));
      setAllPermissions(data);

      // 分组权限
      const grouped = groupPermissionsByModule(data);
      setGroupedPermissions(grouped);
    } catch (error) {
      console.error('获取权限列表失败:', error);
      message.error('获取权限列表失败');
    }
  };

  const loadRolePermissions = async (roleId: string) => {
    try {
      const res: any = await userApi.getRolePermissionList({ roleId, pageNum: 1, pageSize: 200 });
      const rawList = res.list || res.rows || res.data || [];
      console.log('角色-权限关系原始数据:', rawList);

      // 保存完整的关系数据
      setRolePermissionRelations(rawList);

      // 提取权限ID用于显示
      const permissionIds = rawList.map((item: any) => {
        const id = item.permissionId || item.permission_id || item.id;
        return String(id);
      }).filter((id: string) => id);
      console.log('获取角色权限:', { roleId, permissionIds });
      setRolePermissions(permissionIds);
      return permissionIds;
    } catch (error) {
      console.error('获取角色权限失败:', error);
      message.error('获取角色权限失败');
      return [];
    }
  };

  const handleAssignPermissions = async (role: any) => {
    setCurrentRole(role);
    // 先加载所有权限，拿到最新的 grouped 数据
    const res: any = await userApi.getPermissionList({ pageNum: 1, pageSize: 200 });
    const rawList = res.list || res.rows || res.data || [];
    const freshPermissions = rawList.map((item: any) => ({
      ...item,
      permissionId: item.permissionId || item.permission_id || item.id,
      permissionName: item.permissionName || item.permission_name || '-',
      permissionDesc: item.permissionDesc || item.permission_desc || '-',
    }));
    setAllPermissions(freshPermissions);
    const freshGrouped = groupPermissionsByModule(freshPermissions);
    setGroupedPermissions(freshGrouped);

    // 加载角色已有权限
    const existingPermissions = await loadRolePermissions(String(role.roleId));
    permissionForm.setFieldsValue({ permissions: existingPermissions });
    setPermissionSearchKeyword('');
    // 直接使用 freshGrouped，不依赖 state 快照
    setExpandedModules(new Set(freshGrouped.keys()));
    setPermissionModalVisible(true);
  };

  const handleSavePermissions = async () => {
    try {
      if (currentRole?.roleName === 'admin') {
        message.error('管理员角色权限不可修改');
        return;
      }

      const values = await permissionForm.validateFields();
      let selectedPermissionIds: string[] = (values.permissions || [])
        .filter(Boolean)
        .map((id: any) => String(id));

      if (selectedPermissionIds.length === 0) {
        message.error('请至少选择一个权限');
        return;
      }

      // 重新拉取最新的角色-权限关系，避免使用过期的 state 快照
      const latestRes: any = await userApi.getRolePermissionList({ roleId: String(currentRole.roleId), pageNum: 1, pageSize: 200 });
      const latestRelations: any[] = latestRes.list || latestRes.rows || latestRes.data || [];
      const oldPermissions: string[] = latestRelations.map((item: any) =>
        String(item.permissionId || item.permission_id || item.id)
      ).filter(Boolean);

      const permissionsToDelete = oldPermissions.filter(id => !selectedPermissionIds.includes(id));
      const permissionsToAdd = selectedPermissionIds.filter(id => !oldPermissions.includes(id));

      const deleteErrors: string[] = [];
      const addErrors: string[] = [];

      // 删除权限
      for (const permissionId of permissionsToDelete) {
        const relation = latestRelations.find((r: any) =>
          String(r.permissionId || r.permission_id) === permissionId
        );
        if (relation && (relation.id || relation.rolePermissionId)) {
          try {
            await userApi.deleteRolePermission(String(relation.id || relation.rolePermissionId));
          } catch {
            deleteErrors.push(permissionId);
          }
        }
      }

      // 添加权限
      for (const permissionId of permissionsToAdd) {
        try {
          await userApi.addRolePermission({ roleId: currentRole.roleId, permissionId });
        } catch {
          addErrors.push(permissionId);
        }
      }

      if (deleteErrors.length > 0 || addErrors.length > 0) {
        message.warning(`权限保存部分失败：${deleteErrors.length} 个删除失败，${addErrors.length} 个添加失败`);
      } else {
        message.success('权限分配成功');
      }

      setPermissionModalVisible(false);
      loadPermissions();
    } catch (error: any) {
      message.error('保存失败：' + (error.message || '请检查网络或联系管理员'));
    }
  };

  useEffect(() => {
    loadRoles();
    loadPermissions();
    loadLogs();
    loadAllPermissions(); // 加载所有权限数据，用于权限数量统计
  }, []);

  const handleAddRole = () => {
    setModalType("add");
    form.resetFields();
    setModalVisible(true);
  };

  const handleEditRole = (role: any) => {
    setModalType("edit");
    setCurrentRole(role);
    form.setFieldsValue({
      roleName: role.roleName,
      roleDesc: role.roleDesc || role.roleIntro || '',
    });
    setModalVisible(true);
  };

  const handleDeleteRole = async (roleId: React.Key) => {
    const normalizedRoleId = String(roleId);
    Modal.confirm({
      title: "确认删除",
      icon: <ExclamationCircleOutlined />,
      content: "删除后该角色将无法恢复，确定要删除吗？",
      okText: "确认删除",
      cancelText: "取消",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await userApi.deleteRole(normalizedRoleId);
          setRoles(roles.filter(item => item.roleId !== roleId));
          message.success('角色删除成功');
        } catch (error) {
          message.error('角色删除失败');
          console.error(error);
        }
      },
    });
  };

  const handleSaveRole = async () => {
    try {
      const values = await form.validateFields();
      console.log('表单数据：', values);

      if (modalType === "add") {
        const roleId = Date.now().toString();
        // 使用驼峰命名格式，与后端保持一致
        const roleData = {
          roleId: roleId,              // 改为 roleId
          roleName: values.roleName,    // 改为 roleName
          roleIntro: values.roleDesc || ''  // 改为 roleIntro
        };
        console.log('新增角色数据：', roleData);
        await userApi.addRole(roleData);
        message.success('新增角色成功');
      } else {
        // 使用驼峰命名格式，与后端保持一致
        const roleData = {
          roleId: currentRole?.roleId,    // 改为 roleId
          roleName: values.roleName,       // 改为 roleName
          roleIntro: values.roleDesc || '' // 改为 roleIntro
        };
        console.log('修改角色数据：', roleData);
        await userApi.updateRole(roleData);
        message.success('修改角色成功');
      }
      setModalVisible(false);
      loadRoles();
    } catch (error: any) {
      console.error("保存失败：", error);
      console.error('错误详情:', error.message || error);
      message.error('保存失败：' + (error.message || '请检查网络或联系管理员'));
    }
  };

  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择要删除的角色');
      return;
    }
    Modal.confirm({
      title: "确认批量删除",
      icon: <ExclamationCircleOutlined />,
      content: `确定要删除选中的 ${selectedRowKeys.length} 个角色吗？`,
      okText: "确认删除",
      cancelText: "取消",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await userApi.deleteRole(selectedRowKeys.join(','));
          setRoles(roles.filter(item => !selectedRowKeys.includes(item.roleId)));
          setSelectedRowKeys([]);
          message.success(`成功删除 ${selectedRowKeys.length} 个角色`);
        } catch (error) {
          message.error('批量删除失败');
          console.error(error);
        }
      },
    });
  };

  const handleRefresh = async () => {
    message.loading('正在刷新...', 0.5);
    await Promise.all([loadRoles(), loadPermissions(), loadLogs()]);
    message.success('刷新成功');
  };

  const handleAddLog = () => {
    setLogModalVisible(true);
    logForm.resetFields();
  };

  const handleSaveLog = async () => {
    try {
      const values = await logForm.validateFields();
      console.log('日志数据：', values);

      // 获取当前登录用户信息
      const userInfoStr = localStorage.getItem('userInfo');
      const userInfo = userInfoStr ? JSON.parse(userInfoStr) : {};

      // 构造日志数据
      const logData = {
        userId: userInfo.userId || '',
        userName: values.operatorName,  // 保存操作人姓名
        operationType: values.operationType,
        moduleName: values.moduleName,
        operationContent: values.operationContent,
        ipAddress: values.ip || '127.0.0.1',
        operationTime: values.operationTime,
        operationStatus: String(values.status)  // 关键：转为字符串 "1" 或 "0"
      };

      console.log('新增日志数据：', logData);
      await baseApi.addLog(logData);

      message.success('新增日志成功');
      setLogModalVisible(false);

      // 等待一下再刷新，确保后端数据已写入
      setTimeout(() => {
        loadLogs();
      }, 500);
    } catch (error: any) {
      console.error("保存失败：", error);
      message.error('保存失败：' + (error.message || '请检查网络或联系管理员'));
    }
  };

  const handleExport = async () => {
    try {
      const hideLoading = message.loading('正在导出数据...', 0);

      if (activeTab === 'roles') {
        // 导出角色数据
        const response = await userApi.exportRole({});
        const blob = new Blob([response], { type: 'application/vnd.ms-excel' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `角色数据_${new Date().toISOString().slice(0, 10)}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else if (activeTab === 'permissions') {
        // 导出权限数据
        const response = await userApi.exportUser({});
        const blob = new Blob([response], { type: 'application/vnd.ms-excel' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `权限数据_${new Date().toISOString().slice(0, 10)}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else if (activeTab === 'logs') {
        // 导出操作日志数据
        const response = await baseApi.exportLog({});
        const blob = new Blob([response], { type: 'application/vnd.ms-excel' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `操作日志_${new Date().toISOString().slice(0, 10)}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }

      hideLoading();
      message.success('导出成功');
    } catch (error) {
      console.error('导出失败：', error);
      message.error('导出失败，请联系管理员');
    }
  };

  const roleColumns = [
    {
      title: "角色唯一标识",
      dataIndex: "roleId",
      key: "roleId",
      width: 200,
      sorter: (a: RoleRecord, b: RoleRecord) => String(a.roleId).localeCompare(String(b.roleId)),
      render: (text: React.ReactNode) => <span style={{ color: '#666', fontSize: '12px' }}>{text}</span>,
    },
    {
      title: "角色名称",
      dataIndex: "roleName",
      key: "roleName",
      sorter: (a: RoleRecord, b: RoleRecord) => String(a.roleName).localeCompare(String(b.roleName)),
      render: (text: string, record: RoleRecord) => (
        <Space>
          <Avatar
            size={32}
            style={{
              background: text === 'admin' ? '#f5222d' :
                text?.includes('负责') ? '#fa8c16' : '#1890ff',
            }}
            icon={<LockOutlined />}
          />
          <Space direction="vertical" size={0}>
            <span style={{ fontWeight: 500 }}>{text}</span>
            <span style={{ fontSize: 12, color: '#999' }}>{record.roleDesc || '-'}</span>
          </Space>
        </Space>
      )
    },
    {
      title: "角色介绍",
      dataIndex: "roleDesc",
      key: "roleDesc",
      ellipsis: true,
      render: (text: string) => text || '-',
    },
    {
      title: "操作",
      key: "action",
      width: 220,
      fixed: 'right',
      render: (_: unknown, record: RoleRecord) => (
        <Space>
          <Tooltip title="编辑角色">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEditRole(record)}
            >
              编辑
            </Button>
          </Tooltip>
          <Tooltip title="分配权限">
            <Button
              type="link"
              icon={<KeyOutlined />}
              onClick={() => handleAssignPermissions(record)}
            >
              分配权限
            </Button>
          </Tooltip>
          {record.roleName !== 'admin' && (
            <Popconfirm
              title="确定要删除这个角色吗？"
              onConfirm={() => record.roleId != null && handleDeleteRole(record.roleId)}
              okText="确认"
              cancelText="取消"
              okButtonProps={{ danger: true }}
            >
              <Tooltip title="删除角色">
                <Button
                  type="link"
                  danger
                  icon={<DeleteOutlined />}
                >
                  删除
                </Button>
              </Tooltip>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const permissionColumns = [
    {
      title: "员工姓名",
      dataIndex: "userName",
      key: "userName",
      sorter: (a: PermissionRecord, b: PermissionRecord) => String(a.userName).localeCompare(String(b.userName)),
      render: (text: any, record: any) => (
        <Space>
          <Avatar size={32} icon={<UserOutlined />} style={{ background: '#1890ff' }} />
          <Space direction="vertical" size={0}>
            <span style={{ fontWeight: 500 }}>{text || '-'}</span>
            <span style={{ fontSize: 12, color: '#999' }}>{record.account || '-'}</span>
          </Space>
        </Space>
      ),
    },
    {
      title: "所属角色",
      dataIndex: "roleName",
      key: "roleName",
      sorter: (a: PermissionRecord, b: PermissionRecord) => String(a.roleName).localeCompare(String(b.roleName)),
      render: (text: any, record: any) => (
        <Space direction="vertical" size={0}>
          <Tag color="blue">{text || '-'}</Tag>
          <span style={{ fontSize: 12, color: '#999' }}>{record.roleIntro || '-'}</span>
        </Space>
      ),
    },
    {
      title: "权限数量",
      dataIndex: "permissionNames",
      key: "permissionNames",
      sorter: (a: PermissionRecord, b: PermissionRecord) => {
        const countA = splitCommaText(a.permissionNames).length;
        const countB = splitCommaText(b.permissionNames).length;
        return countA - countB;
      },
      render: (text: any) => {
        const count = splitCommaText(text).length;
        return (
          <Tag color={count > 0 ? 'geekblue' : 'default'}>
            {count} 个权限
          </Tag>
        );
      },
    },
    {
      title: "状态",
      dataIndex: "userStatus",
      key: "userStatus",
      filters: [
        { text: '启用', value: 1 },
        { text: '禁用', value: 0 },
      ],
      onFilter: (value: any, record: PermissionRecord) => Number(record.userStatus) === Number(value),
      render: (status: any) => (
        <Tag color={Number(status) === 1 ? 'success' : 'error'}>
          {Number(status) === 1 ? '启用' : '禁用'}
        </Tag>
      )
    },
  ];

  const logColumns = [
    {
      title: "操作人",
      dataIndex: "operatorName",
      key: "operatorName",
      sorter: (a: LogRecord, b: LogRecord) => String(a.operatorName).localeCompare(String(b.operatorName)),
    },
    {
      title: "操作类型",
      dataIndex: "operationType",
      key: "operationType",
      sorter: (a: LogRecord, b: LogRecord) => String(a.operationType).localeCompare(String(b.operationType)),
      render: (text: React.ReactNode) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: "操作内容",
      dataIndex: "operationContent",
      key: "operationContent",
      ellipsis: true,
    },
    {
      title: "IP地址",
      dataIndex: "ip",
      key: "ip",
      sorter: (a: LogRecord, b: LogRecord) => String(a.ip).localeCompare(String(b.ip)),
    },
    {
      title: "操作时间",
      dataIndex: "operationTime",
      key: "operationTime",
      sorter: (a: LogRecord, b: LogRecord) => new Date(a.operationTime || 0).getTime() - new Date(b.operationTime || 0).getTime(),
      defaultSortOrder: 'descend' as const,
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      filters: [
        { text: '成功', value: 1 },
        { text: '失败', value: 0 },
      ],
      onFilter: (value: any, record: LogRecord) => Number(record.status) === Number(value),
      sorter: (a: LogRecord, b: LogRecord) => Number(a.status) - Number(b.status),
      render: (status: any) => {
        // 确保转换为数字进行比较
        const statusNum = Number(status);
        return (
          <Tag color={statusNum === 1 ? 'success' : 'error'}>
            {statusNum === 1 ? '成功' : '失败'}
          </Tag>
        );
      }
    },
  ];

  return (
    <div style={{ padding: 24, background: '#f0f2f5', minHeight: '100vh' }}>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card hoverable>
            <Statistic
              title="系统运行状态"
              value="正常"
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a', fontSize: 20 }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable>
            <Statistic
              title="角色数量"
              value={roles.length}
              prefix={<TeamOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff', fontSize: 28 }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable>
            <Statistic
              title="权限数量"
              value={permissionStats.uniquePermissionCount}
              prefix={<KeyOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ color: '#722ed1', fontSize: 28 }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card hoverable>
            <Statistic
              title="操作日志"
              value={logs.length}
              prefix={<HistoryOutlined style={{ color: '#fa8c16' }} />}
              valueStyle={{ color: '#fa8c16', fontSize: 28 }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        bordered={false}
        title={
          <Space>
            <SettingOutlined style={{ color: '#1890ff' }} />
            <span style={{ fontSize: 18, fontWeight: 500 }}>系统管理</span>
          </Space>
        }
        extra={
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
            >
              刷新
            </Button>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={handleExport}
            >
              导出数据
            </Button>
          </Space>
        }
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
        >
          <TabPane
            tab={
              <Space>
                <LockOutlined />
                角色管理
                <Badge count={roles.length} />
              </Space>
            }
            key="roles"
          >
            <div style={{ marginBottom: 16, padding: '16px 20px', background: '#fafafa', borderRadius: 8 }}>
              <Row gutter={16} align="middle">
                <Col span={8}>
                  <Space>
                    <Input
                      placeholder="搜索角色名称"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      prefix={<SearchOutlined />}
                      allowClear
                      style={{ flex: 1 }}
                    />
                    <Button
                      onClick={() => setSearchKeyword('')}
                      icon={<ReloadOutlined />}
                    >
                      重置
                    </Button>
                  </Space>
                </Col>
                <Col span={16} style={{ textAlign: 'right' }}>
                  <Space>
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={handleAddRole}
                    >
                      新增角色
                    </Button>
                    <Button
                      danger
                      icon={<DeleteOutlined />}
                      onClick={handleBatchDelete}
                      disabled={selectedRowKeys.length === 0}
                    >
                      批量删除
                    </Button>
                  </Space>
                </Col>
              </Row>
            </div>

            <Table
              columns={roleColumns}
              dataSource={roles.filter(role =>
                !searchKeyword || role.roleName?.includes(searchKeyword) ||
                role.roleDesc?.includes(searchKeyword)
              )}
              rowKey="roleId"
              loading={loading}
              rowSelection={{
                selectedRowKeys,
                onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
                getCheckboxProps: (record: RoleRecord) => ({
                  disabled: record.roleName === 'admin',
                }),
              }}
              pagination={{
                showTotal: (total) => `共 ${total} 条角色`,
                showSizeChanger: true,
                pageSizeOptions: ['10', '20', '50', '100'],
                defaultPageSize: 10,
              }}
              scroll={{ x: 1000 }}
              showSorterTooltip={true}
            />
          </TabPane>

          <TabPane
            tab={
              <Space>
                <SafetyCertificateOutlined />
                权限管理
                <Badge count={permissionStats.userCount} />
              </Space>
            }
            key="permissions"
          >
            <div style={{ marginBottom: 16, padding: '12px 16px', background: '#fafafa', borderRadius: 8 }}>
              <Input
                placeholder="搜索员工姓名 / 账号 / 角色"
                value={permissionSearchText}
                onChange={(e) => setPermissionSearchText(e.target.value)}
                prefix={<SearchOutlined />}
                allowClear
                style={{ maxWidth: 320 }}
              />
            </div>
            <Table
              columns={permissionColumns}
              dataSource={permissions.filter(p =>
                !permissionSearchText ||
                p.userName?.includes(permissionSearchText) ||
                p.account?.includes(permissionSearchText) ||
                p.roleName?.includes(permissionSearchText)
              )}
              rowKey="userId"
              pagination={{
                showTotal: (total) => `共 ${total} 位员工权限记录`,
                showSizeChanger: true,
                pageSizeOptions: ['10', '20', '50', '100'],
                defaultPageSize: 10,
              }}
              scroll={{ x: 1200 }}
              showSorterTooltip={true}
            />
          </TabPane>

          <TabPane
            tab={
              <Space>
                <HistoryOutlined />
                操作日志
                <Badge count={logs.length} />
              </Space>
            }
            key="logs"
          >
            <div style={{ marginBottom: 16, padding: '16px 20px', background: '#fafafa', borderRadius: 8 }}>
              <Row gutter={16} align="middle">
                <Col span={12}>
                  <Input
                    placeholder="搜索操作人 / 操作类型 / 操作内容"
                    value={logSearchKeyword}
                    onChange={(e) => setLogSearchKeyword(e.target.value)}
                    prefix={<SearchOutlined />}
                    allowClear
                  />
                </Col>
                <Col span={12} style={{ textAlign: 'right' }}>
                  <Space>
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={handleAddLog}
                    >
                      新增日志
                    </Button>
                  </Space>
                </Col>
              </Row>
            </div>
            <Table
              columns={logColumns}
              dataSource={logs.filter(log =>
                !logSearchKeyword ||
                log.operatorName?.includes(logSearchKeyword) ||
                log.operationType?.includes(logSearchKeyword) ||
                log.operationContent?.includes(logSearchKeyword)
              )}
              rowKey="logId"
              pagination={{
                showTotal: (total) => `共 ${total} 条日志`,
                showSizeChanger: true,
                pageSizeOptions: ['10', '20', '50', '100'],
                defaultPageSize: 10,
              }}
              scroll={{ x: 1200 }}
              showSorterTooltip={true}
            />
          </TabPane>
        </Tabs>
      </Card>

      <Modal
        title={modalType === "add" ? "新增角色" : "编辑角色"}
        open={modalVisible}
        onOk={handleSaveRole}
        onCancel={() => setModalVisible(false)}
        okText="保存"
        cancelText="取消"
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="roleName"
            label="角色名称"
            rules={[{ required: true, message: "请输入角色名称" }]}
          >
            <Input placeholder="请输入角色名称" />
          </Form.Item>
          <Form.Item
            name="roleDesc"
            label="角色介绍"
          >
            <Input.TextArea placeholder="请输入角色介绍" rows={4} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="新增日志"
        open={logModalVisible}
        onOk={handleSaveLog}
        onCancel={() => setLogModalVisible(false)}
        okText="保存"
        cancelText="取消"
        width={600}
      >
        <Form form={logForm} layout="vertical">
          <Form.Item
            name="operatorName"
            label="操作人"
            rules={[{ required: true, message: "请输入操作人" }]}
          >
            <Input placeholder="请输入操作人" />
          </Form.Item>
          <Form.Item
            name="operationTime"
            label="操作时间"
            rules={[{ required: true, message: "请选择操作时间" }]}
          >
            <Input type="datetime-local" />
          </Form.Item>
          <Form.Item
            name="moduleName"
            label="操作模块"
            rules={[{ required: true, message: "请输入操作模块" }]}
          >
            <Input placeholder="请输入操作模块" />
          </Form.Item>
          <Form.Item
            name="operationType"
            label="操作类型"
            rules={[{ required: true, message: "请输入操作类型" }]}
          >
            <Input placeholder="请输入操作类型" />
          </Form.Item>
          <Form.Item
            name="operationContent"
            label="操作内容"
            rules={[{ required: true, message: "请输入操作内容" }]}
          >
            <Input.TextArea placeholder="请输入操作内容" rows={4} />
          </Form.Item>
          <Form.Item
            name="ip"
            label="IP地址"
          >
            <Input placeholder="请输入IP地址，默认127.0.0.1" />
          </Form.Item>
          <Form.Item
            name="status"
            label="操作结果"
            rules={[{ required: true, message: "请选择操作结果" }]}
          >
            <Select placeholder="请选择操作结果">
              <Option value={1}>成功</Option>
              <Option value={0}>失败</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* 权限分配弹窗 - 使用动态权限数据 */}
      <Modal
        title={`为角色 "${currentRole?.roleName}" 分配权限`}
        open={permissionModalVisible}
        onOk={handleSavePermissions}
        onCancel={() => setPermissionModalVisible(false)}
        okText="保存"
        cancelText="取消"
        width={860}
        styles={{
          body: { maxHeight: 560, overflowY: 'auto', padding: '16px 24px' }
        }}
      >
        <Form form={permissionForm} layout="vertical">
          {/* 搜索 + 全选操作栏 */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
            <Input
              placeholder="搜索权限名称"
              value={permissionSearchKeyword}
              onChange={(e) => setPermissionSearchKeyword(e.target.value)}
              prefix={<SearchOutlined />}
              allowClear
              style={{ flex: 1, borderRadius: 8 }}
            />
            <Button
              size="small"
              onClick={() => {
                const allIds = allPermissions.map((p: any) => String(p.permissionId));
                permissionForm.setFieldsValue({ permissions: allIds });
              }}
            >
              全选
            </Button>
            <Button
              size="small"
              onClick={() => permissionForm.setFieldsValue({ permissions: [] })}
            >
              清空
            </Button>
            <Button
              size="small"
              onClick={() => {
                const all = new Set(expandedModules);
                if (all.size === groupedPermissions.size) {
                  setExpandedModules(new Set());
                } else {
                  setExpandedModules(new Set(groupedPermissions.keys()));
                }
              }}
            >
              {expandedModules.size === groupedPermissions.size ? '全部收起' : '全部展开'}
            </Button>
          </div>

          <Form.Item
            name="permissions"
            label={
              <span>
                分配功能权限
                <Tag color="blue" style={{ marginLeft: 8 }}>
                  已选 {permissionForm.getFieldValue('permissions')?.length || 0} / {allPermissions.length} 个
                </Tag>
              </span>
            }
            rules={[{ required: true, message: '请至少选择一个权限' }]}
          >
            <Checkbox.Group style={{ width: '100%' }}>
              {Array.from(groupedPermissions.entries()).map(([moduleName, modulePermissions]) => {
                const filteredPermissions = modulePermissions.filter((permission: any) => {
                  const permissionName = permission.permissionName || permission.displayName || '';
                  return permissionSearchKeyword === '' ||
                    permissionName.toLowerCase().includes(permissionSearchKeyword.toLowerCase());
                });

                if (filteredPermissions.length === 0) return null;

                const moduleIds = filteredPermissions.map((p: any) => String(p.permissionId));
                const currentSelected: string[] = permissionForm.getFieldValue('permissions') || [];
                const checkedCount = moduleIds.filter(id => currentSelected.includes(id)).length;
                const isAllChecked = checkedCount === moduleIds.length;
                const isIndeterminate = checkedCount > 0 && !isAllChecked;

                return (
                  <div key={moduleName} style={{ marginBottom: 12, border: '1px solid #f0f0f0', borderRadius: 8, overflow: 'hidden' }}>
                    {/* 模块标题行 */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 14px',
                        background: '#f8fafc',
                        cursor: 'pointer',
                        userSelect: 'none',
                      }}
                    >
                      <div
                        style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}
                        onClick={() => {
                          const newExpanded = new Set(expandedModules);
                          if (newExpanded.has(moduleName)) {
                            newExpanded.delete(moduleName);
                          } else {
                            newExpanded.add(moduleName);
                          }
                          setExpandedModules(newExpanded);
                        }}
                      >
                        <span style={{ fontWeight: 600, color: '#1890ff', fontSize: 13 }}>{moduleName}</span>
                        <Tag style={{ fontSize: 11 }}>{filteredPermissions.length} 个权限</Tag>
                        {checkedCount > 0 && (
                          <Tag color="green" style={{ fontSize: 11 }}>已选 {checkedCount}</Tag>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Checkbox
                          indeterminate={isIndeterminate}
                          checked={isAllChecked}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            const prev: string[] = permissionForm.getFieldValue('permissions') || [];
                            let next: string[];
                            if (e.target.checked) {
                              next = Array.from(new Set([...prev, ...moduleIds]));
                            } else {
                              next = prev.filter(id => !moduleIds.includes(id));
                            }
                            permissionForm.setFieldsValue({ permissions: next });
                          }}
                        >
                          全选本模块
                        </Checkbox>
                        <span style={{ fontSize: 12, color: '#94a3b8' }}>
                          {expandedModules.has(moduleName) ? '▲' : '▼'}
                        </span>
                      </div>
                    </div>

                    {/* 权限列表 */}
                    {expandedModules.has(moduleName) && (
                      <div style={{
                        padding: '12px 16px',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                        gap: '8px 16px',
                        background: '#fff',
                      }}>
                        {filteredPermissions.map((permission: any) => {
                          const permissionId = String(permission.permissionId || permission.id);
                          const permissionName = permission.permissionName || permission.displayName || '';
                          const permissionDesc = permission.permissionDesc || permission.description || '';

                          return (
                            <Tooltip key={permissionId} title={permissionDesc || '无描述'} placement="right">
                              <Checkbox value={permissionId}>
                                <span style={{ fontSize: 13 }}>{permissionName}</span>
                              </Checkbox>
                            </Tooltip>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {allPermissions.length === 0 && (
                <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                  <Spin size="large" />
                  <div style={{ marginTop: 16 }}>正在加载权限列表...</div>
                </div>
              )}
            </Checkbox.Group>
          </Form.Item>
        </Form>

        {currentRole?.roleName === 'admin' && (
          <div style={{ padding: '8px 12px', background: '#fff1f0', borderRadius: 6, border: '1px solid #ffa39e' }}>
            <span style={{ color: '#f5222d', fontSize: 12 }}>⚠️ 管理员角色权限受保护，不可修改</span>
          </div>
        )}
      </Modal>

    </div>
  );
};

export default SystemManagementPage;