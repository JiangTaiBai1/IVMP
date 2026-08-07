import React, { useState, useCallback, useRef } from 'react';
import ProTable, { ActionType, ProColumns } from '@ant-design/pro-table';
import {
  Card,
  Col,
  Row,
  Tabs,
  Button,
  message,
  Space,
  Tag,
  Statistic,
  Form,
  Input,
  Select,
  DatePicker,
  Modal,
  Popconfirm,
  Checkbox,
} from 'antd';
import { ReloadOutlined, DownloadOutlined, PlusOutlined } from '@ant-design/icons';
import GlobalHeader from '@/components/GlobalHeader';
import baseApi from '@/services/xm/baseApi';

const { Option } = Select;

const InventoryManagement: React.FC = () => {
  const [activeTabKey, setActiveTabKey] = useState<string>('fruit');
  const [queryForm, setQueryForm] = useState<any>({
    fruit: {
      fruitGrade: '',
      storageLocation: '',
    },
    loss: {
      taskId: '',
      lossType: '',
      lossReason: '',
      recordUserId: '',
    },
    replenish: {
      status: '',
      consumableType: '',
      applicantId: '',
      handlerId: '',
    },
    usage: {
      taskId: '',
      consumableType: '',
      uploadUserId: '',
    },
    finished: {
      fruitType: '',
      grade: '',
      batchNo: '',
    },
  });
  const [searchForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [addForm] = Form.useForm();
  const actionRef = useRef<ActionType>();
  const [tableStats, setTableStats] = useState({
    fruit: {
      total: 0,
      totalQuantity: 0,
    },
    loss: {
      total: 0,
      totalQuantity: 0,
    },
    replenish: {
      total: 0,
      pendingCount: 0,
    },
    usage: {
      total: 0,
      totalQuantity: 0,
    },
  });

  // 模态框状态
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [processModalVisible, setProcessModalVisible] = useState(false);
  const [auditModalVisible, setAuditModalVisible] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<any>(null);
  const [currentAction, setCurrentAction] = useState<'view' | 'edit' | null>(null);

  // 获取当前登录用户信息
  const getCurrentUser = () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      return {
        userId: userInfo.userId || userInfo.user_id || 'system',
        userName: userInfo.userName || userInfo.user_name || '系统用户',
      };
    } catch {
      return { userId: 'system', userName: '系统用户' };
    }
  };

  // 处理表单状态
  const [processForm] = Form.useForm();
  const [auditForm] = Form.useForm();
  const [processing, setProcessing] = useState(false);
  const [auditing, setAuditing] = useState(false);

  // 批量选择状态
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);

  // 提醒和预警状态
  const [hasPendingReplenish, setHasPendingReplenish] = useState(false);
  const [quantityWarnings, setQuantityWarnings] = useState<any[]>([]);

  const refreshList = () => actionRef.current?.reload();

  const handleSearch = async () => {
    const values = await searchForm.validateFields();
    setQueryForm(prev => ({
      ...prev,
      [activeTabKey]: values,
    }));
    refreshList();
  };

  const handleReset = () => {
    searchForm.resetFields();
    setQueryForm(prev => ({
      ...prev,
      [activeTabKey]: {},
    }));
    refreshList();
  };

  const handleTabChange = (key: string) => {
    setActiveTabKey(key);
    searchForm.resetFields();
    setQueryForm(prev => ({
      ...prev,
      [key]: {},
    }));
  };

  // 操作按钮点击处理函数
  const handleView = (record: any) => {
    setCurrentRecord(record);
    setCurrentAction('view');
    setViewModalVisible(true);
  };

  const handleEdit = (record: any) => {
    setCurrentRecord(record);
    setCurrentAction('edit');
    editForm.setFieldsValue(record);
    setEditModalVisible(true);
  };

  const handleDelete = async (record: any) => {
    try {
      let deleteApi;
      let idField;

      switch (activeTabKey) {
        case 'fruit':
          deleteApi = baseApi.deleteFruitInventory;
          idField = 'inventoryId';
          break;
        case 'loss':
          deleteApi = baseApi.deleteLossRecord;
          idField = 'lossId';
          break;
        case 'replenish':
          deleteApi = baseApi.deleteReplenish;
          idField = 'applyId';
          break;
        case 'usage':
          deleteApi = baseApi.deleteUsage;
          idField = 'usageId';
          break;
        case 'finished':
          deleteApi = baseApi.deleteFinishedInventory;
          idField = 'id';
          break;
        default:
          return;
      }

      await deleteApi(record[idField]);
      message.success('删除成功');
      refreshList();
    } catch (error) {
      console.error('删除失败:', error);
      message.error('删除失败');
    }
  };

  // 批量删除
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的记录');
      return;
    }

    try {
      let deleteApi;

      switch (activeTabKey) {
        case 'fruit':
          deleteApi = baseApi.deleteFruitInventory;
          break;
        case 'loss':
          deleteApi = baseApi.deleteLossRecord;
          break;
        case 'replenish':
          deleteApi = baseApi.deleteReplenish;
          break;
        case 'usage':
          deleteApi = baseApi.deleteUsage;
          break;
        case 'finished':
          deleteApi = baseApi.deleteFinishedInventory;
          break;
        default:
          return;
      }

      await deleteApi(selectedRowKeys);
      message.success(`成功删除 ${selectedRowKeys.length} 条记录`);
      setSelectedRowKeys([]);
      refreshList();
    } catch (error) {
      console.error('批量删除失败:', error);
      message.error('批量删除失败');
    }
  };

  // 编辑保存
  const handleEditSave = async () => {
    try {
      const values = await editForm.validateFields();
      let updateApi;

      switch (activeTabKey) {
        case 'fruit':
          updateApi = baseApi.updateFruitInventory;
          break;
        case 'loss':
          updateApi = baseApi.updateLossRecord;
          break;
        case 'replenish':
          updateApi = baseApi.updateReplenish;
          break;
        case 'usage':
          updateApi = baseApi.updateUsage;
          break;
        case 'finished':
          updateApi = baseApi.updateFinishedInventory;
          break;
        default:
          return;
      }

      await updateApi(values);
      message.success('编辑成功');
      setEditModalVisible(false);
      refreshList();
    } catch (error) {
      console.error('编辑失败:', error);
      message.error('编辑失败');
    }
  };

  // 打开新增模态框
  const handleAdd = () => {
    addForm.resetFields();
    setAddModalVisible(true);
  };

  // 生成唯一ID
  const generateId = () => {
    return 'ID' + Date.now() + Math.floor(Math.random() * 10000);
  };

  // 新增保存
  const handleAddSave = async () => {
    try {
      const values = await addForm.validateFields();
      let addApi;
      let newValues = { ...values };

      switch (activeTabKey) {
        case 'fruit':
          addApi = baseApi.addFruitInventory;
          newValues.inventoryId = generateId();
          const currentUser = getCurrentUser();
          newValues.updateUserId = currentUser.userId;
          break;
        case 'loss':
          addApi = baseApi.addLossRecord;
          newValues.lossId = generateId();
          break;
        case 'replenish':
          addApi = baseApi.addReplenish;
          newValues.applyId = generateId();
          break;
        case 'usage':
          addApi = baseApi.addUsage;
          newValues.usageId = generateId();
          break;
        case 'finished':
          addApi = baseApi.addFinishedInventory;
          break;
        default:
          return;
      }

      await addApi(newValues);
      message.success('新增成功');
      setAddModalVisible(false);
      refreshList();
    } catch (error) {
      console.error('新增失败:', error);
      message.error('新增失败');
    }
  };

  // 打开处理模态框
  const handleProcess = (record: any) => {
    if (record.status !== '待处理') {
      message.warning('只有待处理的申请才能进行处理');
      return;
    }
    setCurrentRecord(record);
    processForm.resetFields();
    setProcessModalVisible(true);
  };

  // 处理补货申请
  const handleProcessSubmit = async (action: 'approve' | 'reject' | 'return') => {
    try {
      const values = await processForm.validateFields();
      setProcessing(true);

      const updateData = {
        applyId: currentRecord.applyId,
        status: action === 'approve' ? '已处理' : action === 'reject' ? '已拒绝' : '待修改',
        handlerId: getCurrentUser().userId,
        handleTime: new Date().toISOString(),
        handleOpinion: values.handleOpinion,
      };

      await baseApi.updateReplenish(updateData);
      message.success(`申请已${action === 'approve' ? '批准' : action === 'reject' ? '驳回' : '退回修改'}`);
      setProcessModalVisible(false);
      refreshList();
    } catch (error) {
      console.error('处理失败:', error);
      message.error('处理失败');
    } finally {
      setProcessing(false);
    }
  };

  // 打开损耗审核模态框
  const handleAudit = (record: any) => {
    setCurrentRecord(record);
    auditForm.resetFields();
    setAuditModalVisible(true);
  };

  // 提交损耗审核
  const handleAuditSubmit = async () => {
    try {
      const values = await auditForm.validateFields();
      setAuditing(true);
      const currentUser = getCurrentUser();

      const auditData = {
        lossId: currentRecord.lossId,
        auditStatus: values.auditStatus,
        auditReason: values.auditReason,
        auditUserId: currentUser.userId,
        auditUserName: currentUser.userName,
        auditTime: new Date().toISOString(),
      };

      await baseApi.updateLossRecord(auditData);
      message.success(`损耗记录已${values.auditStatus === '1' ? '审核通过' : '审核拒绝'}`);
      setAuditModalVisible(false);
      refreshList();
    } catch (error) {
      console.error('审核失败:', error);
      message.error('审核失败');
    } finally {
      setAuditing(false);
    }
  };

  // 导出数据
  const handleExport = async () => {
    try {
      let exportApi;
      let exportData = {
        ...queryForm[activeTabKey],
      };

      // 如果有选中的记录，只导出选中的
      if (selectedRowKeys.length > 0) {
        exportData.ids = selectedRowKeys;
      }

      switch (activeTabKey) {
        case 'fruit':
          exportApi = baseApi.exportFruitInventory;
          break;
        case 'loss':
          exportApi = baseApi.exportLossRecord;
          break;
        case 'replenish':
          exportApi = baseApi.exportReplenish;
          break;
        case 'usage':
          exportApi = baseApi.exportUsage;
          break;
        default:
          return;
      }

      const response = await exportApi(exportData);

      // 创建Blob对象并下载
      const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${activeTabKey === 'fruit' ? '果品库存' : activeTabKey === 'loss' ? '损耗记录' : activeTabKey === 'replenish' ? '补货申请' : activeTabKey === 'finished' ? '成品库存' : '耗材使用记录'}_${new Date().getTime()}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      message.success('导出成功');
    } catch (error) {
      console.error('导出失败:', error);
      message.error('导出失败');
    }
  };

  // 成品库存列定义
  const finishedColumns: ProColumns<any>[] = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80,
      ellipsis: true,
    },
    {
      title: '产品名称',
      dataIndex: 'productName',
      width: 150,
      ellipsis: true,
    },
    {
      title: '水果类型',
      dataIndex: 'fruitType',
      width: 100,
      valueType: 'select',
      valueEnum: {
        '苹果': { text: '苹果' },
        '梨': { text: '梨' },
        '桃子': { text: '桃子' },
        '葡萄': { text: '葡萄' },
        '柑橘': { text: '柑橘' },
      },
    },
    {
      title: '品质等级',
      dataIndex: 'grade',
      width: 80,
      render: (_: any, record: any) => {
        const colorMap: Record<string, string> = {
          '特级': '#f50',
          '一级': '#2db7f5',
          '二级': '#87d068',
        };
        return <Tag color={colorMap[record.grade] || 'default'}>{record.grade || '-'}</Tag>;
      },
    },
    {
      title: '数量(kg)',
      dataIndex: 'quantity',
      width: 100,
      align: 'right',
    },
    {
      title: '单位',
      dataIndex: 'unit',
      width: 60,
    },
    {
      title: '批次号',
      dataIndex: 'batchNo',
      width: 120,
      ellipsis: true,
    },
    {
      title: '关联任务ID',
      dataIndex: 'taskId',
      width: 120,
      ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 160,
      valueType: 'dateTime',
    },
    {
      title: '操作',
      valueType: 'option',
      width: 160,
      render: (_: any, record: any) => [
        <a key="view" onClick={() => handleView(record)}>查看</a>,
        <a key="edit" onClick={() => handleEdit(record)}>编辑</a>,
        <Popconfirm
          key="delete"
          title="确定要删除这条记录吗？"
          onConfirm={() => handleDelete(record)}
          okText="确定"
          cancelText="取消"
        >
          <a style={{ color: 'red' }}>删除</a>
        </Popconfirm>,
      ],
    },
  ];

  // 成品库存请求函数
  const finishedRequest = async (params: any) => {
    const { current, pageSize } = params;
    try {
      const queryParams = {
        ...queryForm.finished,
        pageNum: current,
        pageSize: pageSize,
      };
      const res = await baseApi.getFinishedInventoryList(queryParams);
      return {
        data: res.rows || [],
        total: res.total || 0,
        success: true,
      };
    } catch (error) {
      console.error('获取成品库存失败:', error);
      message.error('获取成品库存失败');
      return {
        data: [],
        total: 0,
        success: false,
      };
    }
  };

  // 果品库存列定义
  const fruitColumns: ProColumns<any>[] = [
    {
      title: '库存ID',
      dataIndex: 'inventoryId',
      width: 120,
    },
    {
      title: '果品等级',
      dataIndex: 'fruitGrade',
      width: 100,
      render: (_: any, record: any) => {
        let color = 'orange'; // 默认颜色
        if (record.fruitGrade === 'GRADE001') {
          color = 'green';
        } else if (record.fruitGrade === 'GRADE002') {
          color = 'blue';
        }
        return (
          <Tag color={color}>
            {record.fruitGrade || '-'}
          </Tag>
        );
      },
    },
    {
      title: '库存数量',
      dataIndex: 'fruitQuantity',
      width: 100,
      render: (_: any, record: any) => `${record.fruitQuantity || 0}`,
    },
    {
      title: '存储位置',
      dataIndex: 'storageLocation',
      width: 150,
      render: (_: any, record: any) => record.storageLocation || '-',
    },
    {
      title: '更新时间',
      dataIndex: 'updateTime',
      width: 160,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 180,
      render: (_: any, record: any) => [
        <a key="view" onClick={() => handleView(record)}>查看</a>,
        <a key="edit" onClick={() => handleEdit(record)}>编辑</a>,
        <Popconfirm
          title="确定要删除这条记录吗？"
          onConfirm={() => handleDelete(record)}
          okText="确定"
          cancelText="取消"
        >
          <a key="delete" style={{ color: 'red' }}>删除</a>
        </Popconfirm>,
      ],
    },
  ];



  // 耗材使用记录列定义
  const usageColumns: ProColumns<any>[] = [
    {
      title: '使用记录ID',
      dataIndex: 'usageId',
      width: 120,
    },
    {
      title: '关联任务ID',
      dataIndex: 'taskId',
      width: 100,
    },
    {
      title: '耗材类型',
      dataIndex: 'consumableType',
      width: 100,
    },
    {
      title: '请求使用数量',
      dataIndex: 'requestQuantity',
      width: 120,
      render: (_: any, record: any) => record.requestQuantity || 0,
    },
    {
      title: '实际扣减数量',
      dataIndex: 'consumableQuantity',
      width: 120,
      render: (_: any, record: any) => record.consumableQuantity || 0,
    },
    {
      title: '缺口数量',
      dataIndex: 'shortageQuantity',
      width: 100,
      render: (_: any, record: any) => record.shortageQuantity || 0,
    },
    {
      title: '差异预警',
      dataIndex: 'diffWarning',
      width: 120,
      render: (_: any, record: any) => {
        const requestQty = record.requestQuantity || 0;
        const actualQty = record.consumableQuantity || 0;
        if (requestQty > 0) {
          const diff = Math.abs(actualQty - requestQty) / requestQty;
          if (diff > 0.2) { // 20%阈值
            return <Tag color="red">差异 {((diff * 100).toFixed(0))}%</Tag>;
          }
        }
        return '-';
      },
    },
    {
      title: '操作人ID',
      dataIndex: 'uploadUserId',
      width: 100,
    },
    {
      title: '操作时间',
      dataIndex: 'uploadTime',
      width: 160,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 180,
      render: (_: any, record: any) => [
        <a key="view" onClick={() => handleView(record)}>查看</a>,
        <a key="edit" onClick={() => handleEdit(record)}>编辑</a>,
        <Popconfirm
          title="确定要删除这条记录吗？"
          onConfirm={() => handleDelete(record)}
          okText="确定"
          cancelText="取消"
        >
          <a key="delete" style={{ color: 'red' }}>删除</a>
        </Popconfirm>,
      ],
    },
  ];

  // 损耗记录列定义
  const lossColumns: ProColumns<any>[] = [
    {
      title: '损耗记录ID',
      dataIndex: 'lossId',
      width: 120,
    },
    {
      title: '关联任务ID',
      dataIndex: 'taskId',
      width: 100,
    },
    {
      title: '损耗类型',
      dataIndex: 'lossType',
      width: 100,
      valueType: 'select',
      valueEnum: {
        采摘损耗: { text: '采摘损耗' },
        分拣损耗: { text: '分拣损耗' },
        运输损耗: { text: '运输损耗' },
      },
    },
    {
      title: '损耗数量',
      dataIndex: 'lossQuantity',
      width: 100,
      render: (_: any, record: any) => record.lossQuantity || 0,
    },
    {
      title: '损耗原因',
      dataIndex: 'lossReason',
      width: 150,
      render: (_: any, record: any) => record.lossReason || '-',
    },
    {
      title: '记录人ID',
      dataIndex: 'recordUserId',
      width: 100,
      render: (_: any, record: any) => record.recordUserId || '-',
    },
    {
      title: '记录时间',
      dataIndex: 'recordTime',
      width: 160,
    },
    {
      title: '审核状态',
      dataIndex: 'auditStatus',
      width: 100,
      render: (_: any, record: any) => {
        const statusMap: any = {
          '0': { color: 'orange', text: '待审核' },
          '1': { color: 'green', text: '已通过' },
          '2': { color: 'red', text: '已拒绝' },
        };
        const config = statusMap[record.auditStatus] || { color: 'default', text: '待审核' };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '审核人',
      dataIndex: 'auditUserName',
      width: 100,
      render: (_: any, record: any) => record.auditUserName || '-',
    },
    {
      title: '审核时间',
      dataIndex: 'auditTime',
      width: 160,
      render: (_: any, record: any) => record.auditTime || '-',
    },
    {
      title: '审核理由',
      dataIndex: 'auditReason',
      width: 150,
      ellipsis: true,
      render: (_: any, record: any) => record.auditReason || '-',
    },
    {
      title: '操作',
      valueType: 'option',
      width: 220,
      render: (_: any, record: any) => [
        <a key="view" onClick={() => handleView(record)}>查看</a>,
        <a key="edit" onClick={() => handleEdit(record)}>编辑</a>,
        ...(!record.auditStatus || record.auditStatus === '0'
          ? [<a key="audit" style={{ color: '#1890ff' }} onClick={() => handleAudit(record)}>审核</a>]
          : []),
        <Popconfirm
          title="确定要删除这条记录吗？"
          onConfirm={() => handleDelete(record)}
          okText="确定"
          cancelText="取消"
        >
          <a key="delete" style={{ color: 'red' }}>删除</a>
        </Popconfirm>,
      ],
    },
  ];

  // 补货申请列定义
  const replenishColumns: ProColumns<any>[] = [
    {
      title: '申请ID',
      dataIndex: 'applyId',
      width: 120,
    },
    {
      title: '申请人ID',
      dataIndex: 'applicantId',
      width: 120,
      render: (_: any, record: any) => record.applicantId || '-',
    },
    {
      title: '耗材类型',
      dataIndex: 'consumableType',
      width: 100,
      render: (_: any, record: any) => record.consumableType || '-',
    },
    {
      title: '申请数量',
      dataIndex: 'applyQuantity',
      width: 100,
      render: (_: any, record: any) => record.applyQuantity || 0,
    },
    {
      title: '申请时间',
      dataIndex: 'applyTime',
      width: 160,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (_: any, record: any) => (
        <Tag color={record.status === '待处理' ? 'orange' : record.status === '已处理' ? 'green' : 'red'}>
          {record.status || '-'}
        </Tag>
      ),
    },
    {
      title: '处理人ID',
      dataIndex: 'handlerId',
      width: 120,
      render: (_: any, record: any) => record.handlerId || '-',
    },
    {
      title: '补货原因',
      dataIndex: 'applyReason',
      width: 180,
      ellipsis: true,
      render: (_: any, record: any) => record.applyReason || '-',
    },
    {
      title: '处理时间',
      dataIndex: 'handleTime',
      width: 160,
      render: (_: any, record: any) => record.handleTime || '-',
    },
    {
      title: '操作',
      valueType: 'option',
      width: 240,
      render: (_: any, record: any) => {
        const actions = [
          <a key="view" onClick={() => handleView(record)}>查看</a>,
          <a key="edit" onClick={() => handleEdit(record)}>编辑</a>,
        ];

        // 只有待处理的申请才能进行处理
        if (record.status === '待处理') {
          actions.push(
            <a key="process" style={{ color: '#1890ff' }} onClick={() => handleProcess(record)}>处理</a>
          );
        }

        actions.push(
          <Popconfirm
            title="确定要删除这条记录吗？"
            onConfirm={() => handleDelete(record)}
            okText="确定"
            cancelText="取消"
          >
            <a key="delete" style={{ color: 'red' }}>删除</a>
          </Popconfirm>
        );

        return actions;
      },
    },
  ];

  // 果品库存请求函数
  const fruitRequest = async (params: any) => {
    const { current, pageSize } = params;
    try {
      const res: any = await baseApi.getFruitInventoryList({
        pageNum: current,
        pageSize,
        ...queryForm.fruit,
      });

      const list = res.rows || res.list || [];
      const total = res.total || 0;
      const totalQuantity = list.reduce((sum: number, item: any) => sum + (item.fruitQuantity || 0), 0);

      setTableStats(prev => ({
        ...prev,
        fruit: {
          total,
          totalQuantity,
        },
      }));

      return {
        data: list,
        total,
        success: true,
      };
    } catch (error) {
      console.error('获取果品库存失败:', error);
      message.error('获取果品库存失败');
      return {
        data: [],
        total: 0,
        success: false,
      };
    }
  };



  // 损耗记录请求函数
  const lossRequest = async (params: any) => {
    const { current, pageSize } = params;
    try {
      console.log('请求损耗记录数据:', {
        pageNum: current,
        pageSize,
        ...queryForm.loss,
      });
      const res: any = await baseApi.getLossRecordList({
        pageNum: current,
        pageSize,
        ...queryForm.loss,
      });
      console.log('损耗记录响应数据:', res);

      const list = res.rows || res.list || [];
      const total = res.total || 0;
      const totalQuantity = list.reduce((sum: number, item: any) => sum + (item.lossQuantity || 0), 0);

      setTableStats(prev => ({
        ...prev,
        loss: {
          total,
          totalQuantity,
        },
      }));

      return {
        data: list,
        total,
        success: true,
      };
    } catch (error) {
      console.error('获取损耗记录失败:', error);
      message.error('获取损耗记录失败');
      return {
        data: [],
        total: 0,
        success: false,
      };
    }
  };

  // 补货申请请求函数
  const replenishRequest = async (params: any) => {
    const { current, pageSize } = params;
    try {
      console.log('请求补货申请数据:', {
        pageNum: current,
        pageSize,
        ...queryForm.replenish,
      });
      const res: any = await baseApi.getReplenishList({
        pageNum: current,
        pageSize,
        ...queryForm.replenish,
      });
      console.log('补货申请响应数据:', res);

      const list = res.rows || res.list || [];
      const total = res.total || 0;
      const pendingCount = list.filter((item: any) => item.status === '待处理').length;

      // 检查是否有待处理的申请
      const hasPending = pendingCount > 0;
      setHasPendingReplenish(hasPending);

      // 如果有待处理申请，显示提醒
      if (hasPending) {
        message.warning(`有 ${pendingCount} 条补货申请待处理，请及时处理！`);
      }

      setTableStats(prev => ({
        ...prev,
        replenish: {
          total,
          pendingCount,
        },
      }));

      return {
        data: list,
        total,
        success: true,
      };
    } catch (error) {
      console.error('获取补货申请失败:', error);
      message.error('获取补货申请失败');
      return {
        data: [],
        total: 0,
        success: false,
      };
    }
  };

  // 耗材使用记录请求函数
  const usageRequest = async (params: any) => {
    const { current, pageSize } = params;
    try {
      console.log('请求耗材使用记录数据:', {
        pageNum: current,
        pageSize,
        ...queryForm.usage,
      });
      const res: any = await baseApi.getUsageList({
        pageNum: current,
        pageSize,
        ...queryForm.usage,
      });
      console.log('耗材使用记录响应数据:', res);

      const list = res.rows || res.list || [];
      const total = res.total || 0;
      const totalQuantity = list.reduce((sum: number, item: any) => sum + (item.consumableQuantity || 0), 0);

      // 检查耗材数量差异预警
      const warnings = [];
      const threshold = 0.2; // 20%阈值

      list.forEach((item: any) => {
        const requestQty = item.requestQuantity || 0;
        const actualQty = item.consumableQuantity || 0;

        if (requestQty > 0) {
          const diff = Math.abs(actualQty - requestQty) / requestQty;
          if (diff > threshold) {
            warnings.push({
              id: item.usageId,
              consumableType: item.consumableType,
              requestQuantity: requestQty,
              actualQuantity: actualQty,
              diff: (diff * 100).toFixed(2),
            });
          }
        }
      });

      setQuantityWarnings(warnings);

      // 如果有差异预警，显示提醒
      if (warnings.length > 0) {
        message.warning(`有 ${warnings.length} 条耗材使用记录存在数量差异，请核实！`);
      }

      setTableStats(prev => ({
        ...prev,
        usage: {
          total,
          totalQuantity,
        },
      }));

      return {
        data: list,
        total,
        success: true,
      };
    } catch (error) {
      console.error('获取耗材使用记录失败:', error);
      message.error('获取耗材使用记录失败');
      return {
        data: [],
        total: 0,
        success: false,
      };
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <GlobalHeader />

      {/* 全局预警和提醒区域 */}
      <div style={{ marginBottom: 16 }}>
        {/* 待处理补货申请提醒 */}
        {hasPendingReplenish && (
          <Card style={{ marginBottom: 16, borderColor: '#faad14' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, color: '#fa8c16' }}>⚠️ 待处理补货申请提醒</h3>
              <Button type="primary" size="small" onClick={() => setActiveTabKey('replenish')}>
                查看待处理申请
              </Button>
            </div>
            <p style={{ marginTop: 8 }}>有 {tableStats.replenish.pendingCount} 条补货申请待处理，请及时处理以确保库存充足。</p>
          </Card>
        )}

        {/* 耗材数量差异预警 */}
        {quantityWarnings.length > 0 && (
          <Card style={{ marginBottom: 16, borderColor: '#ff4d4f' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ margin: 0, color: '#ff4d4f' }}>⚠️ 耗材数量差异预警</h3>
              <Button size="small" onClick={() => setQuantityWarnings([])}>清除预警</Button>
            </div>
            <div style={{ maxHeight: 200, overflowY: 'auto' }}>
              {quantityWarnings.map((warning, index) => (
                <div key={warning.id || index} style={{ padding: 8, borderBottom: '1px solid #f0f0f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span><strong>耗材类型:</strong> {warning.consumableType}</span>
                    <Tag color="red">差异 {warning.diff}%</Tag>
                  </div>
                  <div style={{ marginTop: 4 }}>
                    <span>请求数量: {warning.requestQuantity} | 实际数量: {warning.actualQuantity}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Tabs activeKey={activeTabKey} onChange={handleTabChange}>
          <Tabs.TabPane tab="果品库存" key="fruit">
            <Form form={searchForm} layout="vertical">
              <Row gutter={16} align="middle">
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="fruitGrade" label="果品等级" style={{ marginBottom: 8 }}>
                    <Select allowClear placeholder="请选择果品等级">
                      <Option value="GRADE001">GRADE001</Option>
                      <Option value="GRADE002">GRADE002</Option>
                      <Option value="GRADE003">GRADE003</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="storageLocation" label="存储位置" style={{ marginBottom: 8 }}>
                    <Select allowClear placeholder="请选择存储位置">
                      <Option value="冷库A-01">冷库A-01</Option>
                      <Option value="冷库A-02">冷库A-02</Option>
                      <Option value="冷库B-01">冷库B-01</Option>
                      <Option value="冷库C-01">冷库C-01</Option>
                      <Option value="冷库C-02">冷库C-02</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16} justify="end">
                <Col>
                  <Space>
                    <Button type="primary" onClick={handleSearch}>搜索</Button>
                    <Button onClick={handleReset}>重置</Button>
                  </Space>
                </Col>
              </Row>
            </Form>

            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic title="库存种类" value={tableStats.fruit.total} />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic title="总库存量" value={tableStats.fruit.totalQuantity} suffix="kg" />
                </Card>
              </Col>
            </Row>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, gap: 12, flexWrap: 'wrap' }}>
              <Space>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} title="新增果品库存">
                  新增库存
                </Button>
                <Popconfirm
                  title="确定要删除选中的记录吗？"
                  onConfirm={handleBatchDelete}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button type="danger" disabled={selectedRowKeys.length === 0} title="批量删除">
                    批量删除
                  </Button>
                </Popconfirm>
              </Space>
              <Space>
                <Button icon={<DownloadOutlined />} onClick={handleExport} title="导出库存数据">
                  导出
                </Button>
                <Button icon={<ReloadOutlined />} onClick={refreshList} title="刷新库存列表">
                  刷新
                </Button>
              </Space>
            </div>

            <ProTable
              actionRef={actionRef}
              rowKey="inventoryId"
              headerTitle="果品库存列表"
              columns={fruitColumns}
              search={false}
              toolBarRender={false}
              request={fruitRequest}
              pagination={{ pageSize: 10, showSizeChanger: true }}
              tableLayout="fixed"
              scroll={{ x: 'max-content' }}
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
              }}
              tableAlertRender={({ selectedRowKeys }) => {
                if (selectedRowKeys.length > 0) {
                  return <div style={{ padding: '8px 16px', backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: '4px' }}>
                    {selectedRowKeys.length} 条记录已选择
                  </div>;
                }
                return null;
              }}
            />
          </Tabs.TabPane>



          <Tabs.TabPane tab="损耗管理" key="loss">
            <Form form={searchForm} layout="vertical">
              <Row gutter={16} align="middle">
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="taskId" label="关联任务ID" style={{ marginBottom: 8 }}>
                    <Input placeholder="请输入任务ID" allowClear />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="lossType" label="损耗类型" style={{ marginBottom: 8 }}>
                    <Select allowClear placeholder="请选择损耗类型">
                      <Option value="采摘损耗">采摘损耗</Option>
                      <Option value="分拣损耗">分拣损耗</Option>
                      <Option value="运输损耗">运输损耗</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="recordUserId" label="记录人ID" style={{ marginBottom: 8 }}>
                    <Input placeholder="请输入记录人ID" allowClear />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="lossReason" label="损耗原因" style={{ marginBottom: 8 }}>
                    <Input placeholder="请输入损耗原因" allowClear />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16} justify="end">
                <Col>
                  <Space>
                    <Button type="primary" onClick={handleSearch}>搜索</Button>
                    <Button onClick={handleReset}>重置</Button>
                  </Space>
                </Col>
              </Row>
            </Form>

            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic title="损耗记录数" value={tableStats.loss.total} />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic title="总损耗量" value={tableStats.loss.totalQuantity} />
                </Card>
              </Col>
            </Row>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, gap: 12, flexWrap: 'wrap' }}>
              <Space>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} title="新增损耗记录">
                  新增损耗
                </Button>
                <Popconfirm
                  title="确定要删除选中的记录吗？"
                  onConfirm={handleBatchDelete}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button type="danger" disabled={selectedRowKeys.length === 0} title="批量删除">
                    批量删除
                  </Button>
                </Popconfirm>
              </Space>
              <Space>
                <Button icon={<DownloadOutlined />} onClick={handleExport} title="导出损耗记录">
                  导出
                </Button>
                <Button icon={<ReloadOutlined />} onClick={refreshList} title="刷新损耗记录">
                  刷新
                </Button>
              </Space>
            </div>

            <ProTable
              actionRef={actionRef}
              rowKey="lossId"
              headerTitle="损耗记录列表"
              columns={lossColumns}
              search={false}
              toolBarRender={false}
              request={lossRequest}
              pagination={{ pageSize: 10, showSizeChanger: true }}
              tableLayout="fixed"
              scroll={{ x: 'max-content' }}
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
              }}
              tableAlertRender={({ selectedRowKeys }) => {
                if (selectedRowKeys.length > 0) {
                  return <div style={{ padding: '8px 16px', backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: '4px' }}>
                    {selectedRowKeys.length} 条记录已选择
                  </div>;
                }
                return null;
              }}
            />
          </Tabs.TabPane>

          <Tabs.TabPane tab="补货申请" key="replenish">
            <Form form={searchForm} layout="vertical">
              <Row gutter={16} align="middle">
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="status" label="状态" style={{ marginBottom: 8 }}>
                    <Select allowClear placeholder="请选择状态">
                      <Option value="待处理">待处理</Option>
                      <Option value="已处理">已处理</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="consumableType" label="耗材类型" style={{ marginBottom: 8 }}>
                    <Select allowClear placeholder="请选择耗材类型">
                      <Option value="纸箱">纸箱</Option>
                      <Option value="塑料袋">塑料袋</Option>
                      <Option value="泡沫箱">泡沫箱</Option>
                      <Option value="胶带">胶带</Option>
                      <Option value="标签">标签</Option>
                      <Option value="包装盒">包装盒</Option>
                      <Option value="标签纸">标签纸</Option>
                      <Option value="保鲜膜">保鲜膜</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="applicantId" label="申请人ID" style={{ marginBottom: 8 }}>
                    <Input placeholder="请输入申请人ID" allowClear />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="handlerId" label="处理人ID" style={{ marginBottom: 8 }}>
                    <Input placeholder="请输入处理人ID" allowClear />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16} justify="end">
                <Col>
                  <Space>
                    <Button type="primary" onClick={handleSearch}>搜索</Button>
                    <Button onClick={handleReset}>重置</Button>
                  </Space>
                </Col>
              </Row>
            </Form>

            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic title="申请总数" value={tableStats.replenish.total} />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic title="待处理数" value={tableStats.replenish.pendingCount} />
                </Card>
              </Col>
            </Row>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, gap: 12, flexWrap: 'wrap' }}>
              <Space>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} title="新增补货申请">
                  新增申请
                </Button>
                <Popconfirm
                  title="确定要删除选中的记录吗？"
                  onConfirm={handleBatchDelete}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button type="danger" disabled={selectedRowKeys.length === 0} title="批量删除">
                    批量删除
                  </Button>
                </Popconfirm>
              </Space>
              <Space>
                <Button icon={<DownloadOutlined />} onClick={handleExport} title="导出补货申请">
                  导出
                </Button>
                <Button icon={<ReloadOutlined />} onClick={refreshList} title="刷新补货申请">
                  刷新
                </Button>
              </Space>
            </div>

            <ProTable
              actionRef={actionRef}
              rowKey="applyId"
              headerTitle="补货申请列表"
              columns={replenishColumns}
              search={false}
              toolBarRender={false}
              request={replenishRequest}
              pagination={{ pageSize: 10, showSizeChanger: true }}
              tableLayout="fixed"
              scroll={{ x: 'max-content' }}
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
              }}
              tableAlertRender={({ selectedRowKeys }) => {
                if (selectedRowKeys.length > 0) {
                  return <div style={{ padding: '8px 16px', backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: '4px' }}>
                    {selectedRowKeys.length} 条记录已选择
                  </div>;
                }
                return null;
              }}
            />
          </Tabs.TabPane>

          <Tabs.TabPane tab="耗材使用记录" key="usage">
            <Form form={searchForm} layout="vertical">
              <Row gutter={16} align="middle">
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="taskId" label="关联任务ID" style={{ marginBottom: 8 }}>
                    <Input placeholder="请输入任务ID" allowClear />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="consumableType" label="耗材类型" style={{ marginBottom: 8 }}>
                    <Select allowClear placeholder="请选择耗材类型">
                      <Option value="纸箱">纸箱</Option>
                      <Option value="塑料袋">塑料袋</Option>
                      <Option value="泡沫箱">泡沫箱</Option>
                      <Option value="胶带">胶带</Option>
                      <Option value="标签">标签</Option>
                      <Option value="包装盒">包装盒</Option>
                      <Option value="标签纸">标签纸</Option>
                      <Option value="保鲜膜">保鲜膜</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="uploadUserId" label="操作人ID" style={{ marginBottom: 8 }}>
                    <Input placeholder="请输入操作人ID" allowClear />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16} justify="end">
                <Col>
                  <Space>
                    <Button type="primary" onClick={handleSearch}>搜索</Button>
                    <Button onClick={handleReset}>重置</Button>
                  </Space>
                </Col>
              </Row>
            </Form>

            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic title="记录总数" value={tableStats.usage.total} />
                </Card>
              </Col>
              <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic title="总使用数量" value={tableStats.usage.totalQuantity} />
                </Card>
              </Col>
            </Row>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, gap: 12, flexWrap: 'wrap' }}>
              <Space>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd} title="新增使用记录">
                  新增记录
                </Button>
                <Popconfirm
                  title="确定要删除选中的记录吗？"
                  onConfirm={handleBatchDelete}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button type="danger" disabled={selectedRowKeys.length === 0} title="批量删除">
                    批量删除
                  </Button>
                </Popconfirm>
              </Space>
              <Space>
                <Button icon={<DownloadOutlined />} onClick={handleExport} title="导出使用记录">
                  导出
                </Button>
                <Button icon={<ReloadOutlined />} onClick={refreshList} title="刷新使用记录">
                  刷新
                </Button>
              </Space>
            </div>

            <ProTable
              actionRef={actionRef}
              rowKey="usageId"
              headerTitle="耗材使用记录列表"
              columns={usageColumns}
              search={false}
              toolBarRender={false}
              request={usageRequest}
              pagination={{ pageSize: 10, showSizeChanger: true }}
              tableLayout="fixed"
              scroll={{ x: 'max-content' }}
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
              }}
              tableAlertRender={({ selectedRowKeys }) => {
                if (selectedRowKeys.length > 0) {
                  return <div style={{ padding: '8px 16px', backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: '4px' }}>
                    {selectedRowKeys.length} 条记录已选择
                  </div>;
                }
                return null;
              }}
            />
          </Tabs.TabPane>

          <Tabs.TabPane tab="成品库存" key="finished">
            <Form form={searchForm} layout="vertical">
              <Row gutter={16} align="middle">
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="fruitType" label="水果类型" style={{ marginBottom: 8 }}>
                    <Select allowClear placeholder="请选择水果类型">
                      <Option value="苹果">苹果</Option>
                      <Option value="梨">梨</Option>
                      <Option value="桃子">桃子</Option>
                      <Option value="葡萄">葡萄</Option>
                      <Option value="柑橘">柑橘</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="grade" label="品质等级" style={{ marginBottom: 8 }}>
                    <Select allowClear placeholder="请选择等级">
                      <Option value="特级">特级</Option>
                      <Option value="一级">一级</Option>
                      <Option value="二级">二级</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={4}>
                  <Form.Item name="batchNo" label="批次号" style={{ marginBottom: 8 }}>
                    <Input placeholder="请输入批次号" allowClear />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8} lg={4}>
                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <Button type="primary" onClick={handleSearch}>搜索</Button>
                    <Button onClick={handleReset}>重置</Button>
                  </div>
                </Col>
              </Row>
            </Form>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, gap: 12, flexWrap: 'wrap' }}>
              <Space>
                <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                  新增库存
                </Button>
                <Popconfirm
                  title="确定要删除选中的记录吗？"
                  onConfirm={handleBatchDelete}
                  okText="确定"
                  cancelText="取消"
                >
                  <Button danger disabled={selectedRowKeys.length === 0}>
                    批量删除 {selectedRowKeys.length > 0 && `(${selectedRowKeys.length})`}
                  </Button>
                </Popconfirm>
              </Space>
              <Space>
                <Button icon={<ReloadOutlined />} onClick={refreshList}>刷新</Button>
                <Button icon={<DownloadOutlined />} onClick={handleExport}>导出</Button>
              </Space>
            </div>

            <ProTable
              actionRef={actionRef}
              rowKey="id"
              headerTitle="成品库存列表"
              columns={finishedColumns}
              search={false}
              toolBarRender={false}
              request={finishedRequest}
              pagination={{ pageSize: 10, showSizeChanger: true }}
              tableLayout="fixed"
              scroll={{ x: 'max-content' }}
              rowSelection={{
                selectedRowKeys,
                onChange: setSelectedRowKeys,
              }}
              tableAlertRender={({ selectedRowKeys }) => {
                if (selectedRowKeys.length > 0) {
                  return <div style={{ padding: '8px 16px', backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: '4px' }}>
                    {selectedRowKeys.length} 条记录已选择
                  </div>;
                }
                return null;
              }}
            />
          </Tabs.TabPane>
        </Tabs>
      </Card>

      {/* 查看模态框 */}
      <Modal
        title={`查看${activeTabKey === 'fruit' ? '果品库存' : activeTabKey === 'loss' ? '损耗记录' : activeTabKey === 'replenish' ? '补货申请' : activeTabKey === 'finished' ? '成品库存' : '耗材使用记录'}`}
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setViewModalVisible(false)}>
            关闭
          </Button>,
        ]}
      >
        <div style={{ maxHeight: 400, overflowY: 'auto' }}>
          {currentRecord && (
            <div>
              {activeTabKey === 'fruit' && (
                <div>
                  <p><strong>库存ID:</strong> {currentRecord.inventoryId}</p>
                  <p><strong>果品等级:</strong> {currentRecord.fruitGrade || '-'}</p>
                  <p><strong>库存数量:</strong> {currentRecord.fruitQuantity || 0}</p>
                  <p><strong>存储位置:</strong> {currentRecord.storageLocation || '-'}</p>
                  <p><strong>更新时间:</strong> {currentRecord.updateTime || '-'}</p>
                </div>
              )}
              {activeTabKey === 'loss' && (
                <div>
                  <p><strong>损耗记录ID:</strong> {currentRecord.lossId}</p>
                  <p><strong>关联任务ID:</strong> {currentRecord.taskId || '-'}</p>
                  <p><strong>损耗类型:</strong> {currentRecord.lossType || '-'}</p>
                  <p><strong>损耗数量:</strong> {currentRecord.lossQuantity || 0}</p>
                  <p><strong>损耗原因:</strong> {currentRecord.lossReason || '-'}</p>
                  <p><strong>记录人ID:</strong> {currentRecord.recordUserId || '-'}</p>
                  <p><strong>记录时间:</strong> {currentRecord.recordTime || '-'}</p>
                  <hr style={{ margin: '12px 0', borderColor: '#f0f0f0' }} />
                  <p><strong>审核状态:</strong> <Tag color={currentRecord.auditStatus === '1' ? 'green' : currentRecord.auditStatus === '2' ? 'red' : 'orange'}>
                    {currentRecord.auditStatus === '1' ? '已通过' : currentRecord.auditStatus === '2' ? '已拒绝' : '待审核'}
                  </Tag></p>
                  <p><strong>审核人:</strong> {currentRecord.auditUserName || '-'}</p>
                  <p><strong>审核时间:</strong> {currentRecord.auditTime || '-'}</p>
                  <p><strong>审核理由:</strong> {currentRecord.auditReason || '-'}</p>
                </div>
              )}
              {activeTabKey === 'replenish' && (
                <div>
                  <p><strong>申请ID:</strong> {currentRecord.applyId}</p>
                  <p><strong>申请人ID:</strong> {currentRecord.applicantId || '-'}</p>
                  <p><strong>耗材类型:</strong> {currentRecord.consumableType || '-'}</p>
                  <p><strong>申请数量:</strong> {currentRecord.applyQuantity || 0}</p>
                  <p><strong>补货原因:</strong> {currentRecord.applyReason || '-'}</p>
                  <p><strong>申请时间:</strong> {currentRecord.applyTime || '-'}</p>
                  <p><strong>状态:</strong> {currentRecord.status || '-'}</p>
                  <p><strong>处理人ID:</strong> {currentRecord.handlerId || '-'}</p>
                  <p><strong>处理时间:</strong> {currentRecord.handleTime || '-'}</p>
                </div>
              )}
              {activeTabKey === 'usage' && (
                <div>
                  <p><strong>使用记录ID:</strong> {currentRecord.usageId}</p>
                  <p><strong>关联任务ID:</strong> {currentRecord.taskId || '-'}</p>
                  <p><strong>耗材类型:</strong> {currentRecord.consumableType || '-'}</p>
                  <p><strong>请求使用数量:</strong> {currentRecord.requestQuantity || 0}</p>
                  <p><strong>实际扣减数量:</strong> {currentRecord.consumableQuantity || 0}</p>
                  <p><strong>缺口数量:</strong> {currentRecord.shortageQuantity || 0}</p>
                  <p><strong>操作人ID:</strong> {currentRecord.uploadUserId || '-'}</p>
                  <p><strong>操作时间:</strong> {currentRecord.uploadTime || '-'}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>

      {/* 新增模态框 */}
      <Modal
        title={`新增${activeTabKey === 'fruit' ? '果品库存' : activeTabKey === 'loss' ? '损耗记录' : activeTabKey === 'replenish' ? '补货申请' : activeTabKey === 'finished' ? '成品库存' : '耗材使用记录'}`}
        open={addModalVisible}
        onCancel={() => setAddModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setAddModalVisible(false)}>
            取消
          </Button>,
          <Button key="save" type="primary" onClick={handleAddSave}>
            保存
          </Button>,
        ]}
      >
        <Form form={addForm} layout="vertical">
          {activeTabKey === 'fruit' && (
            <>
              <Form.Item name="fruitGrade" label="果品等级" rules={[{ required: true, message: '请选择果品等级' }]}>
                <Select placeholder="请选择果品等级">
                  <Option value="GRADE001">GRADE001</Option>
                  <Option value="GRADE002">GRADE002</Option>
                  <Option value="GRADE003">GRADE003</Option>
                </Select>
              </Form.Item>
              <Form.Item name="fruitQuantity" label="库存数量" rules={[{ required: true, message: '请输入库存数量' }]}>
                <Input type="number" placeholder="请输入库存数量" />
              </Form.Item>
              <Form.Item name="storageLocation" label="存储位置" rules={[{ required: true, message: '请选择存储位置' }]}>
                <Select placeholder="请选择存储位置">
                  <Option value="冷库A-01">冷库A-01</Option>
                  <Option value="冷库A-02">冷库A-02</Option>
                  <Option value="冷库B-01">冷库B-01</Option>
                  <Option value="冷库C-01">冷库C-01</Option>
                  <Option value="冷库C-02">冷库C-02</Option>
                </Select>
              </Form.Item>
            </>
          )}
          {activeTabKey === 'loss' && (
            <>
              <Form.Item name="taskId" label="关联任务ID" rules={[{ required: true, message: '请输入关联任务ID' }]}>
                <Input placeholder="请输入关联任务ID" />
              </Form.Item>
              <Form.Item name="lossType" label="损耗类型" rules={[{ required: true, message: '请选择损耗类型' }]}>
                <Select placeholder="请选择损耗类型">
                  <Option value="采摘损耗">采摘损耗</Option>
                  <Option value="分拣损耗">分拣损耗</Option>
                  <Option value="运输损耗">运输损耗</Option>
                </Select>
              </Form.Item>
              <Form.Item name="lossQuantity" label="损耗数量" rules={[{ required: true, message: '请输入损耗数量' }]}>
                <Input type="number" placeholder="请输入损耗数量" step="0.01" />
              </Form.Item>
              <Form.Item name="lossReason" label="损耗原因">
                <Input.TextArea placeholder="请输入损耗原因" rows={3} />
              </Form.Item>
              <Form.Item name="recordUserId" label="记录人ID" rules={[{ required: true, message: '请输入记录人ID' }]}>
                <Input placeholder="请输入记录人ID" />
              </Form.Item>
            </>
          )}
          {activeTabKey === 'replenish' && (
            <>
              <Form.Item name="applicantId" label="申请人ID" rules={[{ required: true, message: '请输入申请人ID' }]}>
                <Input placeholder="请输入申请人ID" />
              </Form.Item>
              <Form.Item name="consumableType" label="耗材类型" rules={[{ required: true, message: '请选择耗材类型' }]}>
                <Select placeholder="请选择耗材类型">
                  <Option value="纸箱">纸箱</Option>
                  <Option value="塑料袋">塑料袋</Option>
                  <Option value="泡沫箱">泡沫箱</Option>
                  <Option value="胶带">胶带</Option>
                  <Option value="标签">标签</Option>
                  <Option value="包装盒">包装盒</Option>
                  <Option value="标签纸">标签纸</Option>
                  <Option value="保鲜膜">保鲜膜</Option>
                </Select>
              </Form.Item>
              <Form.Item name="applyQuantity" label="申请数量" rules={[{ required: true, message: '请输入申请数量' }]}>
                <Input type="number" placeholder="请输入申请数量" />
              </Form.Item>
              <Form.Item name="applyReason" label="补货原因" rules={[{ required: true, message: '请输入补货原因' }]}>
                <Input.TextArea placeholder="请输入补货原因" rows={3} />
              </Form.Item>
              <Form.Item name="status" label="状态" rules={[{ required: true, message: '请选择状态' }]}>
                <Select placeholder="请选择状态">
                  <Option value="待处理">待处理</Option>
                  <Option value="已处理">已处理</Option>
                </Select>
              </Form.Item>
              <Form.Item name="handlerId" label="处理人ID">
                <Input placeholder="请输入处理人ID" />
              </Form.Item>
            </>
          )}
          {activeTabKey === 'usage' && (
            <>
              <Form.Item name="taskId" label="关联任务ID" rules={[{ required: true, message: '请输入关联任务ID' }]}>
                <Input placeholder="请输入关联任务ID" />
              </Form.Item>
              <Form.Item name="consumableType" label="耗材类型" rules={[{ required: true, message: '请选择耗材类型' }]}>
                <Select placeholder="请选择耗材类型">
                  <Option value="纸箱">纸箱</Option>
                  <Option value="塑料袋">塑料袋</Option>
                  <Option value="泡沫箱">泡沫箱</Option>
                  <Option value="胶带">胶带</Option>
                  <Option value="标签">标签</Option>
                  <Option value="包装盒">包装盒</Option>
                  <Option value="标签纸">标签纸</Option>
                  <Option value="保鲜膜">保鲜膜</Option>
                </Select>
              </Form.Item>
              <Form.Item name="requestQuantity" label="请求使用数量">
                <Input type="number" placeholder="请输入请求使用数量" />
              </Form.Item>
              <Form.Item name="consumableQuantity" label="实际扣减数量" rules={[{ required: true, message: '请输入实际扣减数量' }]}>
                <Input type="number" placeholder="请输入实际扣减数量" />
              </Form.Item>
              <Form.Item name="shortageQuantity" label="缺口数量">
                <Input type="number" placeholder="请输入缺口数量" />
              </Form.Item>
              <Form.Item name="uploadUserId" label="操作人ID" rules={[{ required: true, message: '请输入操作人ID' }]}>
                <Input placeholder="请输入操作人ID" />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>

      {/* 处理补货申请模态框 */}
      <Modal
        title="处理补货申请"
        open={processModalVisible}
        onCancel={() => setProcessModalVisible(false)}
        footer={null}
        width={800}
      >
        {currentRecord && (
          <div>
            {/* 申请详情展示区 */}
            <div style={{ marginBottom: 20, padding: 16, backgroundColor: '#f5f5f5', borderRadius: 8 }}>
              <h3 style={{ marginBottom: 16 }}>申请详情</h3>
              <Row gutter={16}>
                <Col span={12}>
                  <p><strong>申请ID:</strong> {currentRecord.applyId}</p>
                  <p><strong>申请人ID:</strong> {currentRecord.applicantId || '-'}</p>
                  <p><strong>耗材类型:</strong> {currentRecord.consumableType || '-'}</p>
                  <p><strong>申请数量:</strong> {currentRecord.applyQuantity || 0}</p>
                  <p><strong>补货原因:</strong> {currentRecord.applyReason || '-'}</p>
                </Col>
                <Col span={12}>
                  <p><strong>申请时间:</strong> {currentRecord.applyTime || '-'}</p>
                  <p><strong>当前状态:</strong> <Tag color="orange">{currentRecord.status || '-'}</Tag></p>
                  <p><strong>处理人ID:</strong> {currentRecord.handlerId || '-'}</p>
                  <p><strong>处理时间:</strong> {currentRecord.handleTime || '-'}</p>
                </Col>
              </Row>
            </div>

            {/* 相关商品库存信息展示区 */}
            <div style={{ marginBottom: 20, padding: 16, backgroundColor: '#f0f9ff', borderRadius: 8 }}>
              <h3 style={{ marginBottom: 16 }}>相关商品库存信息</h3>
              <p>当前库存状态：<Tag color="green">充足</Tag></p>
              <p>建议处理方式：批准</p>
            </div>

            {/* 处理意见输入区 */}
            <Form form={processForm} layout="vertical">
              <Form.Item
                name="handleOpinion"
                label="处理意见"
                rules={[{ required: true, message: '请输入处理意见' }]}
              >
                <Input.TextArea placeholder="请输入处理意见" rows={4} />
              </Form.Item>
            </Form>

            {/* 处理操作区 */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 20 }}>
              <Button onClick={() => setProcessModalVisible(false)}>取消</Button>
              <Button type="default" onClick={() => handleProcessSubmit('return')} loading={processing}>
                退回修改
              </Button>
              <Button type="default" danger onClick={() => handleProcessSubmit('reject')} loading={processing}>
                驳回
              </Button>
              <Button type="primary" onClick={() => handleProcessSubmit('approve')} loading={processing}>
                批准
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* 编辑模态框 */}
      <Modal
        title={`编辑${activeTabKey === 'fruit' ? '果品库存' : activeTabKey === 'loss' ? '损耗记录' : activeTabKey === 'replenish' ? '补货申请' : activeTabKey === 'finished' ? '成品库存' : '耗材使用记录'}`}
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setEditModalVisible(false)}>
            取消
          </Button>,
          <Button key="save" type="primary" onClick={handleEditSave}>
            保存
          </Button>,
        ]}
      >
        <Form form={editForm} layout="vertical">
          {activeTabKey === 'fruit' && (
            <>
              <Form.Item name="inventoryId" label="库存ID" hidden />
              <Form.Item name="fruitGrade" label="果品等级" rules={[{ required: true, message: '请选择果品等级' }]}>
                <Select placeholder="请选择果品等级">
                  <Option value="GRADE001">GRADE001</Option>
                  <Option value="GRADE002">GRADE002</Option>
                  <Option value="GRADE003">GRADE003</Option>
                </Select>
              </Form.Item>
              <Form.Item name="fruitQuantity" label="库存数量" rules={[{ required: true, message: '请输入库存数量' }]}>
                <Input type="number" placeholder="请输入库存数量" />
              </Form.Item>
              <Form.Item name="storageLocation" label="存储位置" rules={[{ required: true, message: '请选择存储位置' }]}>
                <Select placeholder="请选择存储位置">
                  <Option value="冷库A-01">冷库A-01</Option>
                  <Option value="冷库A-02">冷库A-02</Option>
                  <Option value="冷库B-01">冷库B-01</Option>
                  <Option value="冷库C-01">冷库C-01</Option>
                  <Option value="冷库C-02">冷库C-02</Option>
                </Select>
              </Form.Item>
            </>
          )}
          {activeTabKey === 'loss' && (
            <>
              <Form.Item name="lossId" label="损耗记录ID" hidden />
              <Form.Item name="taskId" label="关联任务ID" rules={[{ required: true, message: '请输入关联任务ID' }]}>
                <Input placeholder="请输入关联任务ID" />
              </Form.Item>
              <Form.Item name="lossType" label="损耗类型" rules={[{ required: true, message: '请选择损耗类型' }]}>
                <Select placeholder="请选择损耗类型">
                  <Option value="采摘损耗">采摘损耗</Option>
                  <Option value="分拣损耗">分拣损耗</Option>
                  <Option value="运输损耗">运输损耗</Option>
                </Select>
              </Form.Item>
              <Form.Item name="lossQuantity" label="损耗数量" rules={[{ required: true, message: '请输入损耗数量' }]}>
                <Input type="number" placeholder="请输入损耗数量" step="0.01" />
              </Form.Item>
              <Form.Item name="lossReason" label="损耗原因">
                <Input.TextArea placeholder="请输入损耗原因" rows={3} />
              </Form.Item>
              <Form.Item name="recordUserId" label="记录人ID" rules={[{ required: true, message: '请输入记录人ID' }]}>
                <Input placeholder="请输入记录人ID" />
              </Form.Item>
            </>
          )}
          {activeTabKey === 'replenish' && (
            <>
              <Form.Item name="applyId" label="申请ID" hidden />
              <Form.Item name="applicantId" label="申请人ID" rules={[{ required: true, message: '请输入申请人ID' }]}>
                <Input placeholder="请输入申请人ID" />
              </Form.Item>
              <Form.Item name="consumableType" label="耗材类型" rules={[{ required: true, message: '请选择耗材类型' }]}>
                <Select placeholder="请选择耗材类型">
                  <Option value="纸箱">纸箱</Option>
                  <Option value="塑料袋">塑料袋</Option>
                  <Option value="泡沫箱">泡沫箱</Option>
                  <Option value="胶带">胶带</Option>
                  <Option value="标签">标签</Option>
                  <Option value="包装盒">包装盒</Option>
                  <Option value="标签纸">标签纸</Option>
                  <Option value="保鲜膜">保鲜膜</Option>
                </Select>
              </Form.Item>
              <Form.Item name="applyQuantity" label="申请数量" rules={[{ required: true, message: '请输入申请数量' }]}>
                <Input type="number" placeholder="请输入申请数量" />
              </Form.Item>
              <Form.Item name="applyReason" label="补货原因" rules={[{ required: true, message: '请输入补货原因' }]}>
                <Input.TextArea placeholder="请输入补货原因" rows={3} />
              </Form.Item>
              <Form.Item name="status" label="状态" rules={[{ required: true, message: '请选择状态' }]}>
                <Select placeholder="请选择状态">
                  <Option value="待处理">待处理</Option>
                  <Option value="已处理">已处理</Option>
                </Select>
              </Form.Item>
              <Form.Item name="handlerId" label="处理人ID">
                <Input placeholder="请输入处理人ID" />
              </Form.Item>
            </>
          )}
          {activeTabKey === 'usage' && (
            <>
              <Form.Item name="usageId" label="使用记录ID" hidden />
              <Form.Item name="taskId" label="关联任务ID" rules={[{ required: true, message: '请输入关联任务ID' }]}>
                <Input placeholder="请输入关联任务ID" />
              </Form.Item>
              <Form.Item name="consumableType" label="耗材类型" rules={[{ required: true, message: '请选择耗材类型' }]}>
                <Select placeholder="请选择耗材类型">
                  <Option value="纸箱">纸箱</Option>
                  <Option value="塑料袋">塑料袋</Option>
                  <Option value="泡沫箱">泡沫箱</Option>
                  <Option value="胶带">胶带</Option>
                  <Option value="标签">标签</Option>
                  <Option value="包装盒">包装盒</Option>
                  <Option value="标签纸">标签纸</Option>
                  <Option value="保鲜膜">保鲜膜</Option>
                </Select>
              </Form.Item>
              <Form.Item name="requestQuantity" label="请求使用数量">
                <Input type="number" placeholder="请输入请求使用数量" />
              </Form.Item>
              <Form.Item name="consumableQuantity" label="实际扣减数量" rules={[{ required: true, message: '请输入实际扣减数量' }]}>
                <Input type="number" placeholder="请输入实际扣减数量" />
              </Form.Item>
              <Form.Item name="shortageQuantity" label="缺口数量">
                <Input type="number" placeholder="请输入缺口数量" />
              </Form.Item>
              <Form.Item name="uploadUserId" label="操作人ID" rules={[{ required: true, message: '请输入操作人ID' }]}>
                <Input placeholder="请输入操作人ID" />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>

      {/* 损耗审核模态框 */}
      <Modal
        title="损耗记录审核"
        open={auditModalVisible}
        onCancel={() => setAuditModalVisible(false)}
        footer={null}
        width={600}
      >
        {currentRecord && (
          <div>
            {/* 损耗详情展示区 */}
            <div style={{ marginBottom: 20, padding: 16, backgroundColor: '#f5f5f5', borderRadius: 8 }}>
              <h3 style={{ marginBottom: 16 }}>损耗详情</h3>
              <Row gutter={16}>
                <Col span={12}>
                  <p><strong>损耗记录ID:</strong> {currentRecord.lossId}</p>
                  <p><strong>关联任务ID:</strong> {currentRecord.taskId || '-'}</p>
                  <p><strong>损耗类型:</strong> {currentRecord.lossType || '-'}</p>
                  <p><strong>损耗数量:</strong> {currentRecord.lossQuantity || 0}</p>
                </Col>
                <Col span={12}>
                  <p><strong>损耗原因:</strong> {currentRecord.lossReason || '-'}</p>
                  <p><strong>记录人:</strong> {currentRecord.recordUserId || '-'}</p>
                  <p><strong>记录时间:</strong> {currentRecord.recordTime || '-'}</p>
                </Col>
              </Row>
            </div>

            {/* 审核表单 */}
            <Form form={auditForm} layout="vertical">
              <Form.Item
                name="auditStatus"
                label="审核结果"
                rules={[{ required: true, message: '请选择审核结果' }]}
              >
                <Select placeholder="请选择审核结果">
                  <Option value="1">通过</Option>
                  <Option value="2">拒绝</Option>
                </Select>
              </Form.Item>
              <Form.Item
                name="auditReason"
                label="审核理由"
                rules={[{ required: true, message: '请输入审核理由' }]}
              >
                <Input.TextArea placeholder="请输入审核理由" rows={4} />
              </Form.Item>
            </Form>

            {/* 操作按钮 */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 20 }}>
              <Button onClick={() => setAuditModalVisible(false)}>取消</Button>
              <Button type="primary" onClick={handleAuditSubmit} loading={auditing}>
                提交审核
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default InventoryManagement;