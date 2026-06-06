import React, { useEffect, useMemo, useState } from 'react';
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
} from 'antd';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

interface UpdateOrderFormProps {
  visible: boolean;
  initialValues: any;
  onCancel: () => void;
  onSubmit: (values: any) => Promise<boolean>;
}

const platformOptions = ['抖音', '淘宝', '京东', '拼多多', '线下'];
const orderStatusOptions = ['未支付', '备货中', '运输中', '已完成', '已取消', '已退款'];
const payStatusOptions = ['未支付', '已支付', '已退款'];
const payMethodOptions = ['微信支付', '支付宝', '银行卡', '现金'];

const buildItemColumns = (form: any) => [
  {
    title: '水果等级',
    dataIndex: 'fruitGrade',
    width: 180,
    render: (_: any, _record: any, index: number) => (
      <Form.Item
        name={['items', index, 'fruitGrade']}
        rules={[{ required: true, message: '请输入水果等级' }]}
        style={{ margin: 0 }}
      >
        <Input placeholder="如 A级 / 精品果" />
      </Form.Item>
    ),
  },
  {
    title: '购买数量',
    dataIndex: 'fruitQuantity',
    width: 130,
    render: (_: any, _record: any, index: number) => (
      <Form.Item
        name={['items', index, 'fruitQuantity']}
        rules={[{ required: true, message: '请输入购买数量' }]}
        style={{ margin: 0 }}
      >
        <InputNumber min={1} style={{ width: '100%' }} />
      </Form.Item>
    ),
  },
  {
    title: '单价',
    dataIndex: 'unitPrice',
    width: 140,
    render: (_: any, _record: any, index: number) => (
      <Form.Item
        name={['items', index, 'unitPrice']}
        rules={[{ required: true, message: '请输入单价' }]}
        style={{ margin: 0 }}
      >
        <InputNumber min={0} precision={2} style={{ width: '100%' }} />
      </Form.Item>
    ),
  },
  {
    title: '明细金额',
    dataIndex: 'itemAmount',
    width: 140,
    render: (_: any, _record: any, index: number) => {
      const items = form.getFieldValue('items') || [];
      const quantity = Number(items[index]?.fruitQuantity || 0);
      const price = Number(items[index]?.unitPrice || 0);
      return <span>{`${(quantity * price).toFixed(2)}`}</span>;
    },
  },
  {
    title: '操作',
    width: 90,
    render: (_: any, _record: any, index: number) => (
      <Button
        type="link"
        danger
        icon={<MinusCircleOutlined />}
        onClick={() => {
          const items = form.getFieldValue('items') || [];
          form.setFieldsValue({ items: items.filter((_: any, i: number) => i !== index) });
        }}
      >
        删除
      </Button>
    ),
  },
];

const UpdateOrderForm: React.FC<UpdateOrderFormProps> = ({ visible, initialValues, onCancel, onSubmit }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const items = Form.useWatch('items', form) || [];
  const calculatedTotal = useMemo(
    () => items.reduce((sum: number, item: any) => sum + Number(item.fruitQuantity || 0) * Number(item.unitPrice || 0), 0),
    [items],
  );
  const itemColumns = useMemo(() => buildItemColumns(form), [form]);

  useEffect(() => {
    if (!visible || !initialValues) {
      return;
    }
    form.setFieldsValue({
      ...initialValues,
      orderTime: initialValues.orderTime ? dayjs(initialValues.orderTime) : undefined,
      items: initialValues.items?.length ? initialValues.items : [{ fruitGrade: '', fruitQuantity: 1, unitPrice: 0 }],
    });
  }, [visible, initialValues, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const normalized = {
        ...values,
        orderTime: values.orderTime ? values.orderTime.format('YYYY-MM-DD HH:mm:ss') : undefined,
        totalAmount: calculatedTotal,
      };
      setLoading(true);
      const success = await onSubmit(normalized);
      if (success) {
        form.resetFields();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="编辑订单" open={visible} onCancel={onCancel} onOk={handleSubmit} confirmLoading={loading} width={1080}>
      <Form form={form} layout="vertical">
        <Card title="订单主表" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="orderId" label="订单ID">
                <Input disabled />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="terrace" label="下单平台" rules={[{ required: true, message: '请选择下单平台' }]}>
                <Select options={platformOptions.map((item) => ({ label: item, value: item }))} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="orderTime" label="下单时间" rules={[{ required: true, message: '请选择下单时间' }]}>
                <DatePicker showTime style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="payStatus" label="支付状态" rules={[{ required: true, message: '请选择支付状态' }]}>
                <Select options={payStatusOptions.map((item) => ({ label: item, value: item }))} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="payMethod" label="支付方式">
                <Select allowClear options={payMethodOptions.map((item) => ({ label: item, value: item }))} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="orderStatus" label="订单状态" rules={[{ required: true, message: '请选择订单状态' }]}>
                <Select options={orderStatusOptions.map((item) => ({ label: item, value: item }))} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="createUserId" label="创建人XM员工ID" rules={[{ required: true, message: '请输入创建人XM员工ID' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="订单总金额">
                <InputNumber value={calculatedTotal} style={{ width: '100%' }} precision={2} disabled />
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
                />
                <Button type="dashed" block icon={<PlusOutlined />} style={{ marginTop: 16 }} onClick={() => add()}>
                  添加明细
                </Button>
              </>
            )}
          </Form.List>
        </Card>

        <Card title="订单收货信息表" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="receiveId" label="收货信息ID">
                <Input disabled />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="receiverName" label="收件人姓名" rules={[{ required: true, message: '请输入收件人姓名' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="receiverPhone" label="收件人电话" rules={[{ required: true, message: '请输入收件人电话' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="receiverAddress" label="收件人地址" rules={[{ required: true, message: '请输入收件人地址' }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="senderName" label="寄件人姓名" rules={[{ required: true, message: '请输入寄件人姓名' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="senderPhone" label="寄件人电话" rules={[{ required: true, message: '请输入寄件人电话' }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="senderAddress" label="寄件人地址" rules={[{ required: true, message: '请输入寄件人地址' }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="物流表（可选）">
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="logisticsId" label="物流单号">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="logisticsCompany" label="物流公司">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="logisticsStatus" label="物流状态">
                <Input />
              </Form.Item>
            </Col>
          </Row>
        </Card>
      </Form>
    </Modal>
  );
};

export default UpdateOrderForm;
