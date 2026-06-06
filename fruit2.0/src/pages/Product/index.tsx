import React, { useRef, useState } from 'react';
import ProTable, { ActionType, ProColumns } from '@ant-design/pro-table';
import {
  Button,
  Space,
  Tag,
  Modal,
  message,
  Popconfirm,
  Select,
  InputNumber,
  Form,
  Image,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CloudUploadOutlined,
  CloudDownloadOutlined,
  DollarOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import GlobalHeader from '@/components/GlobalHeader';
import {
  getProductList,
  deleteProduct,
  batchOnShelf,
  batchOffShelf,
  batchAdjustPrice,
  exportProduct,
  Product,
} from '@/services/product';

const ProductList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const navigate = useNavigate();
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [priceModalVisible, setPriceModalVisible] = useState(false);
  const [form] = Form.useForm();

  // 状态标签渲染
  const statusTag = (status: number) => {
    const statusMap: any = {
      0: { color: 'default', text: '草稿' },
      1: { color: 'success', text: '上架' },
      2: { color: 'error', text: '下架' },
    };
    const config = statusMap[status] || { color: 'default', text: '未知' };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  // 等级标签渲染
  const gradeTag = (grade: string) => {
    const gradeMap: any = {
      特级: 'gold',
      一级: 'blue',
      二级: 'green',
    };
    return <Tag color={gradeMap[grade] || 'default'}>{grade}</Tag>;
  };

  // 表格列定义
  const columns: ProColumns<Product>[] = [
    {
      title: '商品编码',
      dataIndex: 'productCode',
      width: 150,
      fixed: 'left',
      copyable: true,
    },
    {
      title: '商品名称',
      dataIndex: 'name',
      width: 200,
      fixed: 'left',
      ellipsis: true,
    },
    {
      title: '主图',
      dataIndex: 'mainImage',
      width: 80,
      search: false,
      render: (_, record) =>
        record.mainImage ? (
          <Image
            src={record.mainImage}
            alt="商品主图"
            width={50}
            height={50}
            style={{ objectFit: 'cover' }}
          />
        ) : (
          <span style={{ color: '#ccc' }}>无图片</span>
        ),
    },
    {
      title: '成品等级',
      dataIndex: 'grade',
      width: 100,
      valueType: 'select',
      valueEnum: {
        特级: { text: '特级' },
        一级: { text: '一级' },
        二级: { text: '二级' },
      },
      render: (_, record) => gradeTag(record.grade || ''),
    },
    {
      title: '水果类型',
      dataIndex: 'fruitType',
      width: 100,
      hideInTable: true,
    },
    {
      title: '规格',
      dataIndex: 'packWeight',
      width: 100,
      search: false,
      render: (_, record) => `${record.packWeight || 0}kg/${record.unit || '箱'}`,
    },
    {
      title: '包装类型',
      dataIndex: 'packType',
      width: 100,
      search: false,
    },
    {
      title: '零售价',
      dataIndex: 'retailPrice',
      width: 100,
      search: false,
      render: (_, record) => `¥${record.retailPrice?.toFixed(2) || '0.00'}`,
    },
    {
      title: '批发价',
      dataIndex: 'wholesalePrice',
      width: 100,
      search: false,
      render: (_, record) =>
        record.wholesalePrice ? `¥${record.wholesalePrice.toFixed(2)}` : '-',
    },
    {
      title: '可用库存',
      dataIndex: 'availableStock',
      width: 120,
      search: false,
      render: (_, record) => {
        const stock = record.availableStock || 0;
        const color = stock > 100 ? '#52c41a' : stock > 0 ? '#faad14' : '#ff4d4f';
        return <span style={{ color, fontWeight: 'bold' }}>{stock.toFixed(2)} kg</span>;
      },
    },
    {
      title: '销量',
      dataIndex: 'salesCount',
      width: 80,
      search: false,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      valueType: 'select',
      valueEnum: {
        0: { text: '草稿', status: 'Default' },
        1: { text: '上架', status: 'Success' },
        2: { text: '下架', status: 'Error' },
      },
      render: (_, record) => statusTag(record.status || 0),
    },
    {
      title: '销售渠道',
      dataIndex: 'channels',
      width: 150,
      search: false,
      ellipsis: true,
      render: (_, record) => {
        if (!record.channels) return '-';
        const channelList = record.channels.split(',');
        return (
          <Space size={[0, 4]} wrap>
            {channelList.map((ch: string) => (
              <Tag key={ch}>{ch}</Tag>
            ))}
          </Space>
        );
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 160,
      valueType: 'dateTime',
      search: false,
    },
    {
      title: '操作',
      width: 180,
      fixed: 'right',
      valueType: 'option',
      render: (_, record) => [
        <Button
          key="edit"
          type="link"
          size="small"
          icon={<EditOutlined />}
          onClick={() => navigate(`/product/form/${record.id}`)}
        >
          编辑
        </Button>,
        record.status === 1 ? (
          <Popconfirm
            key="offShelf"
            title="确定要下架此商品吗？"
            onConfirm={() => handleOffShelf([record.id!])}
          >
            <Button type="link" size="small" danger>
              下架
            </Button>
          </Popconfirm>
        ) : (
          <Popconfirm
            key="onShelf"
            title="确定要上架此商品吗？"
            onConfirm={() => handleOnShelf([record.id!])}
          >
            <Button type="link" size="small">
              上架
            </Button>
          </Popconfirm>
        ),
        <Popconfirm
          key="delete"
          title="确定要删除此商品吗？"
          onConfirm={() => handleDelete([record.id!])}
          okText="确定"
          cancelText="取消"
        >
          <Button type="link" size="small" danger icon={<DeleteOutlined />}>
            删除
          </Button>
        </Popconfirm>,
      ],
    },
  ];

  // 批量上架
  const handleOnShelf = async (ids: number[]) => {
    try {
      await batchOnShelf(ids);
      message.success('上架成功');
      actionRef.current?.reload();
    } catch (error: any) {
      message.error(error.message || '上架失败');
    }
  };

  // 批量下架
  const handleOffShelf = async (ids: number[]) => {
    try {
      await batchOffShelf(ids);
      message.success('下架成功');
      actionRef.current?.reload();
    } catch (error: any) {
      message.error(error.message || '下架失败');
    }
  };

  // 删除
  const handleDelete = async (ids: number[]) => {
    try {
      await deleteProduct(ids);
      message.success('删除成功');
      actionRef.current?.reload();
      setSelectedRowKeys([]);
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  // 批量调整价格
  const handleBatchAdjustPrice = async () => {
    try {
      const values = await form.validateFields();
      await batchAdjustPrice(selectedRowKeys as number[], values.priceAdjustRate);
      message.success('价格调整成功');
      setPriceModalVisible(false);
      form.resetFields();
      actionRef.current?.reload();
      setSelectedRowKeys([]);
    } catch (error: any) {
      message.error(error.message || '价格调整失败');
    }
  };

  // 导出
  const handleExport = async () => {
    try {
      message.loading('正在导出...', 0);
      await exportProduct({});
      message.destroy();
      message.success('导出成功');
    } catch (error: any) {
      message.destroy();
      message.error(error.message || '导出失败');
    }
  };

  return (
    <>
      <GlobalHeader />
      <div style={{ padding: '24px' }}>
        <ProTable<Product>
          headerTitle="商品管理"
          actionRef={actionRef}
          rowKey="id"
          search={{
            labelWidth: 'auto',
          }}
          scroll={{ x: 1800 }}
          toolBarRender={() => [
            <Button
              key="add"
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate('/product/form')}
            >
              新增商品
            </Button>,
            <Button key="export" icon={<CloudDownloadOutlined />} onClick={handleExport}>
              导出
            </Button>,
          ]}
          request={async (params) => {
            const result = await getProductList({
              ...params,
              pageNum: params.current,
              pageSize: params.pageSize,
            });
            return {
              data: result.rows || [],
              total: result.total || 0,
              success: true,
            };
          }}
          columns={columns}
          rowSelection={{
            selectedRowKeys,
            onChange: setSelectedRowKeys,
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
              <Button
                type="primary"
                size="small"
                icon={<CloudUploadOutlined />}
                onClick={() => handleOnShelf(selectedRowKeys as number[])}
              >
                批量上架
              </Button>
              <Button
                size="small"
                icon={<CloudDownloadOutlined />}
                onClick={() => handleOffShelf(selectedRowKeys as number[])}
              >
                批量下架
              </Button>
              <Button
                size="small"
                icon={<DollarOutlined />}
                onClick={() => setPriceModalVisible(true)}
              >
                批量调价
              </Button>
              <Popconfirm
                title="确定要删除选中的商品吗？"
                onConfirm={() => handleDelete(selectedRowKeys as number[])}
              >
                <Button size="small" danger icon={<DeleteOutlined />}>
                  批量删除
                </Button>
              </Popconfirm>
            </Space>
          )}
        />

        {/* 批量调价弹窗 */}
        <Modal
          title="批量调整价格"
          open={priceModalVisible}
          onOk={handleBatchAdjustPrice}
          onCancel={() => {
            setPriceModalVisible(false);
            form.resetFields();
          }}
        >
          <Form form={form} layout="vertical">
            <Form.Item
              label="价格调整比例"
              name="priceAdjustRate"
              rules={[
                { required: true, message: '请输入价格调整比例' },
                { type: 'number', min: 0.1, message: '比例必须大于0' },
              ]}
              extra="例如：输入1.1表示上涨10%，输入0.9表示下降10%"
            >
              <InputNumber
                style={{ width: '100%' }}
                placeholder="请输入价格调整比例"
                step={0.1}
                precision={2}
              />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </>
  );
};

export default ProductList;
