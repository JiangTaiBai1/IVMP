import React, { useState, useEffect } from 'react';
import './ThreeDFruitIcon.css';

interface ThreeDFruitIconProps {
  fruitType: 'apple' | 'orange' | 'grape' | 'pear' | 'banana';
  size?: number;
  animate?: boolean;
}

const ThreeDFruitIcon: React.FC<ThreeDFruitIconProps> = ({
  fruitType,
  size = 40,
  animate = true,
}) => {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (animate) {
      const interval = setInterval(() => {
        setIsAnimating(true);
        setTimeout(() => setIsAnimating(false), 1000);
      }, 5000); // 每5秒动画一次

      return () => clearInterval(interval);
    }
  }, [animate]);

  const getFruitClass = () => {
    switch (fruitType) {
      case 'apple':
        return 'fruit-apple';
      case 'orange':
        return 'fruit-orange';
      case 'grape':
        return 'fruit-grape';
      case 'pear':
        return 'fruit-pear';
      case 'banana':
        return 'fruit-banana';
      default:
        return 'fruit-apple';
    }
  };

  return (
    <div
      className={`fruit-3d-container ${isAnimating ? 'animate' : ''}`}
      style={{ width: size, height: size }}
    >
      <div className={`fruit-3d ${getFruitClass()}`} />
    </div>
  );
};

export default ThreeDFruitIcon;