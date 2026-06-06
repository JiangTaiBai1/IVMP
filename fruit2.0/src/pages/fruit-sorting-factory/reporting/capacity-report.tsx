import React, { useState, useEffect } from 'react';
import { Card, Button, Form, Input, DatePicker, message, Table, Tag, Space, Modal, Descriptions, Statistic, Row, Col, Progress, Spin } from 'antd';
import { PlusOutlined, ReloadOutlined, ExportOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Option } = Input;
const { RangePicker } = DatePicker;

interface CapacityReport {
  report_id: string;
  factory_id: string;
  report_date: string;
  capacity: number;
  unit: string;
  remark: string;
  create_time: string;
}

const CapacityReportPage: React.FC = () => {
  const [capacityReports, setCapacityReports] = useState<CapacityReport[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [form] = Form.useForm();

  // 加载产能上报数据
  const loadCapacityReports = async () => {
    try {
      setIsLoading(true);
      // 暂时使用模拟数据
      const mockReports: CapacityReport[] = [
        {
          report_id: 'CAP001',
          factory_id: 'FACTORY001',
          report_date: '2026-03-31',
          capacity: 5000,
          unit: 'kg',
          remark: '正常生产',
          create_time: '2026-03-31 18:00:00',
        },
        {
          report_id: 'CAP002',
          factory_id: 'FACTORY001',
          report_date: '2026-04-01',
          capacity: 5500,
          unit: 'kg',
          remark: '生产效率提升',
          create_time: '2026-04-01 18:00:00',
        },
      ];
      
      setCapacityReports(mockReports);
    } catch (error) {
      console.error('加载产能上报数据失败:', error);
      message.error('加载产能上报数据失败');
    } finally {
      setIsLoading(false);
    }
  };

  // 初始加载
  useEffect(() => {
    loadCapacityReports();
  }, []);

  // 提交产能上报
  const handleSubmit = async (values: any) => {
    try {
      // 模拟保存
      message.success('产能上报成功');
      setModalVisible(false);
      form.resetFields();
      
      // 添加新的产能上报记录
      const newReport: CapacityReport = {
        report_id: `CAP${Date.now()}`,
        factory_id: 'FACTORY001',
        report_date: values.report_date.format('YYYY-MM-DD'),
        capacity: values.capacity,
        unit: 'kg',
        remark: values.remark,
        create_time: new Date().toISOString().replace('T', ' ').substring(0, 19),
      };
      
      setCapacityReports([newReport, ...capacityReports]);
    } catch (error) {
      console.error('产能上报失败:', error);
      message.error('产能上报失败');
    }
  };

  // 处理导出
  const handleExport = () => {
    message.success('导出功能正在开发中');
  };

  // 计算统计数据
  const totalCapacity = capacityReports.reduce((sum, report) => sum + report.capacity, 0);
  const averageCapacity = capacityReports.length > 0 ? totalCapacity / capacityReports.length : 0;

  // 表格列定义
  const columns = [
    {
      title: '上报日期',
      dataIndex: 'report_date',
      key: 'report_date',
    },
    {
      title: '产能',
      dataIndex: 'capacity',
      key: 'capacity',
      render: (value: number, record: CapacityReport) => `${value} ${record.unit}`,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
    },
    {
      title: '上报时间',
      dataIndex: 'create_time',
      key: 'create_time',
    },
  ];

  return (
    <div style={{ padding: '24px', background: 'linear-gradient(135deg, #f7faff 0%, #f9fbff 45%, #f5f7ff 100%)', minHeight: '100vh' }}>
      {/* 页面头部 */}
      <div style={{ 
        background: 'linear-gradient(135deg, #eef6ff 0%, #e6efff 40%, #eef0ff 100%)', 
        padding: '40px 32px', 
        borderRadius: '24px', 
        marginBottom: '24px',
        boxShadow: '0 10px 24px rgba(59, 130, 246, 0.10)',
        border: '1px solid #dbeafe',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: '-30%', right: '-5%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 60%)', borderRadius: '50%' }}></div>
        <div style={{ position: 'absolute', bottom: '-20%', left: '-5%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 60%)', borderRadius: '50%' }}></div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ fontSize: '32px', fontWeight: '700', color: '#1e3a8a', marginBottom: '8px' }}>产能上报管理</h1>
          <p style={{ color: '#475569', fontSize: '16px' }}>记录和管理分果厂每日产能数据</p>
        </div>
      </div>

      {/* 统计卡片 */}
      <Row gutter={[20, 20]} style={{ marginBottom: '24px' }}>
        <Col span={8}>
          <Card 
            style={{ 
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
              boxShadow: '0 4px 20px rgba(59, 130, 246, 0.15)',
              border: '1px solid #bfdbfe',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }}
            hoverable
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.transform = 'translateY(-4px)';
              (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 24px rgba(59, 130, 246, 0.2)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
              (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 20px rgba(59, 130, 246, 0.15)';
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '13px', color: '#1e40af', marginBottom: '6px', fontWeight: '500' }}>总产能</div>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#1e3a8a' }}>
                  {totalCapacity.toLocaleString()}
                  <span style={{ fontSize: '14px', fontWeight: '400', marginLeft: '4px', color: '#3b82f6' }}>kg</span>
                </div>
              </div>
              <div style={{ 
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
              }}>
                <span style={{ fontSize: '24px' }}>📊</span>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card 
            style={{ 
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
              boxShadow: '0 4px 20px rgba(16, 185, 129, 0.15)',
              border: '1px solid #a7f3d0',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '13px', color: '#065f46', marginBottom: '6px', fontWeight: '500' }}>平均产能</div>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#064e3b' }}>
                  {averageCapacity.toFixed(1)}
                  <span style={{ fontSize: '14px', fontWeight: '400', marginLeft: '4px', color: '#059669' }}>kg/天</span>
                </div>
              </div>
              <div style={{ 
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
              }}>
                <span style={{ fontSize: '24px' }}>📈</span>
              </div>
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card 
            style={{ 
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
              border: '1px solid #e5e7eb',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '6px', fontWeight: '500' }}>上报天数</div>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#374151' }}>
                  {capacityReports.length}
                  <span style={{ fontSize: '14px', fontWeight: '400', marginLeft: '4px', color: '#9ca3af' }}>天</span>
                </div>
              </div>
              <div style={{ 
                width: '52px',
                height: '52px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(107, 114, 128, 0.3)'
              }}>
                <span style={{ fontSize: '24px' }}>📅</span>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 操作按钮 */}
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button 
          type="primary" 
          icon={<PlusOutlined />}
          onClick={() => setModalVisible(true)}
          style={{ 
            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
            border: 'none',
            borderRadius: '14px',
            padding: '12px 32px',
            fontWeight: '600',
            fontSize: '14px',
            boxShadow: '0 6px 18px rgba(37, 99, 235, 0.30)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 9px 22px rgba(37, 99, 235, 0.36)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 18px rgba(37, 99, 235, 0.30)';
          }}
        >
          新增产能上报
        </Button>
        <Space size="middle">
          <Button 
            icon={<ReloadOutlined />} 
            onClick={loadCapacityReports}
            style={{ borderRadius: '12px', padding: '10px 24px', fontWeight: '500', border: '1px solid #e2e8f0', backgroundColor: '#fff' }}
          >
            刷新
          </Button>
          <Button 
            icon={<ExportOutlined />} 
            onClick={handleExport}
            style={{ borderRadius: '12px', padding: '10px 24px', fontWeight: '500', border: '1px solid #e2e8f0', backgroundColor: '#fff' }}
          >
            导出
          </Button>
        </Space>
      </div>

      {/* 产能上报表格 */}
      <div style={{ 
        background: '#fff',
        borderRadius: '20px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
        padding: '24px',
        border: 'none'
      }}>
        <Spin spinning={isLoading}>
          <Table 
            columns={columns} 
            dataSource={capacityReports} 
            rowKey="report_id"
            pagination={{ 
              showSizeChanger: true,
              pageSizeOptions: ['10', '20', '50'],
              defaultPageSize: 10,
            }}
          />
        </Spin>
      </div>

      {/* 新增产能上报模态框 */}
      <Modal
        title="新增产能上报"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="report_date"
            label="上报日期"
            rules={[{ required: true, message: '请选择上报日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="capacity"
            label="产能"
            rules={[{ required: true, message: '请输入产能' }]}
          >
            <Input type="number" placeholder="请输入产能" addonAfter="kg" />
          </Form.Item>
          <Form.Item
            name="remark"
            label="备注"
          >
            <Input.TextArea rows={4} placeholder="请输入备注" />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <Button onClick={() => setModalVisible(false)}>取消</Button>
            <Button type="primary" htmlType="submit">提交</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default CapacityReportPage;