import { useState, useMemo } from 'react';

interface Theme {
  background: string;
  cardBackground: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  shadow: string;
  accentColor: string;
  successColor: string;
  warningColor: string;
  errorColor: string;
}

export const useTheme = () => {
  const [darkMode, setDarkMode] = useState(false);

  const theme = useMemo(() => ({
    background: darkMode ? '#000000' : '#f0f2f5',
    cardBackground: darkMode ? '#141414' : '#ffffff',
    textPrimary: darkMode ? '#ffffff' : '#333333',
    textSecondary: darkMode ? '#a0a0a0' : '#666666',
    border: darkMode ? '#333333' : '#f0f0f0',
    shadow: darkMode ? '0 4px 16px rgba(0, 0, 0, 0.5)' : '0 4px 16px rgba(0, 0, 0, 0.08)',
    accentColor: darkMode ? '#1890ff' : '#1890ff', // 强调色保持不变
    successColor: darkMode ? '#52c41a' : '#52c41a',
    warningColor: darkMode ? '#faad14' : '#faad14',
    errorColor: darkMode ? '#ff4d4f' : '#cf1322',
  }), [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  return {
    darkMode,
    setDarkMode,
    toggleDarkMode,
    theme,
  };
};
