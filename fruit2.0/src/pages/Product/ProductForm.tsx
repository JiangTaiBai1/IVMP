import React, { useEffect, useState } from 'react';
import {
  Form,
  Input,
  InputNumber,
  Select,
  Button,
  Card,
  Space,
  message,
  Radio,
  Checkbox,
  Upload,
  Row,
  Col,
  Divider,
  Spin,
} from 'antd';
import {
  ArrowLeftOutlined,
  SaveOutlined,
  PlusOutlined,
  CloudUploadOutlined,
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import GlobalHeader from '@/components/GlobalHeader';
import {
  generateProductCode,
  addProduct,
  updateProduct,
  getProductDetail,
  getAvailableStock,
  Product,
} from '@/services/product';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const { Option } = Select;
const { TextArea } = Input;

const ProductForm: React.FC = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [availableStock, setAvailableStock] = useState<number>(0);

  // 富文本编辑器配置
  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link', 'image'],
      ['clean'],
    ],
  };

  // 销售渠道选项
  const channelOptions = [
    { label: '小程序', value: '小程序' },
    { label: '拼多多', value: '拼多多' },
    { label: '抖音', value: '抖音' },
    { label: '线下', value: '线下' },
  ];

  // 初始化数据
  useEffect(() => {
    if (id) {
      loadProductDetail();
    } else {
      initProductCode();
    }
  }, [id]);

  // 加载商品详情
  const loadProductDetail = async () => {
    setLoading(true);
    try {
      const result = await getProductDetail(Number(id));
      if (result.code === 200) {
        const data = result.data;
        // 处理销售渠道
        const channels = data.channels ? data.channels.split(',') : [];
        form.setFieldsValue({
          ...data,
          channels,
        });
        // 查询库存
        if (data.grade) {
          loadAvailableStock(data.grade);
        }
      }
    } catch (error: any) {
      message.error(error.message || '加载商品详情失败');
    } finally {
      setLoading(false);
    }
  };

  // 初始化商品编码
  const initProductCode = async () => {
    try {
      const result = await generateProductCode();
      if (result.code === 200) {
        form.setFieldsValue({ productCode: result.data });
      }
    } catch (error: any) {
      message.error(error.message || '生成商品编码失败');
    }
  };

  // 查询等级库存
  const loadAvailableStock = async (grade: string) => {
    try {
      const result = await getAvailableStock(grade);
      if (result.code === 200) {
        setAvailableStock(result.data || 0);
      }
    } catch (error: any) {
      console.error('查询库存失败', error);
    }
  };

  // 等级变化时查询库存
  const handleGradeChange = (grade: string) => {
    loadAvailableStock(grade);
  };

  // 提交表单
  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      // 处理销售渠道
      const channels = values.channels ? values.channels.join(',') : '';
      const data = {
        ...values,
        channels,
      };

      if (id) {
        // 编辑
        data.id = Number(id);
        await updateProduct(data);
        message.success('修改商品成功');
      } else {
        // 新增
        await addProduct(data);
        message.success('新增商品成功');
      }
      navigate('/product');
    } catch (error: any) {
      message.error(error.message || '保存失败');
    } finally {
      setSubmitting(false);
    }
  };

  // 保存为草稿
  const handleSaveDraft = () => {
    form.setFieldsValue({ status: 0 });
    form.submit();
  };

  // 保存并上架
  const handleSaveAndOnShelf = () => {
    form.setFieldsValue({ status: 1 });
    form.submit();
  };

  if (loading) {
    return (
      <>
        <GlobalHeader />
        <div style={{ padding: '24px', textAlign: 'center' }}>
          <Spin size="large" tip="加载中..." />
        </div>
      </>
    );
  }

  return (
    <>
      <GlobalHeader />
      <div style={{ padding: '24px' }}>
        <Card
          title={
            <Space>
              <Button
                icon={<ArrowLeftOutlined />}
                onClick={() => navigate('/product')}
              >
                返回
              </Button>
              <span>{id ? '编辑商品' : '新增商品'}</span>
            </Space>
          }
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              status: 0,
              unit: '箱',
              sortOrder: 0,
              salesCount: 0,
            }}
          >
            <Divider orientation="left">基本信息</Divider>
            <Row gutter={24}>
              <Col span={8}>
                <Form.Item
                  label="商品编码"
                  name="productCode"
                  rules={[{ required: true, message: '请输入商品编码' }]}
                >
                  <Input placeholder="请输入商品编码" disabled={!!id} />
                </Form.Item>
              </Col>
              <Col span={16}>
                <Form.Item
                  label="商品名称"
                  name="name"
                  rules={[{ required: true, message: '请输入商品名称' }]}
                >
                  <Input placeholder="例如：奉节脐橙·特级果·5kg礼盒装" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={24}>
              <Col span={8}>
                <Form.Item
                  label="成品等级"
                  name="grade"
                  rules={[{ required: true, message: '请选择成品等级' }]}
                >
                  <Select
                    placeholder="请选择成品等级"
                    onChange={handleGradeChange}
                  >
                    <Option value="特级">特级</Option>
                    <Option value="一级">一级</Option>
                    <Option value="二级">二级</Option>
                  </Select>
                </Form.Item>
                {availableStock > 0 && (
                  <div style={{ marginTop: -16, marginBottom: 16, color: '#52c41a' }}>
                    当前等级可用库存：{availableStock.toFixed(2)} kg
                  </div>
                )}
              </Col>
              <Col span={8}>
                <Form.Item label="水果类型" name="fruitType">
                  <Input placeholder="例如：脐橙" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  label="销售单位"
                  name="unit"
                  rules={[{ required: true, message: '请输入销售单位' }]}
                >
                  <Select placeholder="请选择销售单位">
                    <Option value="箱">箱</Option>
                    <Option value="袋">袋</Option>
                    <Option value="盒">盒</Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Divider orientation="left">包装规格</Divider>
            <Row gutter={24}>
              <Col span={8}>
                <Form.Item
                  label="单份净重（kg）"
                  name="packWeight"
                  rules={[{ required: true, message: '请输入单份净重' }]}
                >
                  <InputNumber
                    placeholder="请输入净重"
                    min={0}
                    step={0.1}
                    precision={2}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="包装类型" name="packType">
                  <Select placeholder="请选择包装类型">
                    <Option value="纸箱">纸箱</Option>
                    <Option value="袋">袋</Option>
                    <Option value="盒">盒</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="包装材料" name="packMaterial">
                  <Input placeholder="例如：泡沫网" />
                </Form.Item>
              </Col>
            </Row>

            <Divider orientation="left">价格设置</Divider>
            <Row gutter={24}>
              <Col span={8}>
                <Form.Item
                  label="建议零售价"
                  name="retailPrice"
                  rules={[{ required: true, message: '请输入零售价' }]}
                >
                  <InputNumber
                    placeholder="请输入零售价"
                    min={0}
                    step={0.01}
                    precision={2}
                    style={{ width: '100%' }}
                    prefix="¥"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="批发价" name="wholesalePrice">
                  <InputNumber
                    placeholder="请输入批发价（可选）"
                    min={0}
                    step={0.01}
                    precision={2}
                    style={{ width: '100%' }}
                    prefix="¥"
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item label="排序" name="sortOrder">
                  <InputNumber
                    placeholder="数字越小越靠前"
                    min={0}
                    style={{ width: '100%' }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Divider orientation="left">销售设置</Divider>
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item label="销售渠道" name="channels">
                  <Checkbox.Group options={channelOptions} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="商品状态" name="status" hidden>
                  <Radio.Group>
                    <Radio value={0}>草稿</Radio>
                    <Radio value={1}>上架</Radio>
                    <Radio value={2}>下架</Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
            </Row>

            <Divider orientation="left">商品详情</Divider>
            <Row gutter={24}>
              <Col span={24}>
                <Form.Item label="商品描述" name="description">
                  <ReactQuill
                    theme="snow"
                    modules={quillModules}
                    placeholder="请输入商品详情..."
                    style={{ height: '200px', marginBottom: '50px' }}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={24}>
              <Col span={12}>
                <Form.Item label="主图URL" name="mainImage">
                  <Input placeholder="请输入主图URL" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="详情图URL（JSON格式）" name="detailImages">
                  <TextArea
                    rows={3}
                    placeholder='例如：["url1", "url2"]'
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item label="备注" name="remark">
              <TextArea rows={2} placeholder="请输入备注" />
            </Form.Item>

            <Divider />

            <Form.Item>
              <Space size="large">
                <Button
                  type="default"
                  size="large"
                  onClick={handleSaveDraft}
                  loading={submitting}
                  icon={<SaveOutlined />}
                >
                  保存为草稿
                </Button>
                <Button
                  type="primary"
                  size="large"
                  onClick={handleSaveAndOnShelf}
                  loading={submitting}
                  icon={<CloudUploadOutlined />}
                >
                  保存并上架
                </Button>
                <Button size="large" onClick={() => navigate('/product')}>
                  取消
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Card>
      </div>
    </>
  );
};

export default ProductForm;
