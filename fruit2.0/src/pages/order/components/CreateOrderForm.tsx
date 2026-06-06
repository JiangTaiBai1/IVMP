import React, { useMemo, useState } from 'react';
import {
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Select,
  Table,
  message,
} from 'antd';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

interface CreateOrderFormProps {
  visible: boolean;
  onCancel: () => void;
  onSubmit: (values: any) => Promise<boolean>;
}

const platformOptions = ['抖音', '淘宝', '京东', '拼多多', '线下'];
const orderStatusOptions = ['未支付', '备货中', '运输中', '已完成', '已取消', '已退款'];
const payStatusOptions = ['未支付', '已支付', '已退款'];
const payMethodOptions = ['微信支付', '支付宝', '银行卡', '现金'];

// 自定义验证规则
const validateRules = {
  // 验证订单ID
  orderId: [
    {
      pattern: /^[a-zA-Z0-9_-]+$/,
      message: '订单ID只能包含字母、数字、下划线和连字符',
    },
    {
      min: 8,
      max: 32,
      message: '订单ID长度应在8-32个字符之间',
    },
  ],
  
  // 验证手机号码
  phone: [
    {
      pattern: /^1[3-9]\d{9}$/,
      message: '请输入正确的手机号码',
    },
  ],
  
  // 验证地址
  address: [
    {
      min: 5,
      max: 200,
      message: '地址长度应在5-200个字符之间',
    },
  ],
  
  // 验证金额
  amount: [
    {
      validator: (_, value) => {
        const numValue = Number(value);
        if (isNaN(numValue) || numValue < 0.01) {
          return Promise.reject(new Error('金额不能小于0.01'));
        }
        if (numValue > 99999999.99) {
          return Promise.reject(new Error('金额不能超过99,999,999.99'));
        }
        return Promise.resolve();
      },
    },
  ],
  
  // 验证数量
  quantity: [
    {
      validator: (_, value) => {
        const numValue = Number(value);
        if (isNaN(numValue) || numValue < 1) {
          return Promise.reject(new Error('数量不能小于1'));
        }
        if (numValue > 9999) {
          return Promise.reject(new Error('数量不能超过9999'));
        }
        return Promise.resolve();
      },
    },
  ],
  
  // 验证物流单号
  logisticsId: [
    {
      min: 6,
      max: 32,
      message: '物流单号长度应在6-32个字符之间',
    },
  ],
};

const buildItemColumns = (form: any) => [
  {
    title: '水果等级',
    dataIndex: 'fruitGrade',
    width: 180,
    render: (_: any, record: any) => {
      const namePath = Array.isArray(record.name) ? record.name : [record.name];
      return (
        <Form.Item
          name={[...namePath, 'fruitGrade']}
          rules={[{ required: true, message: '请输入水果等级' }]}
          style={{ margin: 0 }}
        >
          <Input placeholder="如 A级 / 精品果" />
        </Form.Item>
      );
    },
  },
  {
    title: '购买数量',
    dataIndex: 'fruitQuantity',
    width: 130,
    render: (_: any, record: any) => {
      const namePath = Array.isArray(record.name) ? record.name : [record.name];
      return (
        <Form.Item
          name={[...namePath, 'fruitQuantity']}
          rules={[{ required: true, message: '请输入购买数量' }, ...validateRules.quantity]}
          style={{ margin: 0 }}
        >
          <InputNumber min={1} max={9999} style={{ width: '100%' }} />
        </Form.Item>
      );
    },
  },
  {
    title: '单价',
    dataIndex: 'unitPrice',
    width: 140,
    render: (_: any, record: any) => {
      const namePath = Array.isArray(record.name) ? record.name : [record.name];
      return (
        <Form.Item
          name={[...namePath, 'unitPrice']}
          rules={[{ required: true, message: '请输入单价' }, ...validateRules.amount]}
          style={{ margin: 0 }}
        >
          <InputNumber min={0.01} precision={2} style={{ width: '100%' }} />
        </Form.Item>
      );
    },
  },
  { 
    title: '明细金额',
    dataIndex: 'itemAmount',
    width: 140,
    render: (_: any, record: any) => {
      const items = form.getFieldValue('items') || [];
      const index = Array.isArray(record.name) ? record.name[1] : 0;
      const quantity = Number(Array.isArray(items) ? items[index]?.fruitQuantity || 0 : 0);
      const price = Number(Array.isArray(items) ? items[index]?.unitPrice || 0 : 0);
      return <span>{`${(quantity * price).toFixed(2)}`}</span>;
    },
  },
  { 
    title: '操作',
    width: 90,
    render: (_: any, record: any) => {
      return (
        <Button
          type="link"
          danger
          icon={<MinusCircleOutlined />}
          onClick={() => {
            const items = form.getFieldValue('items') || [];
            const index = Array.isArray(record.name) ? record.name[1] : 0;
            form.setFieldsValue({ 
              items: Array.isArray(items) ? items.filter((_: any, i: number) => i !== index) : [] 
            });
          }}
        >
          删除
        </Button>
      );
    },
  },
];

const CreateOrderForm: React.FC<CreateOrderFormProps> = ({ visible, onCancel, onSubmit }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const items = Form.useWatch('items', form) || [];
  const calculatedTotal = useMemo(
    () => (Array.isArray(items) ? items.reduce((sum: number, item: any) => sum + Number(item.fruitQuantity || 0) * Number(item.unitPrice || 0), 0) : 0),
    [items],
  );
  const itemColumns = useMemo(() => buildItemColumns(form), [form]);

  const handleSubmit = async () => {
    try {
      // 验证表单
      const values = await form.validateFields();
      
      // 验证总金额
      if (calculatedTotal <= 0) {
        message.error('订单总金额必须大于0');
        return;
      }
      
      // 验证商品明细
      if (!values.items || values.items.length === 0) {
        message.error('至少需要添加一个商品明细');
        return;
      }
      
      const normalized = {
        ...values,
        orderTime: values.orderTime ? values.orderTime.format('YYYY-MM-DD HH:mm:ss') : undefined,
        totalAmount: calculatedTotal,
      };
      
      setLoading(true);
      const hide = message.loading('正在提交订单...', 0);
      
      const success = await onSubmit(normalized);
      
      hide(); // 关闭加载消息
      
      if (success) {
        message.success('订单创建成功！');
        form.resetFields();
      }
      // 如果失败，不做任何处理，错误信息已经在 onSubmit 中显示
    } catch (error) {
      console.error('表单验证失败:', error);
      message.error('表单验证失败，请检查输入信息');
    } finally {
      setLoading(false);
      // 不要在这里调用 message.destroy()，否则会关闭错误消息
    }
  };

  return (
    <Modal 
      title="新增订单" 
      open={visible} 
      onCancel={onCancel} 
      onOk={handleSubmit} 
      confirmLoading={loading} 
      width={1080}
      destroyOnClose={true}
      style={{ maxHeight: '90vh' }}
      bodyStyle={{ overflowY: 'auto' }}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          terrace: '线下',
          orderStatus: '备货中',
          payStatus: '未支付',
          orderTime: dayjs(),
          items: [{ fruitGrade: '', fruitQuantity: 1, unitPrice: 0.01 }],
        }}
      >
        <Card title="订单主表" style={{ marginBottom: 16 }}>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="orderId" label="订单ID" rules={validateRules.orderId}>
                <Input placeholder="留空则自动生成" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="terrace" label="下单平台" rules={[{ required: true, message: '请选择下单平台' }]}>
                <Select options={platformOptions.map((item) => ({ label: item, value: item }))} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="orderTime" label="下单时间" rules={[{ required: true, message: '请选择下单时间' }]}>
                <DatePicker showTime style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="payStatus" label="支付状态" rules={[{ required: true, message: '请选择支付状态' }]}>
                <Select options={payStatusOptions.map((item) => ({ label: item, value: item }))} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="payMethod" label="支付方式">
                <Select allowClear options={payMethodOptions.map((item) => ({ label: item, value: item }))} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="orderStatus" label="订单状态" rules={[{ required: true, message: '请选择订单状态' }]}>
                <Select options={orderStatusOptions.map((item) => ({ label: item, value: item }))} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="createUserId" label="创建人XM员工ID">
                <Input placeholder="留空则使用当前登录账号映射的员工ID" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item label="订单总金额">
                <InputNumber 
                  value={calculatedTotal} 
                  style={{ width: '100%' }} 
                  precision={2} 
                  disabled 
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="订单明细表" style={{ marginBottom: 16 }}>
          <Form.List name="items">
            {(fields, { add }) => (
              <>
                <Table
                  rowKey="key"
                  pagination={false}
                  size="small"
                  dataSource={fields.map((field) => ({ ...field, key: field.key }))}
                  columns={itemColumns}
                  scroll={{ x: 600 }}
                />
                <Button 
          type="dashed" 
          block 
          icon={<PlusOutlined />} 
          style={{ marginTop: 16 }} 
          onClick={() => add({ fruitGrade: '', fruitQuantity: 1, unitPrice: 0.01 })}
        >
                  添加明细
                </Button>
              </>
            )}
          </Form.List>
        </Card>
      </Form>
    </Modal>
  );
};

export default CreateOrderForm;
