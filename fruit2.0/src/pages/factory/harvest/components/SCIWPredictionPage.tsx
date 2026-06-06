import React, { useState } from 'react';
import { Form, Layout, Tabs, Card, Empty, Spin, Button, Space, message } from 'antd';
import { ReloadOutlined, DownloadOutlined } from '@ant-design/icons';
import { SCIWPredictionForm } from './PredictionForms/SCIWPredictionForm';
import { SCIWPredictionResult } from './PredictionResults/SCIWPredictionResult';
import { SCIWPredictionResponse } from '@/services/harvesting/sciwPrediction/types';

const { Content } = Layout;

/**
 * SCIW智能预测页面
 * 支持三种预测场景：
 * 1. 预算反推 - 给定预算和产量，推算所需资源
 * 2. 品种补全 - 根据已知品种，补全其他品种
 * 3. 产量反推 - 给定预算和时间，推算最大产量
 */
export const SCIWPredictionPage: React.FC = () => {
  const [form] = Form.useForm();
  const [predictionResult, setPredictionResult] = useState<SCIWPredictionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('form');

  // 处理预测完成
  const handlePredictionComplete = (result: SCIWPredictionResponse) => {
    setPredictionResult(result);
    setActiveTab('result');
    message.success('预测完成！');
  };

  // 导出结果
  const handleExport = () => {
    if (!predictionResult) {
      message.warning('暂无预测结果');
      return;
    }

    try {
      const blob = new Blob([JSON.stringify(predictionResult, null, 2)], {
        type: 'application/json;charset=utf-8;',
      });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `SCIW预测结果_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(link.href);
      message.success('结果已导出');
    } catch (error) {
      message.error('导出失败');
    }
  };

  // 重置表单
  const handleReset = () => {
    form.resetFields();
    setPredictionResult(null);
    setActiveTab('form');
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <Content style={{ padding: '24px' }}>
        <Card
          title="SCIW智能预测系统"
          extra={
            <Space>
              <Button
                icon={<ReloadOutlined />}
                onClick={handleReset}
              >
                重置
              </Button>
              <Button
                type="primary"
                icon={<DownloadOutlined />}
                onClick={handleExport}
                disabled={!predictionResult}
              >
                导出结果
              </Button>
            </Space>
          }
        >
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              {
                key: 'form',
                label: '预测表单',
                children: (
                  <Spin spinning={loading}>
                    <SCIWPredictionForm
                      form={form}
                      onPredictionComplete={handlePredictionComplete}
                    />
                  </Spin>
                ),
              },
              {
                key: 'result',
                label: '预测结果',
                children: predictionResult ? (
                  <SCIWPredictionResult result={predictionResult} />
                ) : (
                  <Empty description="暂无预测结果，请先执行预测" />
                ),
              },
            ]}
          />
        </Card>
      </Content>
    </Layout>
  );
};

export default SCIWPredictionPage;
