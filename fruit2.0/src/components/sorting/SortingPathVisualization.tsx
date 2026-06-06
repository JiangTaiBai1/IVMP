import React, { useState, useEffect } from 'react';
import './SortingPathVisualization.css';

interface SortingPathVisualizationProps {
  priority: 'high' | 'medium' | 'low';
  onPathClick?: (pathId: string) => void;
}

interface Position {
  x: number;
  y: number;
}

interface Path {
  id: string;
  start: Position;
  end: Position;
  employee: string;
  estimatedTime: string;
  priority: 'high' | 'medium' | 'low';
}

const SortingPathVisualization: React.FC<SortingPathVisualizationProps> = ({
  priority,
  onPathClick,
}) => {
  const [paths, setPaths] = useState<Path[]>([
    {
      id: 'path1',
      start: { x: 50, y: 50 },
      end: { x: 200, y: 100 },
      employee: '李分果',
      estimatedTime: '10分钟',
      priority: 'high',
    },
    {
      id: 'path2',
      start: { x: 50, y: 50 },
      end: { x: 200, y: 200 },
      employee: '张工人',
      estimatedTime: '15分钟',
      priority: 'medium',
    },
    {
      id: 'path3',
      start: { x: 50, y: 50 },
      end: { x: 200, y: 300 },
      employee: '赵分果',
      estimatedTime: '20分钟',
      priority: 'low',
    },
  ]);

  const getPathColor = (pathPriority: 'high' | 'medium' | 'low') => {
    switch (pathPriority) {
      case 'high':
        return '#ff4d4f';
      case 'medium':
        return '#faad14';
      case 'low':
        return '#52c41a';
      default:
        return '#1890ff';
    }
  };

  const getPathSpeed = (pathPriority: 'high' | 'medium' | 'low') => {
    switch (pathPriority) {
      case 'high':
        return '1s';
      case 'medium':
        return '2s';
      case 'low':
        return '3s';
      default:
        return '2s';
    }
  };

  const calculatePathPoints = (start: Position, end: Position) => {
    const controlPoint1 = { x: start.x + 75, y: start.y };
    const controlPoint2 = { x: end.x - 75, y: end.y };
    return `M ${start.x},${start.y} C ${controlPoint1.x},${controlPoint1.y} ${controlPoint2.x},${controlPoint2.y} ${end.x},${end.y}`;
  };

  return (
    <div className="sorting-path-container">
      <h4>分果路径可视化</h4>
      <div className="path-svg-container">
        <svg width="100%" height="350" viewBox="0 0 300 350">
          {/* 仓库节点 */}
          <circle cx="50" cy="50" r="20" fill="#1890ff" stroke="#096dd9" strokeWidth="2" />
          <text x="50" y="55" textAnchor="middle" fill="white" fontSize="12">仓库</text>

          {/* 分果员工位节点 */}
          {paths.map((path) => (
            <g key={path.id}>
              <circle
                cx={path.end.x}
                cy={path.end.y}
                r="15"
                fill={getPathColor(path.priority)}
                stroke="#fff"
                strokeWidth="2"
              />
              <text
                x={path.end.x}
                y={path.end.y + 5}
                textAnchor="middle"
                fill="white"
                fontSize="10"
              >
                {path.employee}
              </text>
              <text
                x={path.end.x}
                y={path.end.y + 25}
                textAnchor="middle"
                fill="#666"
                fontSize="8"
              >
                {path.estimatedTime}
              </text>
            </g>
          ))}

          {/* 动态路径 */}
          {paths.map((path) => (
            <g key={`path-${path.id}`}>
              {/* 路径线条 */}
              <path
                d={calculatePathPoints(path.start, path.end)}
                fill="none"
                stroke={getPathColor(path.priority)}
                strokeWidth="2"
                strokeDasharray="5,5"
                strokeLinecap="round"
                onClick={() => onPathClick && onPathClick(path.id)}
                style={{ cursor: 'pointer' }}
              />
              {/* 流动动画 */}
              <path
                d={calculatePathPoints(path.start, path.end)}
                fill="none"
                stroke={getPathColor(path.priority)}
                strokeWidth="2"
                strokeDasharray="5,10"
                strokeLinecap="round"
                className="path-flow"
                style={{
                  animation: `flow ${getPathSpeed(path.priority)} linear infinite`,
                  cursor: 'pointer',
                }}
                onClick={() => onPathClick && onPathClick(path.id)}
              />
            </g>
          ))}
        </svg>
      </div>
      <div className="path-legend">
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#ff4d4f' }}></div>
          <span>紧急任务</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#faad14' }}></div>
          <span>常规任务</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#52c41a' }}></div>
          <span>低优先级任务</span>
        </div>
      </div>
    </div>
  );
};

export default SortingPathVisualization;