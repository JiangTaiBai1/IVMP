import { useState, useEffect, useCallback } from 'react';

export const useLearningCenter = () => {
  const [showLearningCenter, setShowLearningCenter] = useState(false);
  const [hasVisitedLearningCenter, setHasVisitedLearningCenter] = useState(false);
  const [learningCenterStartTime, setLearningCenterStartTime] = useState<number | null>(null);
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [canCloseLearningCenter, setCanCloseLearningCenter] = useState(false);

  // 学习中心打开/关闭逻辑
  const openLearningCenter = useCallback(() => {
    if (!hasVisitedLearningCenter) {
      setShowLearningCenter(true);
      setLearningCenterStartTime(Date.now());
      setHasScrolledToBottom(false);
      setCanCloseLearningCenter(false);
    }
  }, [hasVisitedLearningCenter]);

  const closeLearningCenter = useCallback(() => {
    if (canCloseLearningCenter) {
      setShowLearningCenter(false);
      setHasVisitedLearningCenter(true);
    }
  }, [canCloseLearningCenter]);

  // 检查是否可以关闭学习中心
  const checkCanClose = useCallback(() => {
    if (hasScrolledToBottom && learningCenterStartTime) {
      const elapsedTime = Date.now() - learningCenterStartTime;
      if (elapsedTime >= 10000) { // 10秒
        setCanCloseLearningCenter(true);
      }
    }
  }, [hasScrolledToBottom, learningCenterStartTime]);

  // 处理滚动到底部
  const handleScrollToBottom = useCallback(() => {
    setHasScrolledToBottom(true);
  }, []);

  // 定期检查是否可以关闭
  useEffect(() => {
    if (showLearningCenter) {
      const timer = setInterval(checkCanClose, 1000);
      return () => clearInterval(timer);
    }
  }, [showLearningCenter, checkCanClose]);

  return {
    showLearningCenter,
    hasVisitedLearningCenter,
    learningCenterStartTime,
    hasScrolledToBottom,
    canCloseLearningCenter,
    openLearningCenter,
    closeLearningCenter,
    handleScrollToBottom
  };
};