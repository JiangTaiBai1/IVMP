// src/components/ModelViewer.tsx
import React from 'react';

const ModelViewer: React.FC = () => {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: 'linear-gradient(135deg, #722ed1 0%, #531dab 100%)',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 4px 12px rgba(114, 46, 209, 0.3)',
      animation: 'float 3s ease-in-out infinite'
    }}>
      <div style={{
        fontSize: '40px',
        animation: 'wave 2s infinite'
      }}>🤖</div>

      {/* 动画定义 */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        @keyframes wave {
          0%, 100% {
            transform: rotate(0deg);
          }
          25% {
            transform: rotate(10deg);
          }
          75% {
            transform: rotate(-10deg);
          }
        }
      `}</style>
    </div>
  );
};

export default ModelViewer;