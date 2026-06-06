import React, { useMemo } from 'react';
import dayjs from 'dayjs';

interface GanttTask {
  id: string;
  name: string;
  date: string;
  startTime: string;
  endTime: string;
  plotName?: string;
  status?: string;
  remark?: string;
  operatorName?: string;
  operatorId?: string;
}

interface GanttChartProps {
  tasks: GanttTask[];
  height?: number;
}

const GanttChart: React.FC<GanttChartProps> = ({ tasks, height = 400 }) => {
  // 根据任务的实际时间范围计算日期范围
  const dateRange = useMemo(() => {
    if (tasks.length === 0) {
      const start = dayjs();
      const end = dayjs().add(6, 'day');
      const dates = [];
      for (let d = start; d.isBefore(end) || d.isSame(end, 'day'); d = d.add(1, 'day')) {
        dates.push({
          date: d.format('YYYY-MM-DD'),
          label: d.format('DD')
        });
      }
      return dates;
    }
    
    // 计算所有任务的最早开始日期和最晚结束日期
    let minDate = dayjs('9999-12-31');
    let maxDate = dayjs('1900-01-01');
    
    tasks.forEach(task => {
      // 解析任务的开始日期
      const taskStartDate = dayjs(task.date);
      minDate = minDate.isAfter(taskStartDate) ? taskStartDate : minDate;
      
      // 解析任务的结束时间
      // 检查结束时间是否包含日期部分
      let taskEndDate;
      if (task.endTime && task.endTime.includes('-')) {
        // 如果结束时间包含日期（如 2026-04-21 07:09:00）
        taskEndDate = dayjs(task.endTime);
      } else {
        // 如果结束时间只有时间部分（如 07:09:00）
        taskEndDate = dayjs(`${task.date} ${task.endTime}`);
        // 检查是否跨天
        const taskStart = dayjs(`${task.date} ${task.startTime}`);
        if (taskEndDate.isBefore(taskStart)) {
          taskEndDate = taskEndDate.add(1, 'day');
        }
      }
      
      maxDate = maxDate.isBefore(taskEndDate) ? taskEndDate : maxDate;
    });
    
    // 生成日期范围
    const dates = [];
    for (let d = minDate; d.isBefore(maxDate) || d.isSame(maxDate, 'day'); d = d.add(1, 'day')) {
      dates.push({
        date: d.format('YYYY-MM-DD'),
        label: d.format('DD')
      });
    }
    
    // 如果日期范围为空，使用默认范围（19-21号）
    if (dates.length === 0) {
      const defaultStart = dayjs('2026-04-19');
      const defaultEnd = dayjs('2026-04-21');
      for (let d = defaultStart; d.isBefore(defaultEnd) || d.isSame(defaultEnd, 'day'); d = d.add(1, 'day')) {
        dates.push({
          date: d.format('YYYY-MM-DD'),
          label: d.format('DD')
        });
      }
    }
    
    return dates;
  }, [tasks]);

  // 按操作员分组任务
  const tasksByOperator = useMemo(() => {
    const grouped: Record<string, GanttTask[]> = {};
    tasks.forEach(task => {
      const operatorKey = task.operatorName || task.operatorId || '未知操作员';
      if (!grouped[operatorKey]) {
        grouped[operatorKey] = [];
      }
      grouped[operatorKey].push(task);
    });
    return grouped;
  }, [tasks]);

  // 计算任务条位置和宽度（基于实际时间范围）
  const getTaskPosition = (task: GanttTask) => {
    if (dateRange.length === 0) {
      return { left: '0%', width: '10%' };
    }
    
    // 解析任务的开始时间
    let taskStart;
    if (task.startTime && task.startTime.includes('-')) {
      // 如果开始时间包含日期（如 2026-04-19 07:09:00）
      taskStart = dayjs(task.startTime);
    } else {
      // 如果开始时间只有时间部分（如 07:09:00）
      taskStart = dayjs(`${task.date} ${task.startTime}`);
    }
    
    // 解析任务的结束时间
    let taskEnd;
    if (task.endTime && task.endTime.includes('-')) {
      // 如果结束时间包含日期（如 2026-04-21 07:09:00）
      taskEnd = dayjs(task.endTime);
    } else {
      // 如果结束时间只有时间部分（如 07:09:00）
      taskEnd = dayjs(`${task.date} ${task.endTime}`);
      // 检查是否跨天
      if (taskEnd.isBefore(taskStart)) {
        taskEnd = taskEnd.add(1, 'day');
      }
    }
    
    const rangeStart = dayjs(dateRange[0].date).startOf('day');
    const rangeEnd = dayjs(dateRange[dateRange.length - 1].date).endOf('day');
    
    const totalDuration = rangeEnd.diff(rangeStart, 'minute');
    const taskStartMinutes = taskStart.diff(rangeStart, 'minute');
    const taskDuration = taskEnd.diff(taskStart, 'minute');
    
    if (totalDuration === 0) return { left: '0%', width: '10%' };
    
    const left = (taskStartMinutes / totalDuration) * 100;
    const width = (taskDuration / totalDuration) * 100;
    
    return {
      left: `${Math.max(0, left)}%`,
      width: `${Math.max(1, width)}%`
    };
  };

  // 根据操作员索引获取颜色（使用示例图片中的颜色）
  const getOperatorColor = (index: number) => {
    // 示例图片中的颜色方案
    const colors = ['#f87171', '#38bdf8', '#67e8f9', '#4ade80', '#fbbf24'];
    return colors[index % colors.length];
  };

  if (tasks.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', background: '#f8f9fa', borderRadius: '8px' }}>
        <p>暂无排班数据</p>
      </div>
    );
  }

  return (
    <div className="gantt-container" style={{ 
      height: height, 
      overflow: 'auto',
      background: '#fff',
      borderRadius: '12px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      border: '1px solid #e5e7eb'
    }}>
      <style>{`
        .gantt-container {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .gantt-title {
          text-align: center;
          font-size: 20px;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 24px;
          padding-top: 24px;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          padding-bottom: 16px;
          border-bottom: 1px solid #e5e7eb;
        }
        .gantt-main {
          display: flex;
          align-items: stretch;
        }
        .gantt-operators {
          width: 100px;
          min-width: 100px;
          background: #f8fafc;
          border-right: 1px solid #e5e7eb;
          display: flex;
          flex-direction: column;
          height: fit-content;
        }
        .gantt-operator-item {
          height: 50px;
          display: flex;
          align-items: center;
          padding-left: 16px;
          font-size: 14px;
          font-weight: 600;
          color: #374151;
          border-bottom: 1px solid #e5e7eb;
          transition: all 0.2s ease;
        }
        .gantt-operator-item:hover {
          background: #f1f5f9;
        }
        .gantt-chart-area {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-height: 0;
        }
        .gantt-timeline {
          flex: 1;
          position: relative;
        }
        .gantt-timeline-row {
          display: flex;
          height: 50px;
          border-bottom: 1px solid #e5e7eb;
          position: relative;
          transition: all 0.2s ease;
        }
        .gantt-timeline-row:hover {
          background: #f8fafc;
        }
        .gantt-day-cell {
          flex: 1;
          border-right: 1px solid #e5e7eb;
          height: 100%;
          position: relative;
        }
        .gantt-day-cell::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(90deg, rgba(0,0,0,0.02) 0%, rgba(0,0,0,0) 100%);
          pointer-events: none;
        }
        .gantt-task {
          position: absolute;
          top: 8px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .gantt-task:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
        }
        .gantt-date-axis {
          display: flex;
          border-top: 2px solid #e5e7eb;
          border-bottom: 1px solid #e5e7eb;
          background: #f8fafc;
        }
        .gantt-date-item {
          flex: 1;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 600;
          color: #6b7280;
          border-right: 1px solid #e5e7eb;
          transition: all 0.2s ease;
        }
        .gantt-date-item:hover {
          background: #f1f5f9;
        }
        .gantt-date-label {
          text-align: center;
          font-size: 14px;
          font-weight: 600;
          color: #6b7280;
          margin-top: 8px;
          margin-bottom: 16px;
        }
        @media (max-width: 768px) {
          .gantt-operators {
            width: 80px;
          }
          .gantt-operator-item {
            padding-left: 12px;
            font-size: 12px;
          }
        }
      `}</style>

      {/* 标题 */}
      <div className="gantt-title">
        排班甘特图
      </div>

      {/* 甘特图主体 */}
      <div className="gantt-main">
        {/* 操作员列表 */}
        <div className="gantt-operators">
          {Object.entries(tasksByOperator).map(([operatorName]) => (
            <div key={operatorName} className="gantt-operator-item">
              {operatorName}
            </div>
          ))}
          {/* 填充空白区域 */}
          <div style={{ flex: '1 1 auto' }} />
        </div>

        {/* 时间线区域 */}
        <div className="gantt-chart-area">
          {/* 时间线 */}
          <div className="gantt-timeline">
            {Object.entries(tasksByOperator).map(([operatorName, operatorTasks], operatorIndex) => {
              const operatorColor = getOperatorColor(operatorIndex);
              
              return (
                <div key={operatorName} className="gantt-timeline-row" style={{ position: 'relative' }}>
                  {/* 显示日期分隔线 */}
                  {dateRange.map((date, dateIndex) => (
                    <div key={date.date} className="gantt-day-cell" style={{ position: 'relative' }} />
                  ))}
                  
                  {/* 显示任务条 */}
                  {operatorTasks.map((task) => {
                    const position = getTaskPosition(task);
                    return (
                      <div
                        key={task.id}
                        className="gantt-task"
                        style={{
                          left: position.left,
                          width: position.width,
                          background: operatorColor,
                          position: 'absolute',
                          top: '8px',
                          height: '34px',
                          boxShadow: `0 4px 12px rgba(${parseInt(operatorColor.slice(1, 3), 16)}, ${parseInt(operatorColor.slice(3, 5), 16)}, ${parseInt(operatorColor.slice(5, 7), 16)}, 0.3)`
                        }}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* 日期轴 */}
          <div className="gantt-date-axis" style={{ display: 'flex' }}>
            {dateRange.length > 0 ? dateRange.map((date, index) => (
              <div key={date.date} className="gantt-date-item" style={{
                flex: 1,
                borderRight: index === dateRange.length - 1 ? 'none' : '1px solid #e5e7eb'
              }}>
                {date.label}
              </div>
            )) : (
              <>
                <div className="gantt-date-item" style={{ flex: 1 }}>19</div>
                <div className="gantt-date-item" style={{ flex: 1 }}>20</div>
                <div className="gantt-date-item" style={{ flex: 1 }}>21</div>
                <div className="gantt-date-item" style={{ flex: 1, borderRight: 'none' }}>22</div>
              </>
            )}
          </div>

          {/* 日期标签 */}
          <div className="gantt-date-label">
            日期 ({dayjs().format('M月')})
          </div>
        </div>
      </div>
    </div>
  );
};

export default GanttChart;
