import {
  Modal,
  Form,
  Input,
  InputNumber,
  Switch,
  Button,
  Space,
  Card,
  Row,
  Col,
  message,
  Tabs,
  Divider,
} from 'antd';
import { SyncOutlined, SaveOutlined, CheckCircleOutlined } from '@ant-design/icons';
import React, { useState, useEffect } from 'react';
import { services } from '@/services/order';

interface SyncConfigModalProps {
  visible: boolean;
  onCancel: () => void;
}

const SyncConfigModal: React.FC<SyncConfigModalProps> = ({
  visible,
  onCancel,
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [activeTab, setActiveTab] = useState<API.OrderPlatform>('TAOBAO');

  useEffect(() => {
    if (visible) {
      loadConfig(activeTab);
    }
  }, [visible, activeTab]);

  const loadConfig = async (platform: API.OrderPlatform) => {
    try {
      const response = await services.OrderController.getSyncConfig({ platform });
      if (response.data) {
        form.setFieldsValue(response.data);
      }
    } catch (error) {
      console.error('Failed to load sync config:', error);
    }
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      await services.OrderController.updateSyncConfig(values);
      message.success('同步配置保存成功');
    } catch (error) {
      console.error('Failed to save sync config:', error);
      message.error('同步配置保存失败');
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    try {
      setTesting(true);
      await services.OrderController.syncPlatformOrders({ platform: activeTab });
      message.success('连接测试成功');
    } catch (error) {
      console.error('Failed to test connection:', error);
      message.error('连接测试失败');
    } finally {
      setTesting(false);
    }
  };

  const handleTabChange = (key: string) => {
    setActiveTab(key as API.OrderPlatform);
  };

  const getPlatformName = (platform: API.OrderPlatform) => {
    const nameMap: Record<API.OrderPlatform, string> = {
      TAOBAO: '淘宝',
      JD: '京东',
      PINDUODUO: '拼多多',
      WECHAT: '微信',
      OFFLINE: '线下',
      OTHER: '其他',
    };
    return nameMap[platform] || platform;
  };

  const renderConfigForm = (platform: API.OrderPlatform) => (
    <Form form={form} layout="vertical">
      <Form.Item
        name="platform"
        initialValue={platform}
        hidden
      >
        <Input />
      </Form.Item>
      
      <Card title="基本配置" style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="启用同步"
              name="enabled"
              valuePropName="checked"
              initialValue={false}
            >
              <Switch checkedChildren="启用" unCheckedChildren="禁用" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="自动同步"
              name="autoSync"
              valuePropName="checked"
              initialValue={false}
            >
              <Switch checkedChildren="开启" unCheckedChildren="关闭" />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              label="同步间隔（分钟）"
              name="syncInterval"
              rules={[{ required: true, message: '请输入同步间隔' }]}
              initialValue={30}
            >
              <InputNumber min={1} max={1440} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              label="店铺ID"
              name="shopId"
            >
              <Input placeholder="请输入店铺ID" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card title="API配置">
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label="App ID"
              name="appId"
              rules={[{ required: true, message: '请输入App ID' }]}
            >
              <Input placeholder="请输入App ID" />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={24}>
            <Form.Item
              label="App Secret"
              name="appSecret"
              rules={[{ required: true, message: '请输入App Secret' }]}
            >
              <Input.Password placeholder="请输入App Secret" />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Divider />

      <Space>
        <Button
          type="primary"
          icon={<CheckCircleOutlined />}
          onClick={handleTestConnection}
          loading={testing}
        >
          测试连接
        </Button>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          onClick={handleSave}
          loading={loading}
        >
          保存配置
        </Button>
      </Space>
    </Form>
  );

  return (
    <Modal
      title="平台同步配置"
      open={visible}
      onCancel={onCancel}
      width={800}
      footer={null}
    >
      <Tabs
        activeKey={activeTab}
        onChange={handleTabChange}
        items={[
          {
            key: 'TAOBAO',
            label: '淘宝',
            children: renderConfigForm('TAOBAO'),
          },
          {
            key: 'JD',
            label: '京东',
            children: renderConfigForm('JD'),
          },
          {
            key: 'PINDUODUO',
            label: '拼多多',
            children: renderConfigForm('PINDUODUO'),
          },
          {
            key: 'WECHAT',
            label: '微信',
            children: renderConfigForm('WECHAT'),
          },
        ]}
      />
    </Modal>
  );
};

export default SyncConfigModal;