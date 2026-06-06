import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

const LineChart = ({ data = { months: [], values: [] } }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  // 简单的线性回归预测函数
  const predictTrend = (values, months, predictMonths = 3) => {
    const n = values.length;
    if (n < 2) return { predictedValues: [], predictedMonths: [] };

    // 计算斜率和截距
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += values[i];
      sumXY += i * values[i];
      sumX2 += i * i;
    }

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // 预测未来值
    const predictedValues = [];
    const predictedMonths = [];

    // 生成预测的月份标签
    const lastMonth = months[months.length - 1];
    const lastMonthNum = parseInt(lastMonth.replace('月', ''));
    
    for (let i = 1; i <= predictMonths; i++) {
      const nextMonthNum = (lastMonthNum + i - 1) % 12 + 1;
      predictedMonths.push(`${nextMonthNum}月`);
      predictedValues.push(slope * (n + i - 1) + intercept);
    }

    return { predictedValues, predictedMonths };
  };

  useEffect(() => {
    if (chartRef.current) {
      // Initialize chart
      chartInstance.current = echarts.init(chartRef.current);

      // 生成预测数据
      const { predictedValues, predictedMonths } = predictTrend(data.values, data.months);
      const allMonths = [...data.months, ...predictedMonths];

      // Chart configuration
      const option = {
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['历史数据', '预测数据'],
          textStyle: {
            color: 'rgba(255, 255, 255, 0.7)'
          },
          bottom: '0%'
        },
        grid: {
          left: '3%',
          right: '4%',
          bottom: '15%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: allMonths,
          axisLine: {
            lineStyle: {
              color: 'rgba(255, 255, 255, 0.3)'
            }
          },
          axisLabel: {
            color: 'rgba(255, 255, 255, 0.7)'
          },
          axisTick: {
            show: false
          }
        },
        yAxis: {
          type: 'value',
          axisLine: {
            show: false
          },
          axisLabel: {
            color: 'rgba(255, 255, 255, 0.7)'
          },
          axisTick: {
            show: false
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          }
        },
        series: [
          {
            name: '历史数据',
            type: 'line',
            stack: 'Total',
            data: data.values,
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {
                  offset: 0,
                  color: 'rgba(79, 172, 254, 0.5)'
                },
                {
                  offset: 1,
                  color: 'rgba(79, 172, 254, 0.1)'
                }
              ])
            },
            lineStyle: {
              color: '#4facfe',
              width: 3
            },
            itemStyle: {
              color: '#4facfe',
              shadowColor: 'rgba(79, 172, 254, 0.5)',
              shadowBlur: 10
            },
            symbol: 'circle',
            symbolSize: 8,
            animationDelay: function (idx) {
              return idx * 100;
            },
            animationEasing: 'elasticOut'
          },
          {
            name: '预测数据',
            type: 'line',
            data: [...Array(data.values.length).fill(null), ...predictedValues],
            lineStyle: {
              color: '#00f2fe',
              width: 3,
              type: 'dashed'
            },
            itemStyle: {
              color: '#00f2fe',
              shadowColor: 'rgba(0, 242, 254, 0.5)',
              shadowBlur: 10
            },
            symbol: 'circle',
            symbolSize: 8,
            animationDelay: function (idx) {
              return idx * 100;
            },
            animationEasing: 'elasticOut'
          }
        ],
        animationDuration: 1500
      };

      // Set chart option
      chartInstance.current.setOption(option);

      // Handle resize
      const handleResize = () => {
        chartInstance.current?.resize();
      };

      window.addEventListener('resize', handleResize);

      // Cleanup
      return () => {
        window.removeEventListener('resize', handleResize);
        chartInstance.current?.dispose();
      };
    }
  }, [data]);

  return (
    <div ref={chartRef} style={{ width: '100%', height: '300px' }} />
  );
};

export default LineChart;