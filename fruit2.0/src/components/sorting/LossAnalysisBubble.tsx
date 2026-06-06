import React, { useState } from 'react';
import { Modal, Card, Select, Typography, Table } from 'antd';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import './LossAnalysisBubble.css';

const { Option } = Select;
const { Title } = Typography;

interface LossAnalysisBubbleProps {
  visible: boolean;
  onClose: () => void;
}

interface LossData {
  name: string;
  category: string;
  lossAmount: number;
  lossRate: number;
  exceptionType: string;
  tasks: Array<{
    taskNo: string;
    productName: string;
    lossAmount: number;
    lossRate: number;
    date: string;
  }>;
}

const LossAnalysisBubble: React.FC<LossAnalysisBubbleProps> = ({ visible, onClose }) => {
  const [timeRange, setTimeRange] = useState('today');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedData, setSelectedData] = useState<LossData | null>(null);

  // 模拟损耗数据
  const lossData: LossData[] = [
    {
      name: '苹果',
      category: '水果',
      lossAmount: 15,
      lossRate: 5.2,
      exceptionType: '机械损伤',
      tasks: [
        { taskNo: 'ST20241001', productName: '红富士苹果', lossAmount: 5, lossRate: 5.0, date: '2024-10-01' },
        { taskNo: 'ST20241002', productName: '红富士苹果', lossAmount: 3, lossRate: 3.5, date: '2024-10-02' },
        { taskNo: 'ST20241003', productName: '红富士苹果', lossAmount: 7, lossRate: 7.0, date: '2024-10-03' },
      ],
    },
    {
      name: '橙子',
      category: '水果',
      lossAmount: 10,
      lossRate: 3.8,
      exceptionType: '品质问题',
      tasks: [
        { taskNo: 'ST20241001', productName: '赣南脐橙', lossAmount: 4, lossRate: 4.0, date: '2024-10-01' },
        { taskNo: 'ST20241002', productName: '赣南脐橙', lossAmount: 6, lossRate: 3.6, date: '2024-10-02' },
      ],
    },
    {
      name: '葡萄',
      category: '水果',
      lossAmount: 8,
      lossRate: 4.5,
      exceptionType: '其他原因',
      tasks: [
        { taskNo: 'ST20241001', productName: '巨峰葡萄', lossAmount: 3, lossRate: 4.2, date: '2024-10-01' },
        { taskNo: 'ST20241002', productName: '巨峰葡萄', lossAmount: 5, lossRate: 4.8, date: '2024-10-02' },
      ],
    },
    {
      name: '梨',
      category: '水果',
      lossAmount: 12,
      lossRate: 6.0,
      exceptionType: '机械损伤',
      tasks: [
        { taskNo: 'ST20241001', productName: '雪花梨', lossAmount: 5, lossRate: 5.5, date: '2024-10-01' },
        { taskNo: 'ST20241002', productName: '雪花梨', lossAmount: 7, lossRate: 6.5, date: '2024-10-02' },
      ],
    },
    {
      name: '香蕉',
      category: '水果',
      lossAmount: 20,
      lossRate: 8.0,
      exceptionType: '品质问题',
      tasks: [
        { taskNo: 'ST20241001', productName: '海南香蕉', lossAmount: 8, lossRate: 7.5, date: '2024-10-01' },
        { taskNo: 'ST20241002', productName: '海南香蕉', lossAmount: 12, lossRate: 8.5, date: '2024-10-02' },
      ],
    },
  ];

  const bubbleData = lossData.map(item => ({
    name: item.name,
    x: item.lossRate,
    y: item.lossAmount,
    z: item.lossAmount * 2,
    exceptionType: item.exceptionType,
    category: item.category,
  }));

  const getBubbleColor = (exceptionType: string) => {
    switch (exceptionType) {
      case '机械损伤':
        return '#ff4d4f';
      case '品质问题':
        return '#1890ff';
      case '其他原因':
        return '#faad14';
      default:
        return '#52c41a';
    }
  };

  const handleBubbleClick = (data: any) => {
    const selected = lossData.find(item => item.name === data.name);
    if (selected) {
      setSelectedCategory(data.name);
      setSelectedData(selected);
    }
  };

  const handleClose = () => {
    setSelectedCategory(null);
    setSelectedData(null);
    onClose();
  };

  return (
    <Modal
      title="损耗分析"
      open={visible}
      onCancel={handleClose}
      footer={null}
      width={800}
    >
      <div className="loss-analysis-container">
        <div className="filter-section">
          <Select
            defaultValue="today"
            style={{ width: 120 }}
            onChange={setTimeRange}
          >
            <Option value="today">今日</Option>
            <Option value="week">本周</Option>
            <Option value="month">本月</Option>
          </Select>
        </div>

        <div className="chart-section">
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart
              data={bubbleData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                type="number"
                dataKey="x"
                name="损耗率 (%)"
                label={{ value: '损耗率 (%)', position: 'bottom', offset: 0 }}
              />
              <YAxis
                type="number"
                dataKey="y"
                name="损耗量 (kg)"
                label={{ value: '损耗量 (kg)', angle: -90, position: 'left' }}
              />
              <RechartsTooltip
                formatter={(value: any, name: any, props: any) => {
                  return [value, name === 'z' ? '气泡大小' : name === 'x' ? '损耗率 (%)' : '损耗量 (kg)'];
                }}
                labelFormatter={(label) => {
                  const item = lossData.find(item => item.name === label);
                  return item ? `${item.name} (${item.exceptionType})` : label;
                }}
              />
              <Legend />
              {bubbleData.map((entry, index) => (
                <Scatter
                  key={`scatter-${index}`}
                  name={entry.name}
                  data={[entry]}
                  fill={getBubbleColor(entry.exceptionType)}
                  onClick={() => handleBubbleClick(entry)}
                  cursor="pointer"
                />
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {selectedData && (
          <div className="detail-section">
            <Title level={5}>{selectedData.name} 损耗详情</Title>
            <Table
              dataSource={selectedData.tasks}
              rowKey="taskNo"
              columns={[
                { title: '任务编号', dataIndex: 'taskNo' },
                { title: '产品名称', dataIndex: 'productName' },
                { title: '损耗量 (kg)', dataIndex: 'lossAmount' },
                { title: '损耗率 (%)', dataIndex: 'lossRate' },
                { title: '日期', dataIndex: 'date' },
              ]}
              pagination={false}
            />
          </div>
        )}
      </div>
    </Modal>
  );
};

export default LossAnalysisBubble;