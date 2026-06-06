// 导出工具函数
import * as XLSX from 'xlsx';

/**
 * 导出数据为Excel格式
 * @param data 要导出的数据
 * @param fileName 文件名
 * @param format 导出格式
 * @param options 其他选项
 */
export const exportData = (
  data: any[], 
  fileName: string = 'export', 
  format: 'excel' | 'csv' | 'pdf' = 'excel',
  options: { sheetName?: string } = {}
) => {
  const sheetName = options.sheetName || '数据';
  
  switch (format) {
    case 'excel':
      exportToExcel(data, fileName, sheetName);
      break;
    case 'csv':
      exportToCSV(data, fileName);
      break;
    case 'pdf':
      exportToPDF(data, fileName);
      break;
    default:
      exportToExcel(data, fileName, sheetName);
  }
};

/**
 * 导出数据为Excel格式
 * @param data 要导出的数据
 * @param fileName 文件名
 * @param sheetName 工作表名称
 */
const exportToExcel = (data: any[], fileName: string, sheetName: string) => {
  try {
    // 创建工作簿
    const wb = XLSX.utils.book_new();
    // 创建工作表
    const ws = XLSX.utils.json_to_sheet(data);
    // 将工作表添加到工作簿
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    // 导出文件
    XLSX.writeFile(wb, `${fileName}.xlsx`);
  } catch (error) {
    console.error('导出Excel失败:', error);
    throw error;
  }
};

/**
 * 导出数据为PDF格式
 * @param data 要导出的数据
 * @param fileName 文件名
 */
const exportToPDF = (data: any[], fileName: string) => {
  try {
    // 生成HTML表格
    const table = generateHTMLTable(data, fileName);
    
    // 创建一个新窗口
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('无法打开打印窗口，请检查浏览器设置');
    }
    
    // 写入HTML内容
    printWindow.document.write(table);
    printWindow.document.close();
    
    // 等待窗口加载完成后执行打印
    printWindow.onload = function() {
      printWindow.print();
      // 打印完成后关闭窗口
      setTimeout(() => {
        printWindow.close();
      }, 1000);
    };
  } catch (error) {
    console.error('导出PDF失败:', error);
    throw error;
  }
};

/**
 * 导出数据为CSV格式
 * @param data 要导出的数据
 * @param fileName 文件名
 */
const exportToCSV = (data: any[], fileName: string) => {
  try {
    if (data.length === 0) return;
    
    // 获取所有字段名
    const headers = Object.keys(data[0]);
    // 生成CSV头部
    const csvHeader = headers.join(',');
    // 生成CSV内容
    const csvRows = data.map(row => {
      return headers.map(header => {
        const value = row[header];
        // 处理包含逗号或引号的值
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      }).join(',');
    });
    // 组合CSV
    const csvContent = [csvHeader, ...csvRows].join('\n');
    // 创建Blob并下载
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('导出CSV失败:', error);
    throw error;
  }
};

/**
 * 生成HTML表格
 * @param data 数据
 * @param title 标题
 * @returns HTML字符串
 */
const generateHTMLTable = (data: any[], title: string = '导出数据'): string => {
  if (data.length === 0) return '<table></table>';
  
  const headers = Object.keys(data[0]);
  
  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${title}</title>
      <style>
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        h1 { text-align: center; color: #333; }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      <table>
        <thead>
          <tr>
  `;
  
  // 添加表头
  headers.forEach(header => {
    html += `<th>${header}</th>`;
  });
  
  html += `
          </tr>
        </thead>
        <tbody>
  `;
  
  // 添加数据行
  data.forEach(row => {
    html += '<tr>';
    headers.forEach(header => {
      html += `<td>${row[header] || '-'}</td>`;
    });
    html += '</tr>';
  });
  
  html += `
        </tbody>
      </table>
    </body>
    </html>
  `;
  
  return html;
};