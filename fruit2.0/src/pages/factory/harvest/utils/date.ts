export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '';

  try {
    let date: Date;
    if (dateStr.includes('T')) {
      date = new Date(dateStr);
    } else if (dateStr.includes('-') && !dateStr.includes('/')) {
      date = new Date(dateStr.replace(/-/g, '/'));
    } else {
      date = new Date(dateStr);
    }

    if (!isNaN(date.getTime())) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  } catch (e) {
    console.warn('时间格式化失败:', dateStr);
  }

  return dateStr;
};

export const formatCurrency = (amount: number): string => {
  return amount.toLocaleString('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

export const calculateDays = (dateRange: [any, any] | null): number => {
  if (!dateRange || !dateRange[0] || !dateRange[1]) {
    return 5;
  }
  return dayjs(dateRange[1]).diff(dayjs(dateRange[0]), 'day') + 1;
};

export const getStartDate = (dateRange: [any, any] | null): string => {
  if (!dateRange || !dateRange[0]) {
    return dayjs().format('YYYY-MM-DD');
  }
  return dayjs(dateRange[0]).format('YYYY-MM-DD');
};

import dayjs from 'dayjs';