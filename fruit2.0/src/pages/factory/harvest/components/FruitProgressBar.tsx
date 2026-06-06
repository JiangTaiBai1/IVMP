import React from 'react';
import { Tooltip } from 'antd';
import './FruitProgressBar.css';

interface FruitProgressBarProps {
  percent: number;
  size?: 'small' | 'default' | 'large';
  fruitType?: 'apple' | 'orange' | 'pear';
  showInfo?: boolean;
  status?: 'active' | 'success' | 'exception';
}

const FruitProgressBar: React.FC<FruitProgressBarProps> = ({
  percent,
  size = 'default',
  fruitType = 'apple',
  showInfo = true,
  status = 'active',
}) => {
  const getFruitIcon = () => {
    switch (fruitType) {
      case 'apple':
        return '🍎';
      case 'orange':
        return '🍊';
      case 'pear':
        return '🍐';
      default:
        return '🍎';
    }
  };

  const getBarColor = () => {
    switch (fruitType) {
      case 'apple':
        return 'linear-gradient(90deg, #ff6b6b, #ee5a5a)';
      case 'orange':
        return 'linear-gradient(90deg, #ffa502, #ff7f00)';
      case 'pear':
        return 'linear-gradient(90deg, #7bed9f, #2ed573)';
      default:
        return 'linear-gradient(90deg, #1890ff, #096dd9)';
    }
  };

  const sizeClass = `fruit-progress-${size}`;

  return (
    <Tooltip title={`${percent}%`}>
      <div className={`fruit-progress ${sizeClass}`}>
        <div className="fruit-progress-outer">
          <div
            className={`fruit-progress-inner status-${status}`}
            style={{
              width: `${percent}%`,
              background: getBarColor(),
            }}
          >
            {/* Fruit icons filling the bar */}
            <div className="fruit-icons">
              {Array.from({ length: Math.ceil(percent / 10) }).map((_, i) => (
                <span
                  key={i}
                  className="fruit-icon"
                  style={{
                    left: `${i * 20}px`,
                    animationDelay: `${i * 0.1}s`,
                  }}
                >
                  {getFruitIcon()}
                </span>
              ))}
            </div>
          </div>
        </div>
        {showInfo && (
          <span className="fruit-progress-text">{percent}%</span>
        )}
      </div>
    </Tooltip>
  );
};

export default FruitProgressBar;