import React from 'react';
import './DynamicBackground.css';

type TaskStatus = 'pending' | 'running' | 'completed';

interface DynamicBackgroundProps {
  status: TaskStatus;
}

const DynamicBackground: React.FC<DynamicBackgroundProps> = ({ status }) => {
  return (
    <div className={`dynamic-background status-${status}`}>
      {/* Animated gradient orbs */}
      <div className="orb orb-1"></div>
      <div className="orb orb-2"></div>
      <div className="orb orb-3"></div>

      {/* Floating fruit elements */}
      {status === 'completed' && (
        <>
          <div className="fruit fruit-1">🍊</div>
          <div className="fruit fruit-2">🍎</div>
          <div className="fruit fruit-3">🍐</div>
          <div className="fruit fruit-4">🍊</div>
          <div className="fruit fruit-5">🍎</div>
        </>
      )}

      {/* Confetti for completed status */}
      {status === 'completed' && (
        <div className="confetti-container">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className={`confetti confetti-${i}`}></div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DynamicBackground;