import React, { useState, useEffect, useRef } from 'react';
import { Modal, Button, message } from 'antd';

interface LearningCenterModalProps {
  visible: boolean;
  onClose: () => void;
  onMarkAsVisited: () => void;
}

export const LearningCenterModal: React.FC<LearningCenterModalProps> = ({
  visible,
  onClose,
  onMarkAsVisited
}) => {
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [canClose, setCanClose] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (visible) {
      setHasScrolledToBottom(false);
      setCanClose(false);
      setStartTime(Date.now());
    }
  }, [visible]);

  useEffect(() => {
    if (visible && startTime) {
      const timer = setTimeout(() => {
        if (hasScrolledToBottom) {
          setCanClose(true);
        }
      }, 10000);

      return () => clearTimeout(timer);
    }
  }, [visible, startTime, hasScrolledToBottom]);

  const handleClose = () => {
    if (canClose) {
      onClose();
      onMarkAsVisited();
    } else {
      message.warning('请先滑到底部并浏览超过10秒后才能关闭');
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    if (target.scrollHeight - target.scrollTop <= target.clientHeight + 10) {
      if (!hasScrolledToBottom) {
        setHasScrolledToBottom(true);
        message.success('已浏览到底部');
      }
    }
  };

  return (
    <Modal
      title="📋 机器学习参数学习中心"
      open={visible}
      onCancel={handleClose}
      footer={[
        <Button
          key="close"
          type="primary"
          disabled={!canClose}
          onClick={handleClose}
        >
          {canClose ? '我已了解，开始调整' : (
            <>
              请先浏览完整内容
              {startTime && (
                <span style={{ marginLeft: 8 }}>
                  ({Math.max(0, Math.ceil((10000 - (Date.now() - startTime)) / 1000))}s)
                </span>
              )}
            </>
          )}
        </Button>
      ]}
      width={800}
      style={{
        top: 20
      }}
      maskClosable={false}
      closable={canClose}
    >
      <div
        ref={contentRef}
        style={{ maxHeight: 600, overflowY: 'auto' }}
        onScroll={handleScroll}
      >
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16, color: '#1890ff' }}>参数调整指南</h3>
          <p>在调整模型参数之前，请先了解每个参数的作用和影响，以避免误操作影响模型性能。</p>
          {!canClose && (
            <div style={{
              marginTop: 16,
              padding: 12,
              background: '#fff7e6',
              borderRadius: 8,
              border: '1px solid #ffd591'
            }}>
              <p style={{ margin: 0, color: '#fa8c16' }}>
                💡 提示：请先滑到底部并浏览超过10秒后，才能关闭此窗口
              </p>
            </div>
          )}
        </div>

        <div style={{ marginBottom: 24 }}>
          <h4 style={{ marginBottom: 12, color: '#333' }}>1. 学习率 (β)</h4>
          <div style={{ padding: 16, background: '#f6f8fa', borderRadius: 8, marginBottom: 12 }}>
            <p><strong>控制什么：</strong>模型的学习速度和收敛性</p>
            <p><strong>调大影响：</strong>学习速度加快，但可能导致过拟合</p>
            <p><strong>调小影响：</strong>学习更稳定，但收敛速度变慢</p>
            <p><strong>适合场景：</strong>数据稳定时可适当调大，数据波动大时应调小</p>
            <p><strong>推荐范围：</strong>0.5 - 0.99</p>
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <h4 style={{ marginBottom: 12, color: '#333' }}>2. 置信度 (δ)</h4>
          <div style={{ padding: 16, background: '#f6f8fa', borderRadius: 8, marginBottom: 12 }}>
            <p><strong>控制什么：</strong>模型决策的保守程度</p>
            <p><strong>调大影响：</strong>决策更保守，减少误判但可能降低召回率</p>
            <p><strong>调小影响：</strong>决策更激进，提高召回率但可能增加误判</p>
            <p><strong>适合场景：</strong>对准确性要求高时调大，对召回率要求高时调小</p>
            <p><strong>推荐范围：</strong>0.01 - 0.5</p>
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <h4 style={{ marginBottom: 12, color: '#333' }}>3. 漂移阈值 (τ)</h4>
          <div style={{ padding: 16, background: '#f6f8fa', borderRadius: 8, marginBottom: 12 }}>
            <p><strong>控制什么：</strong>概念漂移检测的敏感度</p>
            <p><strong>调大影响：</strong>检测更保守，减少误报但可能错过真正的漂移</p>
            <p><strong>调小影响：</strong>检测更敏感，提高检测率但可能产生更多误报</p>
            <p><strong>适合场景：</strong>数据稳定时调大，数据变化快时调小</p>
            <p><strong>推荐范围：</strong>0.01 - 0.3</p>
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <h4 style={{ marginBottom: 12, color: '#333' }}>4. 窗口大小 (π)</h4>
          <div style={{ padding: 16, background: '#f6f8fa', borderRadius: 8, marginBottom: 12 }}>
            <p><strong>控制什么：</strong>模型学习的历史数据窗口大小</p>
            <p><strong>调大影响：</strong>考虑更多历史数据，稳定性更好但对新数据反应较慢</p>
            <p><strong>调小影响：</strong>对新数据反应更快，但可能过度拟合短期数据</p>
            <p><strong>适合场景：</strong>数据模式稳定时调大，数据变化快时调小</p>
            <p><strong>推荐范围：</strong>50 - 200</p>
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <h4 style={{ marginBottom: 12, color: '#333' }}>5. 集成大小</h4>
          <div style={{ padding: 16, background: '#f6f8fa', borderRadius: 8, marginBottom: 12 }}>
            <p><strong>控制什么：</strong>集成学习的模型数量</p>
            <p><strong>调大影响：</strong>模型鲁棒性更好，但计算成本增加</p>
            <p><strong>调小影响：</strong>计算速度更快，但可能降低预测准确性</p>
            <p><strong>适合场景：</strong>对准确性要求高时调大，对速度要求高时调小</p>
            <p><strong>推荐范围：</strong>最小 1-5，最大 3-15</p>
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16, color: '#1890ff' }}>调整建议</h3>
          <div style={{ padding: 16, background: '#e6f7ff', borderRadius: 8 }}>
            <p><strong>初学者建议：</strong>保持默认参数，只在模型性能明显下降时进行调整</p>
            <p><strong>进阶用户建议：</strong>小幅度调整参数，观察效果后再进一步调整</p>
            <p><strong>专家建议：</strong>根据具体业务场景和数据特点进行针对性调整</p>
            <p><strong>注意：</strong>参数调整后需要观察一段时间，以确保模型性能稳定</p>
          </div>
        </div>
      </div>
    </Modal>
  );
};