// Utility functions for assignment module
import { message } from 'antd';
import { PersistPlan } from './types';
import { PLAN_STORAGE_KEY } from './constants';

const LAST_UPDATE_KEY = 'harvest_plans_last_update';

// Generate unique ID
export const generateId = (): string => {
    return `${Date.now()}${Math.floor(Math.random() * 100)}`;
};

// Get last update timestamp
export const getLastUpdateTime = (): number => {
    try {
        const time = localStorage.getItem(LAST_UPDATE_KEY);
        return time ? parseInt(time, 10) : 0;
    } catch (error) {
        console.error('读取最后更新时间失败:', error);
        return 0;
    }
};

// Set last update timestamp
export const setLastUpdateTime = (timestamp: number = Date.now()) => {
    try {
        localStorage.setItem(LAST_UPDATE_KEY, timestamp.toString());
    } catch (error) {
        console.error('保存最后更新时间失败:', error);
    }
};

// Get plans from local storage
export const getPersistPlans = (): PersistPlan[] => {
    try {
        const data = localStorage.getItem(PLAN_STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('读取规划数据失败:', error);
        return [];
    }
};

// Save plans to local storage
export const savePersistPlans = (plans: PersistPlan[]) => {
    try {
        localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(plans));
        setLastUpdateTime(Date.now());
        console.log('数据已保存到 localStorage，时间戳:', Date.now());
    } catch (error) {
        console.error('保存规划数据失败:', error);
        message.error('数据保存失败');
    }
};

// Convert data to CSV format
export const convertToCSV = (data: PersistPlan[], headers: any): string => {
    const headerRow = Object.values(headers).join(',');
    const csvRows = data.map((row) => {
        return Object.keys(headers)
            .map((key) => {
                let value = '';
                switch (key) {
                    case 'id':
                        value = row.taskId;
                        break;
                    case 'name':
                        value = row.taskName;
                        break;
                    case 'manager':
                        value = row.manager;
                        break;
                    case 'priority':
                        value = row.priority;
                        break;
                    case 'status':
                        value = row.taskStatus;
                        break;
                    case 'estimatedWeight':
                        value = row.estimatedOutput;
                        break;
                    case 'area':
                        value = row.harvestArea;
                        break;
                    case 'createTime':
                        value = row.createTime;
                        break;
                    case 'desc':
                        value = row.remark || '';
                        break;
                    case 'date':
                        value = row.date || row.createTime?.split(' ')[0] || '';
                        break;
                    case 'large':
                        value = row.inputData?.large ?? 0;
                        break;
                    case 'mid':
                        value = row.inputData?.mid ?? 0;
                        break;
                    case 'small':
                        value = row.inputData?.small ?? 0;
                        break;
                    case 'workers':
                        value = row.schemes?.recommended?.workers ?? 0;
                        break;
                    case 'drones':
                        value = row.schemes?.recommended?.drones ?? 0;
                        break;
                    case 'trucks':
                        value = row.schemes?.recommended?.trucks ?? 0;
                        break;
                    case 'boxes':
                        value = row.schemes?.recommended?.boxes ?? 0;
                        break;
                    case 'days':
                        value = row.schemes?.recommended?.days ?? 0;
                        break;
                    default:
                        value = '';
                }
                return `"${String(value).replace(/"/g, '""')}"`;
            })
            .join(',');
    });
    return [headerRow, ...csvRows].join('\n');
};

// Parse CSV text
export const parseCSV = (csvText: string): any[] => {
    const cleanText = csvText.replace(/\r\n/g, '\n').replace(/^\uFEFF/, '');
    const lines = cleanText.split('\n').filter((line) => line.trim());

    if (lines.length === 0) return [];

    const parseLine = (line: string): string[] => {
        const result: string[] = [];
        let inQuotes = false;
        let currentValue = '';

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"' && (i === 0 || line[i - 1] !== '"')) {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(currentValue.trim());
                currentValue = '';
            } else {
                currentValue += char;
            }
        }
        result.push(currentValue.trim());
        return result.map((val) => val.replace(/""/g, '"'));
    };

    const headers = parseLine(lines[0]).map((h) => h.replace(/"/g, '').trim());
    return lines.slice(1).map((line) => {
        const values = parseLine(line);
        const row: any = {};
        headers.forEach((h, i) => {
            row[h] = i < values.length ? values[i].replace(/"/g, '').trim() : '';
        });
        return row;
    });
};