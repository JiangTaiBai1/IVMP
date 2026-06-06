import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  message,
  Popconfirm,
  Typography,
  Row,
  Col,
  Tag,
  Divider,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  SettingOutlined,
  DollarOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  PercentageOutlined,
} from '@ant-design/icons';
import type { SalaryRule } from '@/mock/data';
import { financeApi } from '@/services/xm/financeApi';
import { userApi } from '@/services/xm/userApi';

const { Title, Text } = Typography;
const { Option } = Select;

const SalaryRules: React.FC = () => {
  const [rules, setRules] = useState<SalaryRule[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRule, setEditingRule] = useState<SalaryRule | null>(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [roles, setRoles] = useState<{ value: string; label: string }[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);

  // 部门列表
  const departments = [
    { value: '采摘部', label: '采摘部' },
    { value: '质检部', label: '质检部' },
    { value: '包装部', label: '包装部' },
    { value: '仓储部', label: '仓储部' },
    { value: '运输部', label: '运输部' },
    { value: '销售部', label: '销售部' },
    { value: '财务部', label: '财务部' },
    { value: '行政部', label: '行政部' },
  ];

  // 岗位列表
  const positions = [
    { value: '采摘工', label: '采摘工' },
    { value: '质检员', label: '质检员' },
    { value: '包装工', label: '包装工' },
    { value: '仓库管理员', label: '仓库管理员' },
    { value: '司机', label: '司机' },
    { value: '销售员', label: '销售员' },
    { value: '会计', label: '会计' },
    { value: '行政专员', label: '行政专员' },
    { value: '主管', label: '主管' },
    { value: '经理', label: '经理' },
  ];

  // 加载角色列表
  const loadRoles = async () => {
    setRolesLoading(true);
    try {
      // 调用获取角色列表的API
      const response = await userApi.getRoleList({});
      if (response && response.list) {
        const formattedRoles = response.list.map((role: any) => ({
          value: role.roleId,
          label: role.roleName,
        }));
        setRoles(formattedRoles);
      } else if (response && response.rows) {
        // 兼容处理：如果后端直接返回rows
        const formattedRoles = response.rows.map((role: any) => ({
          value: role.roleId,
          label: role.roleName,
        }));
        setRoles(formattedRoles);
      }
    } catch (error) {
      console.error('加载角色列表失败:', error);
      message.error('获取角色列表失败');
      // 加载失败时使用默认角色数据
      const defaultRoles = [
        { value: 'ROLE_001', label: '采摘工' },
        { value: 'ROLE_002', label: '质检员' },
        { value: 'ROLE_003', label: '包装工' },
        { value: 'ROLE_004', label: '仓库管理员' },
        { value: 'ROLE_005', label: '司机' },
        { value: 'ROLE_006', label: '销售员' },
        { value: 'ROLE_007', label: '会计' },
        { value: 'ROLE_008', label: '行政专员' },
        { value: 'ROLE_009', label: '主管' },
        { value: 'ROLE_010', label: '经理' },
      ];
      setRoles(defaultRoles);
    } finally {
      setRolesLoading(false);
    }
  };

  useEffect(() => {
    loadRoles();
  }, []);

  // 所有规则数据
  const [allRules, setAllRules] = useState<SalaryRule[]>([]);

  // 加载规则列表
  const loadRules = async (resetSearch: boolean = false) => {
    setLoading(true);
    try {
      const requestParams = {
        pageNum: 1,
        pageSize: 100
      };

      // 如果不是重置操作，且searchText有值，则添加搜索条件
      if (!resetSearch && searchText) {
        requestParams.configName = searchText;
      }

      console.log('搜索参数:', requestParams);
      const response = await financeApi.getSalaryConfigList(requestParams);
      console.log('API响应:', response);
      // 根据request.ts的响应拦截器，分页接口返回的数据格式为 { list: data.rows, total: data.total }
      if (response && response.list) {
        // 映射API返回字段到前端接口
        // 后端字段：config_id, role_id, config_name, salary_calc_type, salary_standard, status
        const mappedRules = response.list.map((rule: any) => ({
          id: rule.configId,
          department: rule.department || rule.departmentName || '未知部门',
          position: rule.position || rule.positionName || rule.configName || '未知岗位',
          baseSalary: rule.salaryStandard || 0,
          performanceBonus: rule.performanceBonus || 0,
          overtimeRate: rule.overtimeRate || 1.5,
          badFruitStandard: rule.badFruitStandard || 0,
          rewardPerPoint: rule.rewardPerPoint || 0,
          goodRateBonus: rule.goodRateBonus || 0,
          status: (rule.status === 1 || rule.status === '1' || rule.status === 'active') ? 'active' : 'inactive',
          roleId: rule.roleId,
          salaryCalcType: rule.salaryCalcType,
          salaryStandard: rule.salaryStandard,
        }));
        setAllRules(mappedRules);
        // 如果是重置操作，直接显示所有规则，不经过过滤
        if (resetSearch) {
          setRules(mappedRules);
        } else {
          // 应用前端搜索过滤
          applySearchFilter(mappedRules);
        }
      } else if (response && response.rows) {
        // 兼容处理：如果后端直接返回rows
        const mappedRules = response.rows.map((rule: any) => ({
          id: rule.configId,
          department: rule.department || rule.departmentName || '未知部门',
          position: rule.position || rule.positionName || rule.configName || '未知岗位',
          baseSalary: rule.salaryStandard || 0,
          performanceBonus: rule.performanceBonus || 0,
          overtimeRate: rule.overtimeRate || 1.5,
          badFruitStandard: rule.badFruitStandard || 0,
          rewardPerPoint: rule.rewardPerPoint || 0,
          goodRateBonus: rule.goodRateBonus || 0,
          status: (rule.status === 1 || rule.status === '1' || rule.status === 'active') ? 'active' : 'inactive',
          roleId: rule.roleId,
          salaryCalcType: rule.salaryCalcType,
          salaryStandard: rule.salaryStandard,
        }));
        setAllRules(mappedRules);
        // 如果是重置操作，直接显示所有规则，不经过过滤
        if (resetSearch) {
          setRules(mappedRules);
        } else {
          // 应用前端搜索过滤
          applySearchFilter(mappedRules);
        }
      }
    } catch (error) {
      console.error('加载规则列表失败:', error);
      message.error('获取规则列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 应用前端搜索过滤
  const applySearchFilter = (rules: SalaryRule[]) => {
    if (!searchText) {
      setRules(rules);
      return;
    }

    const filteredRules = rules.filter(rule => {
      const searchLower = searchText.toLowerCase();
      // 搜索配置名称
      if (rule.position.toLowerCase().includes(searchLower)) {
        return true;
      }
      // 搜索角色名称
      const roleName = getRoleName(rule.roleId).toLowerCase();
      if (roleName.includes(searchLower)) {
        return true;
      }
      return false;
    });

    console.log('过滤后规则数量:', filteredRules.length);
    setRules(filteredRules);
  };

  useEffect(() => {
    loadRules();
  }, []);



  // 搜索功能
  const handleSearch = () => {
    // 无论是否已有数据，都从API加载数据，确保触发后端搜索逻辑
    loadRules();
  };

  // 重置搜索
  const handleReset = async () => {
    // 先清空搜索文本
    setSearchText('');
    // 调用加载函数，传入true表示重置搜索，加载所有数据
    await loadRules(true);
  };

  // 打开新增弹窗
  const handleAdd = () => {
    setEditingRule(null);
    form.resetFields();
    setModalVisible(true);
  };

  // 打开编辑弹窗
  const handleEdit = (record: SalaryRule) => {
    setEditingRule(record);
    form.setFieldsValue({
      ...record,
    });
    setModalVisible(true);
  };

  // 生成唯一ID
  const generateId = () => {
    // 从现有规则中获取最大的ID数字部分
    let maxId = 0;
    allRules.forEach(rule => {
      const id = rule.id;
      if (id && id.startsWith('CONFIG')) {
        const numPart = id.substring(6);
        const num = parseInt(numPart, 10);
        if (!isNaN(num) && num > maxId) {
          maxId = num;
        }
      }
    });
    // 生成新的ID：CONFIG + 三位数字编号
    const newId = maxId + 1;
    return `CONFIG${newId.toString().padStart(3, '0')}`;
  };

  // 保存规则
  const handleSave = async () => {
    try {
      const values = await form.validateFields();

      // 从localStorage获取当前用户信息
      const userInfoStr = localStorage.getItem('userInfo');
      const userInfo = userInfoStr ? JSON.parse(userInfoStr) : null;
      const createUserId = userInfo?.userId || '';

      if (!createUserId) {
        message.error('请先登录');
        return;
      }

      // 构建后端需要的请求参数
      // 后端字段：config_id, role_id, config_name, salary_calc_type, salary_standard, status, create_user_id
      const requestData = {
        configId: editingRule?.id || generateId(),
        roleId: values.roleId || '',
        configName: values.position || values.configName,
        salaryCalcType: values.salaryCalcType || 'BASE',
        salaryStandard: values.baseSalary || 0,
        status: values.status === 'active' ? 1 : 0,
        createUserId: createUserId,
        // 保留前端扩展字段
        department: values.department,
        position: values.position,
        baseSalary: values.baseSalary,
        performanceBonus: values.performanceBonus,
        overtimeRate: values.overtimeRate,
        badFruitStandard: values.badFruitStandard,
        rewardPerPoint: values.rewardPerPoint,
        goodRateBonus: values.goodRateBonus,
      };

      if (editingRule) {
        // 更新规则
        await financeApi.updateSalaryConfig(requestData);
        message.success('更新成功');
      } else {
        // 新增规则
        await financeApi.addSalaryConfig(requestData);
        message.success('创建成功');
      }
      setModalVisible(false);
      loadRules();
    } catch (error) {
      console.error('保存规则失败:', error);
      message.error('保存失败');
    }
  };

  // 删除规则
  const handleDelete = async (id: string) => {
    try {
      await financeApi.deleteSalaryConfig(id);
      message.success('删除成功');
      loadRules();
    } catch (error) {
      console.error('删除规则失败:', error);
      message.error('删除失败');
    }
  };

  // 批量删除
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的规则');
      return;
    }

    try {
      // 批量删除：将ID数组用逗号分隔
      const ids = selectedRowKeys.join(',');
      await financeApi.deleteSalaryConfig(ids);
      message.success(`成功删除 ${selectedRowKeys.length} 条规则`);
      setSelectedRowKeys([]);
      loadRules();
    } catch (error) {
      console.error('批量删除规则失败:', error);
      message.error('批量删除失败');
    }
  };



  // 根据角色ID获取角色名称
  const getRoleName = (roleId: string) => {
    const role = roles.find(r => r.value === roleId);
    return role ? role.label : roleId;
  };

  // 表格列配置
  const columns = [
    {
      title: '配置ID',
      dataIndex: 'id',
      key: 'id',
      width: 120,
    },
    {
      title: '角色',
      dataIndex: 'roleId',
      key: 'roleId',
      render: (roleId: string) => (
        <Text strong style={{ color: '#2c3e50' }}>{getRoleName(roleId)}</Text>
      ),
    },
    {
      title: '配置名称',
      dataIndex: 'position',
      key: 'position',
      render: (text: string) => (
        <Text strong style={{ color: '#2c3e50' }}>{text}</Text>
      ),
    },
    {
      title: '计费类型',
      dataIndex: 'salaryCalcType',
      key: 'salaryCalcType',
      render: (type: string) => (
        <Tag color={type === 'BASE' ? 'green' : 'blue'} style={{ fontWeight: 500 }}>
          {type === 'BASE' ? '基本工资' : '按任务数计提'}
        </Tag>
      ),
    },
    {
      title: '薪资标准',
      dataIndex: 'baseSalary',
      key: 'baseSalary',
      render: (value: number) => (
        <Text style={{ color: '#52c41a', fontWeight: 500 }}>
          ¥{value?.toFixed(2) || '0.00'}
        </Text>
      ),
    },
    {
      title: '坏果率标准',
      dataIndex: 'badFruitStandard',
      key: 'badFruitStandard',
      width: 100,
      render: (value: number) => value ? `${value}%` : '-',
    },
    {
      title: '奖励金额',
      dataIndex: 'rewardPerPoint',
      key: 'rewardPerPoint',
      width: 100,
      render: (value: number) => value ? `¥${value.toFixed(2)}/%` : '-',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'success' : 'default'} style={{ fontWeight: 500 }}>
          {status === 'active' ? '启用' : '停用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: SalaryRule) => (
        <Space size="small">
          <Tooltip title="编辑">
            <Button
              type="primary"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(record)}
              style={{ borderRadius: 6 }}
            />
          </Tooltip>
          <Popconfirm
            title="确认删除"
            description="确定要删除这条计薪规则吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确认"
            cancelText="取消"
          >
            <Tooltip title="删除">
              <Button
                type="primary"
                danger
                icon={<DeleteOutlined />}
                size="small"
                style={{ borderRadius: 6 }}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 行选择配置
  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };

  return (
    <div style={{
      padding: '24px',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4edf5 100%)',
      minHeight: '100vh',
    }}>
      {/* 页面标题 */}
      <Card
        style={{
          marginBottom: 24,
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          border: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <Title level={3} style={{ margin: 0, color: '#2c3e50' }}>
              <SettingOutlined style={{ marginRight: 12, color: '#1890ff' }} />
              计薪规则配置
            </Title>
            <Text type="secondary" style={{ marginTop: 8, display: 'block' }}>
              配置不同部门和岗位的薪资计算规则
            </Text>
          </div>
          <div>
            <Text type="secondary" style={{ fontSize: 13 }}>
              共 {rules.length} 条规则
            </Text>
          </div>
        </div>
      </Card>

      {/* 搜索和操作区域 */}
      <Card
        style={{
          marginBottom: 24,
          borderRadius: 12,
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          border: 'none',
        }}
      >
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={8} lg={6}>
            <Input
              placeholder="搜索配置名称或角色"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
              style={{ borderRadius: 6 }}
            />
          </Col>
          <Col xs={24} sm={12} md={16} lg={18}>
            <Space wrap>
              <Button
                type="primary"
                icon={<SearchOutlined />}
                onClick={handleSearch}
                style={{ borderRadius: 6 }}
              >
                搜索
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset} style={{ borderRadius: 6 }}>
                重置
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleAdd}
                style={{ borderRadius: 6 }}
              >
                新增规则
              </Button>
              {selectedRowKeys.length > 0 && (
                <Popconfirm
                  title="批量删除"
                  description={`确定要删除选中的 ${selectedRowKeys.length} 条规则吗？`}
                  onConfirm={handleBatchDelete}
                  okText="确认"
                  cancelText="取消"
                >
                  <Button danger style={{ borderRadius: 6 }}>
                    批量删除 ({selectedRowKeys.length})
                  </Button>
                </Popconfirm>
              )}
            </Space>
          </Col>
        </Row>
      </Card>

      {/* 规则列表表格 */}
      <Card
        style={{
          borderRadius: 12,
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          border: 'none',
        }}
      >
        <Table
          columns={columns}
          dataSource={rules}
          rowKey="id"
          loading={loading}
          rowSelection={rowSelection}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      {/* 新增/编辑弹窗 */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <SettingOutlined style={{ marginRight: 8, color: '#1890ff' }} />
            <span>{editingRule ? '编辑计薪规则' : '新增计薪规则'}</span>
          </div>
        }
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => setModalVisible(false)}
        width={700}
        okText="保存"
        cancelText="取消"
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            status: 'active',
            baseSalary: 0,
            performanceBonus: 0,
            overtimeRate: 1.5,
            badFruitStandard: 0,
            rewardPerPoint: 0,
            goodRateBonus: 0,
          }}
        >
          <Divider orientation="left" style={{ marginTop: 0 }}>
            <Text strong style={{ fontSize: 14 }}>
              <TeamOutlined style={{ marginRight: 6 }} />
              基本信息
            </Text>
          </Divider>

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="position"
                label="配置名称"
                rules={[{ required: true, message: '请输入配置名称' }]}
              >
                <Input placeholder="请输入配置名称" style={{ borderRadius: 6 }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="roleId"
                label="角色"
                rules={[{ required: true, message: '请选择角色' }]}
              >
                <Select
                  placeholder="选择角色"
                  style={{ borderRadius: 6 }}
                  loading={rolesLoading}
                >
                  {roles.map(role => (
                    <Option key={role.value} value={role.value}>{role.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="salaryCalcType"
                label="计费类型"
                rules={[{ required: true, message: '请选择计费类型' }]}
              >
                <Select placeholder="选择计费类型" style={{ borderRadius: 6 }}>
                  <Option value="BASE">基本工资</Option>
                  <Option value="TASK_COUNT">按任务数计提</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">
            <Text strong style={{ fontSize: 14 }}>
              <DollarOutlined style={{ marginRight: 6 }} />
              薪资设置
            </Text>
          </Divider>

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="baseSalary"
                label="薪资标准 (元)"
                rules={[{ required: true, message: '请输入薪资标准' }]}
              >
                <InputNumber
                  min={0}
                  precision={2}
                  style={{ width: '100%', borderRadius: 6 }}
                  prefix="¥"
                  placeholder="请输入薪资标准"
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="goodRateBonus" label="良好率奖励 (元)">
                <InputNumber min={0} precision={2} style={{ width: '100%', borderRadius: 6 }} prefix="¥" placeholder="0.00" />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">
            <Text strong style={{ fontSize: 14 }}>
              <PercentageOutlined style={{ marginRight: 6 }} />
              坏果率奖惩规则
            </Text>
          </Divider>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="badFruitStandard" label="坏果率标准 (%)">
                <InputNumber min={0} max={100} precision={1} style={{ width: '100%', borderRadius: 6 }} placeholder="如: 5.0" addonAfter="%" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="rewardPerPoint" label="每低于标准1%奖励 (元)">
                <InputNumber min={0} precision={2} style={{ width: '100%', borderRadius: 6 }} prefix="¥" placeholder="0.00" />
              </Form.Item>
            </Col>
          </Row>

          <Divider orientation="left">
            <Text strong style={{ fontSize: 14 }}>
              <ClockCircleOutlined style={{ marginRight: 6 }} />
              其他设置
            </Text>
          </Divider>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="status"
                label="状态"
                valuePropName="checked"
                getValueFromEvent={(checked) => checked ? 'active' : 'inactive'}
                getValueProps={(value) => ({ checked: value === 'active' })}
              >
                <Switch
                  checkedChildren="启用"
                  unCheckedChildren="停用"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="备注说明"
          >
            <Input.TextArea
              rows={3}
              placeholder="请输入备注说明（可选）"
              style={{ borderRadius: 6 }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default SalaryRules;