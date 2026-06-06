import React from 'react';
import { Progress, Card } from 'antd';

export interface CompareBarProps {
  label?: string;
  title?: string;
  pred?: number;
  actual?: number;
  value?: number;
  target?: number;
  unit?: string;
  color?: string;
}

export const CompareBar: React.FC<CompareBarProps> = ({ 
  label,
  title, 
  pred,
  actual,
  value, 
  target, 
  unit = '',
  color = '#1890ff' 
}) => {
  // 兼容两种使用方式
  const displayTitle = label || title || '';
  const displayValue = actual !== undefined ? actual : value || 0;
  const displayTarget = pred !== undefined ? pred : target || 100;
  
  const percentage = displayTarget > 0 ? Math.min((displayValue / displayTarget) * 100, 100) : 0;
  
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        marginBottom: '4px',
        fontSize: '12px'
      }}>
        <span>{displayTitle}</span>
        <span>
          预估: {pred || target || 0}{unit} | 实际: {actual || value || 0}{unit}
        </span>
      </div>
      <Progress 
        percent={percentage}
        strokeColor={color}
        size="small"
        format={() => `${Math.round(percentage)}%`}
      />
    </div>
  );
};

export interface DeviationRadarProps {
  data: Array<{
    name: string;
    value: number;
    expected: number;
  }>;
}

export const DeviationRadar: React.FC<DeviationRadarProps> = ({ data }) => {
  return (
    <Card title="偏差分析">
      <div style={{ padding: '20px', textAlign: 'center' }}>
        {data.map((item, index) => (
          <div key={index} style={{ marginBottom: '10px' }}>
            <div>{item.name}</div>
            <Progress 
              percent={Math.min((item.value / item.expected) * 100, 100)}
              format={() => `${item.value}/${item.expected}`}
            />
          </div>
        ))}
      </div>
    </Card>
  );
};