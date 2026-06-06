import React, { useState } from 'react';
import { Tooltip, Modal, Typography } from 'antd';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import { AlertOutlined } from '@ant-design/icons';
import './ExceptionHeatmap.css';

const { Title, Text } = Typography;

interface ExceptionData {
  time: string;
  exceptions: number;
  exceptionTypes: {
    [type: string]: number;
  };
}

interface ExceptionHeatmapProps {
  data: ExceptionData[];
  onFilter?: (time: string) => void;
}

const ExceptionHeatmap: React.FC<ExceptionHeatmapProps> = ({ data, onFilter }) => {
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentExceptions, setCurrentExceptions] = useState<{ [type: string]: number }>({});

  // 计算热力图颜色
  const getHeatmapColor = (exceptions: number) => {
    if (exceptions === 0) return '#e6f7ff';
    if (exceptions === 1) return '#bae7ff';
    if (exceptions === 2) return '#69c0ff';
    if (exceptions === 3) return '#3399ff';
    if (exceptions === 4) return '#1890ff';
    if (exceptions === 5) return '#096dd9';
    return '#0050b3'; // 6+ exceptions
  };

  // 处理时间点击
  const handleTimeClick = (time: string, exceptionTypes: { [type: string]: number }) => {
    setSelectedTime(time);
    setCurrentExceptions(exceptionTypes);
    setModalVisible(true);
    if (onFilter) {
      onFilter(time);
    }
  };

  // 转换异常类型数据为饼图格式
  const pieData = Object.entries(currentExceptions).map(([type, count]) => ({
    name: getExceptionTypeName(type),
    value: count,
  }));

  // 颜色配置
  const colors = ['#ff4d4f', '#faad14', '#1890ff', '#52c41a', '#722ed1'];

  return (
    <div className="exception-heatmap">
      {data.map((item) => (
        <Tooltip
          key={item.time}
          title={
            <div className="heatmap-tooltip">
              <Text strong>{item.time}</Text>
              <div style={{ marginTop: 8 }}>
                {Object.entries(item.exceptionTypes).map(([type, count]) => (
                  <div key={type} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text>{getExceptionTypeName(type)}</Text>
                    <Text>{count} 次</Text>
                  </div>
                ))}
              </div>
            </div>
          }
        >
          <div
            className="heatmap-cell"
            style={{
              backgroundColor: getHeatmapColor(item.exceptions),
              cursor: 'pointer',
            }}
            onClick={() => handleTimeClick(item.time, item.exceptionTypes)}
          >
            <div className="time-text">{item.time}</div>
            {item.exceptions > 0 && (
              <div className="exception-badge">
                <AlertOutlined style={{ color: '#ff4d4f' }} />
                <span>{item.exceptions}</span>
              </div>
            )}
          </div>
        </Tooltip>
      ))}

      {/* 异常详情弹窗 */}
      <Modal
        title={`${selectedTime} 异常分布`}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
      >
        <div className="exception-detail">
          <div className="pie-chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="exception-summary">
            <Title level={5}>异常统计</Title>
            <div className="exception-list">
              {Object.entries(currentExceptions).map(([type, count]) => (
                <div key={type} className="exception-item">
                  <Text strong>{getExceptionTypeName(type)}</Text>
                  <Text>{count} 次</Text>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// 异常类型名称映射
function getExceptionTypeName(type: string): string {
  const typeMap: Record<string, string> = {
    damage: '机械损伤',
    quality: '品质问题',
    quantity: '数量不符',
    equipment: '设备故障',
    other: '其他异常',
  };
  return typeMap[type] || type;
}

export default ExceptionHeatmap;