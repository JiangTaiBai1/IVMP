// src/pages/financial/analysis.tsx
import React, { useState, useEffect, useRef } from "react";
import GlobalHeader from '@/components/GlobalHeader';
import {
  Card,
  Row,
  Col,
  Table,
  Button,
  Space,
  DatePicker,
  Select,
  Tag,
  message,
  Tabs,
  Descriptions,
  Divider,
  Alert,
  Progress,
  Popover,
  Switch,
  Slider,
  Calendar,
} from "antd";
import {
  RiseOutlined,
  FallOutlined,
  BarChartOutlined,
  PieChartOutlined,
  LineChartOutlined,
  FileTextOutlined,
  DownloadOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  TrophyOutlined,
  AlertOutlined,
  CalendarOutlined,
  TeamOutlined,
  ProductOutlined,
  ArrowUpOutlined,
  ThunderboltOutlined,
  BankOutlined,
} from "@ant-design/icons";
import * as echarts from 'echarts';
import 'echarts-liquidfill';
import dayjs from "dayjs";
import { financeApi } from '@/services/xm/financeApi';

const { RangePicker } = DatePicker;

// 模拟数据
const mockIncomeData = [
  { id: "1", date: "2024-03-01", type: "销售收入", amount: 125000, source: "苹果销售", status: "已入账" },
  { id: "2", date: "2024-03-02", type: "销售收入", amount: 85000, source: "橙子销售", status: "已入账" },
  { id: "3", date: "2024-03-03", type: "服务收入", amount: 15000, source: "分果服务", status: "已入账" },
  { id: "4", date: "2024-03-04", type: "销售收入", amount: 95000, source: "香蕉销售", status: "待入账" },
  { id: "5", date: "2024-03-05", type: "其他收入", amount: 5000, source: "运输收入", status: "已入账" },
];

const mockCostData = [
  { id: "1", date: "2024-03-01", type: "人工成本", amount: 35000, department: "采摘部", status: "已支付" },
  { id: "2", date: "2024-03-02", type: "材料成本", amount: 25000, department: "包装部", status: "已支付" },
  { id: "3", date: "2024-03-03", type: "运输成本", amount: 15000, department: "物流部", status: "已支付" },
  { id: "4", date: "2024-03-04", type: "人工成本", amount: 28000, department: "分果部", status: "待支付" },
  { id: "5", date: "2024-03-05", type: "其他成本", amount: 8000, department: "管理部", status: "已支付" },
];

const mockProfitData = [
  { month: "2024-01", income: 320000, cost: 210000, profit: 110000, profitRate: 34.4 },
  { month: "2024-02", income: 280000, cost: 195000, profit: 85000, profitRate: 30.4 },
  { month: "2024-03", income: 325000, cost: 220000, profit: 105000, profitRate: 32.3 },
];

// 部门盈亏数据
const mockDepartmentData = [
  { id: "1", name: "苹果采摘部", income: 125000, cost: 85000, profit: 40000, profitRate: 32 },
  { id: "2", name: "橙子采摘部", income: 85000, cost: 55000, profit: 30000, profitRate: 35.3 },
  { id: "3", name: "分果包装部", income: 50000, cost: 35000, profit: 15000, profitRate: 30 },
  { id: "4", name: "物流运输部", income: 35000, cost: 28000, profit: 7000, profitRate: 20 },
];

// 产品盈利矩阵数据
const mockProductData = [
  { id: "1", name: "苹果", sales: 5000, profitRate: 35, profit: 40000, category: "水果" },
  { id: "2", name: "橙子", sales: 3000, profitRate: 40, profit: 30000, category: "水果" },
  { id: "3", name: "香蕉", sales: 2000, profitRate: 25, profit: 15000, category: "水果" },
  { id: "4", name: "分果服务", sales: 500, profitRate: 60, profit: 10000, category: "服务" },
  { id: "5", name: "包装材料", sales: 1000, profitRate: 15, profit: 5000, category: "材料" },
];

// 财务健康评分数据
const mockHealthScore = {
  score: 85,
  change: 5,
  level: "优秀",
  advantages: ["收入增长稳健", "成本控制良好"],
  risks: ["人工成本上升过快", "利润率略有下降"],
  suggestions: ["优化采摘效率", "加强成本管控"],
  dimensions: [
    { name: "盈利能力", score: 28, max: 30 },
    { name: "成本控制", score: 22, max: 25 },
    { name: "现金流健康", score: 18, max: 20 },
    { name: "成长性", score: 12, max: 15 },
    { name: "风险抵御", score: 9, max: 10 },
  ],
};

// 异常预警数据
const mockAlerts = [
  { id: "1", type: "成本异常", message: "人工成本上升15%", level: "warning" },
  { id: "2", type: "对账提醒", message: "待对账记录：3条", level: "info" },
  { id: "3", type: "利润率异常", message: "利润率下降2%", level: "warning" },
];

// 热力图数据
const mockHeatmapData = [
  { day: "周一", income: 35000, cost: 25000, profit: 10000 },
  { day: "周二", income: 45000, cost: 30000, profit: 15000 },
  { day: "周三", income: 30000, cost: 22000, profit: 8000 },
  { day: "周四", income: 50000, cost: 32000, profit: 18000 },
  { day: "周五", income: 40000, cost: 28000, profit: 12000 },
  { day: "周六", income: 25000, cost: 18000, profit: 7000 },
  { day: "周日", income: 20000, cost: 15000, profit: 5000 },
];

// 现金流瀑布图数据
const mockWaterfallData = [
  { name: "总收入", value: 325000, type: "income" },
  { name: "人工成本", value: -63000, type: "cost" },
  { name: "材料成本", value: -25000, type: "cost" },
  { name: "运输成本", value: -15000, type: "cost" },
  { name: "其他成本", value: -8000, type: "cost" },
  { name: "净利润", value: 214000, type: "profit" },
];

// 未来30天预测数据
const mockForecastData = Array.from({ length: 30 }, (_, i) => {
  const date = dayjs().add(i, 'day').format('MM-DD');
  const baseIncome = 35000;
  const baseCost = 25000;
  const income = baseIncome + Math.random() * 10000;
  const cost = baseCost + Math.random() * 5000;
  return {
    date,
    income,
    cost,
    profit: income - cost,
  };
});

// 敏感性分析数据
const mockSensitivityData = [
  { factor: "人工成本", change: 10, profitImpact: -5 },
  { factor: "苹果价格", change: 10, profitImpact: 8 },
  { factor: "产量", change: -10, profitImpact: -12 },
  { factor: "运输成本", change: 10, profitImpact: -3 },
  { factor: "包装成本", change: 10, profitImpact: -2 },
];

// 现金流日历数据
const mockCashFlowCalendar = [
  { date: "2024-03-01", type: "income", amount: 125000, description: "苹果销售" },
  { date: "2024-03-02", type: "income", amount: 85000, description: "橙子销售" },
  { date: "2024-03-03", type: "expense", amount: 35000, description: "人工成本" },
  { date: "2024-03-04", type: "expense", amount: 25000, description: "材料成本" },
  { date: "2024-03-05", type: "income", amount: 15000, description: "分果服务" },
  { date: "2024-03-06", type: "expense", amount: 15000, description: "运输成本" },
  { date: "2024-03-07", type: "expense", amount: 8000, description: "其他成本" },
];

// 盈亏平衡点数据
const mockBreakEvenData = {
  currentSales: 5000,
  breakEvenPoint: 3500,
  salesToBreakEven: 0,
  progress: 142.9,
};

const FinancialAnalysisPage = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [incomeData, setIncomeData] = useState([]);
  const [costData, setCostData] = useState([]);
  const [profitData, setProfitData] = useState([]);
  const [departmentData, setDepartmentData] = useState([]);
  const [productData, setProductData] = useState([]);
  const [healthScore, setHealthScore] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [heatmapData, setHeatmapData] = useState([]);
  const [waterfallData, setWaterfallData] = useState([]);
  const [forecastData, setForecastData] = useState([]);
  const [cashFlowCalendar, setCashFlowCalendar] = useState([]);
  const [dateRange, setDateRange] = useState(null);
  const [viewMode, setViewMode] = useState("department"); // department or product
  const [sensitivityFactor, setSensitivityFactor] = useState(0);
  const [sensitivityChange, setSensitivityChange] = useState(10);
  const [loading, setLoading] = useState(true);

  // 图表ref
  const incomeChartRef = useRef(null);
  const costChartRef = useRef(null);
  const profitChartRef = useRef(null);
  const profitRateChartRef = useRef(null);
  const heatmapRef = useRef(null);
  const waterfallRef = useRef(null);
  const forecastRef = useRef(null);
  const productMatrixRef = useRef(null);

  // 计算统计数据
  const totalIncome = incomeData.reduce((sum, item) => sum + item.amount, 0);
  const totalCost = costData.reduce((sum, item) => sum + item.amount, 0);
  const totalProfit = totalIncome - totalCost;
  const profitRate = totalIncome > 0 ? ((totalProfit / totalIncome) * 100).toFixed(2) : 0;

  // 获取财务数据
  const fetchFinancialData = async () => {
    try {
      setLoading(true);
      
      // 获取收入数据
      const incomeResponse = await financeApi.getFinancialLedgerList({
        pageNum: 1,
        pageSize: 10,
        type: 'income'
      });
      setIncomeData(incomeResponse.data || []);

      // 获取成本数据
      const costResponse = await financeApi.getFinancialLedgerList({
        pageNum: 1,
        pageSize: 10,
        type: 'cost'
      });
      setCostData(costResponse.data || []);

      // 获取利润数据
      const profitResponse = await financeApi.getFinancialTrend({
        startDate: dayjs().subtract(3, 'month').format('YYYY-MM-DD'),
        endDate: dayjs().format('YYYY-MM-DD')
      });
      setProfitData(profitResponse.data || []);

      // 获取部门盈亏数据
      const deptResponse = await financeApi.getDepartmentProfit({
        startDate: dayjs().subtract(1, 'month').format('YYYY-MM-DD'),
        endDate: dayjs().format('YYYY-MM-DD')
      });
      setDepartmentData(deptResponse.data || []);

      // 获取产品盈利数据
      const productResponse = await financeApi.getProductProfit({
        startDate: dayjs().subtract(1, 'month').format('YYYY-MM-DD'),
        endDate: dayjs().format('YYYY-MM-DD')
      });
      setProductData(productResponse.data || []);

      // 获取财务健康评分
      const healthResponse = await financeApi.getFinancialHealthScore();
      setHealthScore(healthResponse.data || null);

      // 获取异常预警
      const alertsResponse = await financeApi.getFinancialAlerts();
      setAlerts(alertsResponse.data || []);

      // 获取热力图数据
      const heatmapResponse = await financeApi.getFinancialHeatmap();
      setHeatmapData(heatmapResponse.data || []);

      // 获取现金流瀑布图数据
      const waterfallResponse = await financeApi.getCashFlowWaterfall();
      setWaterfallData(waterfallResponse.data || []);

      // 获取未来预测数据
      const forecastResponse = await financeApi.getFinancialForecast({
        days: 30
      });
      setForecastData(forecastResponse.data || []);

      // 获取现金流日历数据
      const calendarResponse = await financeApi.getCashFlowCalendar({
        startDate: dayjs().startOf('month').format('YYYY-MM-DD'),
        endDate: dayjs().endOf('month').format('YYYY-MM-DD')
      });
      setCashFlowCalendar(calendarResponse.data || []);

    } catch (error) {
      console.error('获取财务数据失败:', error);
      message.error('获取财务数据失败');
    } finally {
      setLoading(false);
    }
  };

  // 初始化数据和图表
  useEffect(() => {
    fetchFinancialData();
  }, []);

  // 当数据更新时重新初始化图表
  useEffect(() => {
    if (!loading) {
      // 确保DOM元素存在后再初始化图表
      setTimeout(() => {
        initIncomeChart();
        initCostChart();
        initProfitChart();
        initProfitRateChart();
        initHeatmap();
        initWaterfall();
        initForecastChart();
      }, 100);
    }
  }, [loading, incomeData, costData, profitData, heatmapData, waterfallData, forecastData]);

  // 当viewMode切换时处理图表
  useEffect(() => {
    if (viewMode === 'product' && !loading) {
      // 确保DOM元素存在后再初始化图表
      setTimeout(() => {
        initProductMatrix();
      }, 100);
    } else {
      // 当切换到部门模式时，销毁产品矩阵图表
      if (productMatrixRef.current) {
        const chart = echarts.getInstanceByDom(productMatrixRef.current);
        if (chart) {
          chart.dispose();
        }
      }
    }
  }, [viewMode, loading, productData]);

  // 总收入仪表盘
  const initIncomeChart = () => {
    if (!incomeChartRef.current) return;
    const chart = echarts.init(incomeChartRef.current);
    const option = {
      series: [
        {
          type: 'gauge',
          startAngle: 180,
          endAngle: 0,
          center: ['50%', '75%'],
          radius: '90%',
          min: 0,
          max: 400000,
          splitNumber: 8,
          axisLine: {
            lineStyle: {
              width: 6,
              color: [
                [0.3, '#67e0e3'],
                [0.7, '#37a2da'],
                [1, '#6777ef']
              ]
            }
          },
          pointer: {
            icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
            length: '12%',
            width: 20,
            offsetCenter: [0, '-60%'],
            itemStyle: {
              color: 'inherit'
            }
          },
          axisTick: {
            length: 12,
            lineStyle: {
              color: 'inherit',
              width: 2
            }
          },
          splitLine: {
            length: 20,
            lineStyle: {
              color: 'inherit',
              width: 5
            }
          },
          axisLabel: {
            color: '#464646',
            fontSize: 12,
            distance: -60,
            formatter: function (value) {
              if (value === 0) {
                return '0';
              } else if (value === 400000) {
                return '40万';
              }
              return value / 10000 + '万';
            }
          },
          title: {
            offsetCenter: [0, '-10%'],
            fontSize: 14
          },
          detail: {
            fontSize: 28,
            offsetCenter: [0, '-35%'],
            valueAnimation: true,
            formatter: function (value) {
              return '￥' + (value / 10000).toFixed(2) + '万';
            },
            color: 'inherit'
          },
          data: [
            {
              value: totalIncome,
              name: '总收入'
            }
          ]
        }
      ]
    };
    chart.setOption(option);
  };

  // 总成本水位图
  const initCostChart = () => {
    if (!costChartRef.current) return;
    const chart = echarts.init(costChartRef.current);
    const option = {
      series: [
        {
          type: 'liquidFill',
          radius: '80%',
          data: [totalCost / 200000],
          label: {
            formatter: function () {
              return '￥' + (totalCost / 10000).toFixed(2) + '万';
            },
            fontSize: 24,
            color: '#fff'
          },
          color: [
            {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {
                  offset: 0,
                  color: '#ff7875'
                },
                {
                  offset: 1,
                  color: '#ff4d4f'
                }
              ]
            }
          ],
          outline: {
            show: true,
            borderDistance: 0,
            itemStyle: {
              borderColor: '#fff',
              borderWidth: 2,
              shadowBlur: 20,
              shadowColor: 'rgba(0, 0, 0, 0.25)'
            }
          }
        }
      ]
    };
    chart.setOption(option);
  };

  // 净利润温度计图
  const initProfitChart = () => {
    if (!profitChartRef.current) return;
    const chart = echarts.init(profitChartRef.current);
    const option = {
      series: [
        {
          type: 'bar',
          data: [
            {
              value: totalProfit,
              itemStyle: {
                color: totalProfit >= 0 ? '#52c41a' : '#ff4d4f'
              }
            }
          ],
          barWidth: '60%',
          barGap: 0,
          barCategoryGap: '20%',
          label: {
            show: true,
            position: 'top',
            formatter: function (params) {
              return '￥' + (params.value / 10000).toFixed(2) + '万';
            },
            fontSize: 16
          },
          coordinateSystem: 'cartesian2d',
          xAxisId: 'x',
          yAxisId: 'y'
        }
      ],
      xAxis: {
        id: 'x',
        type: 'category',
        data: ['净利润'],
        axisLabel: {
          show: true,
          fontSize: 14
        },
        axisTick: {
          show: false
        },
        axisLine: {
          show: false
        },
        splitLine: {
          show: false
        }
      },
      yAxis: {
        id: 'y',
        type: 'value',
        min: Math.min(0, totalProfit * 1.2),
        max: Math.max(0, totalProfit * 1.2),
        axisLabel: {
          formatter: function (value) {
            return (value / 10000).toFixed(0) + '万';
          }
        }
      }
    };
    chart.setOption(option);
  };

  // 利润率环形图
  const initProfitRateChart = () => {
    if (!profitRateChartRef.current) return;
    const chart = echarts.init(profitRateChartRef.current);
    const option = {
      series: [
        {
          type: 'gauge',
          startAngle: 90,
          endAngle: -270,
          min: 0,
          max: 100,
          splitNumber: 8,
          axisLine: {
            lineStyle: {
              width: 6,
              color: [
                [0.3, '#ff4d4f'],
                [0.7, '#faad14'],
                [1, '#52c41a']
              ]
            }
          },
          pointer: {
            icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
            length: '12%',
            width: 20,
            offsetCenter: [0, '-60%'],
            itemStyle: {
              color: 'inherit'
            }
          },
          axisTick: {
            length: 12,
            lineStyle: {
              color: 'inherit',
              width: 2
            }
          },
          splitLine: {
            length: 20,
            lineStyle: {
              color: 'inherit',
              width: 5
            }
          },
          axisLabel: {
            color: '#464646',
            fontSize: 12,
            distance: -30,
            formatter: function (value) {
              return value + '%';
            }
          },
          title: {
            offsetCenter: [0, '-10%'],
            fontSize: 14
          },
          detail: {
            fontSize: 28,
            offsetCenter: [0, '-35%'],
            valueAnimation: true,
            formatter: function (value) {
              return value + '%';
            },
            color: 'inherit'
          },
          data: [
            {
              value: parseFloat(profitRate),
              name: '利润率'
            }
          ]
        }
      ]
    };
    chart.setOption(option);
  };

  // 财务趋势热力图
  const initHeatmap = () => {
    if (!heatmapRef.current) return;
    const chart = echarts.init(heatmapRef.current);
    const data = [];
    const displayData = heatmapData.length > 0 ? heatmapData : [
      { day: "周一", income: 35000, cost: 25000, profit: 10000 },
      { day: "周二", income: 45000, cost: 30000, profit: 15000 },
      { day: "周三", income: 30000, cost: 22000, profit: 8000 },
      { day: "周四", income: 50000, cost: 32000, profit: 18000 },
      { day: "周五", income: 40000, cost: 28000, profit: 12000 },
      { day: "周六", income: 25000, cost: 18000, profit: 7000 },
      { day: "周日", income: 20000, cost: 15000, profit: 5000 },
    ];
    displayData.forEach((item, i) => {
      data.push([0, i, item.income]);
      data.push([1, i, item.cost]);
      data.push([2, i, item.profit]);
    });
    const option = {
      tooltip: {
        position: 'top'
      },
      grid: {
        height: '50%',
        top: '10%'
      },
      xAxis: {
        type: 'category',
        data: ['收入', '成本', '利润'],
        splitArea: {
          show: true
        }
      },
      yAxis: {
        type: 'category',
        data: displayData.map(item => item.day),
        splitArea: {
          show: true
        }
      },
      visualMap: {
        min: 0,
        max: 50000,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: '5%',
        inRange: {
          color: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffbf', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026']
        }
      },
      series: [
        {
          name: '金额',
          type: 'heatmap',
          data: data,
          label: {
            show: true,
            formatter: function (params) {
              return (params.value[2] / 10000).toFixed(1) + '万';
            }
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    };
    chart.setOption(option);
  };

  // 现金流瀑布图
  const initWaterfall = () => {
    if (!waterfallRef.current) return;
    const chart = echarts.init(waterfallRef.current);
    const displayData = waterfallData.length > 0 ? waterfallData : [
      { name: "总收入", value: 325000, type: "income" },
      { name: "人工成本", value: -63000, type: "cost" },
      { name: "材料成本", value: -25000, type: "cost" },
      { name: "运输成本", value: -15000, type: "cost" },
      { name: "其他成本", value: -8000, type: "cost" },
      { name: "净利润", value: 214000, type: "profit" },
    ];
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      legend: {
        data: ['金额']
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: displayData.map(item => item.name)
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: function (value) {
            return (value / 10000).toFixed(0) + '万';
          }
        }
      },
      series: [
        {
          name: '金额',
          type: 'bar',
          data: displayData.map(item => ({
            value: item.value,
            itemStyle: {
              color: item.type === 'income' ? '#52c41a' : item.type === 'cost' ? '#ff4d4f' : '#1890ff'
            }
          })),
          label: {
            show: true,
            position: 'top',
            formatter: function (params) {
              return (params.value / 10000).toFixed(1) + '万';
            }
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    };
    chart.setOption(option);
  };

  // 未来30天预测图
  const initForecastChart = () => {
    if (!forecastRef.current) return;
    const chart = echarts.init(forecastRef.current);
    const displayData = forecastData.length > 0 ? forecastData : Array.from({ length: 30 }, (_, i) => {
      const date = dayjs().add(i, 'day').format('MM-DD');
      const baseIncome = 35000;
      const baseCost = 25000;
      const income = baseIncome + Math.random() * 10000;
      const cost = baseCost + Math.random() * 5000;
      return {
        date,
        income,
        cost,
        profit: income - cost,
      };
    });
    const option = {
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['收入', '成本', '利润']
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: displayData.map(item => item.date)
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: function (value) {
            return (value / 10000).toFixed(0) + '万';
          }
        }
      },
      series: [
        {
          name: '收入',
          type: 'line',
          data: displayData.map(item => item.income),
          smooth: true,
          lineStyle: {
            width: 2,
            color: '#52c41a'
          }
        },
        {
          name: '成本',
          type: 'line',
          data: displayData.map(item => item.cost),
          smooth: true,
          lineStyle: {
            width: 2,
            color: '#ff4d4f'
          }
        },
        {
          name: '利润',
          type: 'line',
          data: displayData.map(item => item.profit),
          smooth: true,
          lineStyle: {
            width: 2,
            color: '#1890ff'
          }
        }
      ]
    };
    chart.setOption(option);
  };

  // 产品盈利矩阵
  const initProductMatrix = () => {
    if (!productMatrixRef.current) return;
    const chart = echarts.init(productMatrixRef.current);

    // 使用API获取的产品数据或默认数据
    const displayData = productData.length > 0 ? productData : [
      { id: "1", name: "苹果", sales: 5000, profitRate: 35, profit: 40000, category: "水果" },
      { id: "2", name: "橙子", sales: 3000, profitRate: 40, profit: 30000, category: "水果" },
      { id: "3", name: "香蕉", sales: 2000, profitRate: 25, profit: 15000, category: "水果" },
      { id: "4", name: "分果服务", sales: 500, profitRate: 60, profit: 10000, category: "服务" },
      { id: "5", name: "包装材料", sales: 1000, profitRate: 15, profit: 5000, category: "材料" },
      { id: "6", name: "梨", sales: 1500, profitRate: 30, profit: 12000, category: "水果" },
      { id: "7", name: "葡萄", sales: 800, profitRate: 45, profit: 9000, category: "水果" },
      { id: "8", name: "物流服务", sales: 300, profitRate: 55, profit: 8000, category: "服务" },
      { id: "9", name: "包装设计", sales: 200, profitRate: 65, profit: 6000, category: "服务" },
      { id: "10", name: "保鲜材料", sales: 1200, profitRate: 20, profit: 6000, category: "材料" },
      { id: "11", name: "运输包装", sales: 900, profitRate: 18, profit: 4500, category: "材料" }
    ];

    const option = {
      title: {
        text: '产品盈利矩阵分析',
        subtext: '基于销量、利润率和利润的三维分析',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold'
        }
      },
      tooltip: {
        trigger: 'item',
        formatter: function (params) {
          return params.name + '<br/>销量: ' + params.value[0] + '<br/>利润率: ' + params.value[1] + '%<br/>利润: ' + (params.value[2] / 10000).toFixed(1) + '万';
        },
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        textStyle: {
          color: '#fff'
        },
        borderColor: '#333',
        borderWidth: 1
      },
      legend: {
        data: ['水果', '服务', '材料'],
        orient: 'horizontal',
        bottom: '0%',
        left: 'center'
      },
      grid: {
        left: '10%',
        right: '10%',
        top: '15%',
        bottom: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'value',
        name: '销量',
        nameLocation: 'middle',
        nameGap: 30,
        nameTextStyle: {
          fontSize: 14,
          fontWeight: 'bold'
        },
        axisLabel: {
          formatter: '{value}'
        },
        splitLine: {
          lineStyle: {
            type: 'dashed',
            color: '#e0e0e0'
          }
        }
      },
      yAxis: {
        type: 'value',
        name: '利润率(%)',
        nameLocation: 'middle',
        nameGap: 50,
        nameTextStyle: {
          fontSize: 14,
          fontWeight: 'bold'
        },
        axisLabel: {
          formatter: '{value}%'
        },
        splitLine: {
          lineStyle: {
            type: 'dashed',
            color: '#e0e0e0'
          }
        }
      },
      series: [
        {
          name: '水果',
          type: 'scatter',
          data: displayData.filter(item => item.category === '水果').map(item => [item.sales, item.profitRate, item.profit, item.name]),
          symbolSize: function (data) {
            return Math.sqrt(data[2]) / 10;
          },
          itemStyle: {
            color: '#52c41a',
            opacity: 0.8
          },
          label: {
            show: true,
            formatter: function (params) {
              return params.data[3];
            },
            fontSize: 12,
            position: 'top'
          },
          emphasis: {
            itemStyle: {
              opacity: 1,
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        },
        {
          name: '服务',
          type: 'scatter',
          data: displayData.filter(item => item.category === '服务').map(item => [item.sales, item.profitRate, item.profit, item.name]),
          symbolSize: function (data) {
            return Math.sqrt(data[2]) / 10;
          },
          itemStyle: {
            color: '#1890ff',
            opacity: 0.8
          },
          label: {
            show: true,
            formatter: function (params) {
              return params.data[3];
            },
            fontSize: 12,
            position: 'top'
          },
          emphasis: {
            itemStyle: {
              opacity: 1,
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        },
        {
          name: '材料',
          type: 'scatter',
          data: displayData.filter(item => item.category === '材料').map(item => [item.sales, item.profitRate, item.profit, item.name]),
          symbolSize: function (data) {
            return Math.sqrt(data[2]) / 10;
          },
          itemStyle: {
            color: '#faad14',
            opacity: 0.8
          },
          label: {
            show: true,
            formatter: function (params) {
              return params.data[3];
            },
            fontSize: 12,
            position: 'top'
          },
          emphasis: {
            itemStyle: {
              opacity: 1,
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }
      ]
    };
    chart.setOption(option);
  };

  const incomeColumns = [
    { title: "日期", dataIndex: "date", key: "date" },
    { title: "收入类型", dataIndex: "type", key: "type" },
    { title: "金额", dataIndex: "amount", key: "amount", render: (amount) => `￥${amount.toLocaleString()}` },
    { title: "来源", dataIndex: "source", key: "source" },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={status === "已入账" ? "green" : "orange"}>{status}</Tag>
      )
    },
  ];

  const costColumns = [
    { title: "日期", dataIndex: "date", key: "date" },
    { title: "成本类型", dataIndex: "type", key: "type" },
    { title: "金额", dataIndex: "amount", key: "amount", render: (amount) => `￥${amount.toLocaleString()}` },
    { title: "部门", dataIndex: "department", key: "department" },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={status === "已支付" ? "green" : "orange"}>{status}</Tag>
      )
    },
  ];

  const profitColumns = [
    { title: "月份", dataIndex: "month", key: "month" },
    { title: "收入", dataIndex: "income", key: "income", render: (income) => `￥${income.toLocaleString()}` },
    { title: "成本", dataIndex: "cost", key: "cost", render: (cost) => `￥${cost.toLocaleString()}` },
    { title: "利润", dataIndex: "profit", key: "profit", render: (profit) => `￥${profit.toLocaleString()}` },
    {
      title: "利润率",
      dataIndex: "profitRate",
      key: "profitRate",
      render: (rate) => (
        <Progress
          percent={rate}
          size="small"
          status="active"
          strokeColor={rate > 30 ? "#52c41a" : rate > 20 ? "#faad14" : "#f5222d"}
        />
      )
    },
  ];

  // 导出报表
  const handleExport = () => {
    message.success("报表导出成功");
  };



  // 现金流日历自定义日期单元格
  const dateCellRender = (date) => {
    const dateStr = date.format('YYYY-MM-DD');
    const displayCalendar = cashFlowCalendar.length > 0 ? cashFlowCalendar : [
      { date: "2024-03-01", type: "income", amount: 125000, description: "苹果销售" },
      { date: "2024-03-02", type: "income", amount: 85000, description: "橙子销售" },
      { date: "2024-03-03", type: "expense", amount: 35000, description: "人工成本" },
      { date: "2024-03-04", type: "expense", amount: 25000, description: "材料成本" },
      { date: "2024-03-05", type: "income", amount: 15000, description: "分果服务" },
      { date: "2024-03-06", type: "expense", amount: 15000, description: "运输成本" },
      { date: "2024-03-07", type: "expense", amount: 8000, description: "其他成本" },
    ];
    const cashFlowItem = displayCalendar.find(item => item.date === dateStr);
    if (cashFlowItem) {
      return (
        <div style={{
          padding: '8px',
          textAlign: 'center',
          backgroundColor: cashFlowItem.type === 'income' ? '#f6ffed' : '#fff2f0',
          borderRadius: '4px'
        }}>
          <div style={{ fontSize: '12px', fontWeight: 'bold' }}>
            {cashFlowItem.amount.toLocaleString()}
          </div>
          <div style={{ fontSize: '10px', color: '#666' }}>
            {cashFlowItem.description}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div>
      <GlobalHeader />
      <Card
        title={
          <Space>
            <BarChartOutlined />
            财务盈亏分析
          </Space>
        }
        extra={
          <Space>
            <RangePicker onChange={setDateRange} />
            <Button type="primary" icon={<DownloadOutlined />} onClick={handleExport}>
              导出报表
            </Button>
          </Space>
        }
        bordered={false}
      >
        {/* 3D财务健康仪表盘 */}
        <Row gutter={24} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card hoverable>
              <div ref={incomeChartRef} style={{ height: 300 }} />
              <Popover content="收入构成：销售收入30.5万，服务收入1.5万，其他收入0.5万">
                <div style={{ textAlign: 'center', marginTop: 8 }}>点击查看收入构成</div>
              </Popover>
            </Card>
          </Col>
          <Col span={6}>
            <Card hoverable>
              <div ref={costChartRef} style={{ height: 300 }} />
              <Popover content="成本构成：人工成本6.3万，材料成本2.5万，运输成本1.5万，其他成本0.8万">
                <div style={{ textAlign: 'center', marginTop: 8 }}>点击查看成本构成</div>
              </Popover>
            </Card>
          </Col>
          <Col span={6}>
            <Card hoverable>
              <div ref={profitChartRef} style={{ height: 300 }} />
              <Popover content="净利润：总收入 - 总成本 = 32.5万 - 11.1万 = 21.4万">
                <div style={{ textAlign: 'center', marginTop: 8 }}>点击查看利润构成</div>
              </Popover>
            </Card>
          </Col>
          <Col span={6}>
            <Card hoverable>
              <div ref={profitRateChartRef} style={{ height: 300 }} />
              <Popover content="利润率：净利润 / 总收入 × 100% = 21.4万 / 32.5万 × 100% = 65.8%">
                <div style={{ textAlign: 'center', marginTop: 8 }}>点击查看利润率计算</div>
              </Popover>
            </Card>
          </Col>
        </Row>

        <Card title="财务趋势热力图" style={{ marginBottom: 24 }}>
          <div ref={heatmapRef} style={{ height: 400 }} />
        </Card>

        {/* 现金流瀑布图 */}
        <Card title="现金流瀑布图" style={{ marginBottom: 24 }}>
          <div ref={waterfallRef} style={{ height: 400 }} />
        </Card>

        <Row gutter={24} style={{ marginBottom: 24 }}>
          {/* Tabs区域 */}
          <Col span={16}>
            <Card title="财务分析">
              <Tabs activeKey={activeTab} onChange={setActiveTab}>
                {/* 总览 */}
                <Tabs.TabPane
                  tab={
                    <Space>
                      <PieChartOutlined />
                      总览
                    </Space>
                  }
                  key="overview"
                >
                  <Row gutter={24}>
                    <Col span={12}>
                      <Card title="收入构成">
                        <div style={{ padding: 20 }}>
                          {[
                            { name: "销售收入", value: 305000, color: "#1890ff" },
                            { name: "服务收入", value: 15000, color: "#52c41a" },
                            { name: "其他收入", value: 5000, color: "#faad14" },
                          ].map((item, index) => (
                            <div key={index} style={{ marginBottom: 12 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                <span>{item.name}</span>
                                <span>￥{item.value.toLocaleString()}</span>
                              </div>
                              <Progress
                                percent={(item.value / totalIncome) * 100}
                                status="active"
                                strokeColor={item.color}
                              />
                            </div>
                          ))}
                        </div>
                      </Card>
                    </Col>
                    <Col span={12}>
                      <Card title="成本构成">
                        <div style={{ padding: 20 }}>
                          {[
                            { name: "人工成本", value: 63000, color: "#ff4d4f" },
                            { name: "材料成本", value: 25000, color: "#faad14" },
                            { name: "运输成本", value: 15000, color: "#722ed1" },
                            { name: "其他成本", value: 8000, color: "#13c2c2" },
                          ].map((item, index) => (
                            <div key={index} style={{ marginBottom: 12 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                <span>{item.name}</span>
                                <span>￥{item.value.toLocaleString()}</span>
                              </div>
                              <Progress
                                percent={(item.value / totalCost) * 100}
                                status="active"
                              />
                            </div>
                          ))}
                        </div>
                      </Card>
                    </Col>
                  </Row>
                </Tabs.TabPane>
              </Tabs>
            </Card>
          </Col>

          {/* 右侧智能财务诊断 */}
          <Col span={8}>
            {/* AI财务健康评分 */}
            <Card title="AI财务健康评分" style={{ marginBottom: 16, background: '#f5f5f5' }}>
              <div style={{ textAlign: 'center', marginBottom: 16 }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#52c41a' }}>
                  {mockHealthScore.score}分
                </div>
                <div style={{ fontSize: '16px', color: '#666', marginBottom: 8 }}>
                  {mockHealthScore.level}
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <ArrowUpOutlined style={{ color: '#52c41a' }} />
                  <span style={{ marginLeft: 4, color: '#52c41a' }}>较上月↑{mockHealthScore.change}分</span>
                </div>
              </div>
              <Divider />
              <div style={{ marginBottom: 12 }}>
                <h4 style={{ marginBottom: 8 }}>优势：</h4>
                {mockHealthScore.advantages.map((item, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
                    <CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 12 }}>
                <h4 style={{ marginBottom: 8 }}>风险：</h4>
                {mockHealthScore.risks.map((item, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
                    <WarningOutlined style={{ color: '#faad14', marginRight: 8 }} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <div>
                <h4 style={{ marginBottom: 8 }}>建议：</h4>
                {mockHealthScore.suggestions.map((item, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
                    <ThunderboltOutlined style={{ color: '#1890ff', marginRight: 8 }} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </Card>


          </Col>
        </Row>

        {/* 底部：部门盈亏排行 / 产品盈利矩阵 */}
        <Card title="特色数据视图">
          <div style={{ marginBottom: 16 }}>
            <Space>
              <Button
                type={viewMode === 'department' ? 'primary' : 'default'}
                onClick={() => setViewMode('department')}
                icon={<TeamOutlined />}
              >
                部门盈亏排行
              </Button>
              <Button
                type={viewMode === 'product' ? 'primary' : 'default'}
                onClick={() => setViewMode('product')}
                icon={<ProductOutlined />}
              >
                产品盈利矩阵
              </Button>
            </Space>
          </div>

          {viewMode === 'department' ? (
            <div>
              <Table
                columns={[
                  {
                    title: "部门", dataIndex: "name", key: "name", render: (name, record, index) => (
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        {record.profit === Math.max(...mockDepartmentData.map(d => d.profit)) && (
                          <TrophyOutlined style={{ color: '#faad14', marginRight: 8 }} />
                        )}
                        {name}
                      </div>
                    )
                  },
                  { title: "收入", dataIndex: "income", key: "income", render: (income) => `￥${income.toLocaleString()}` },
                  { title: "成本", dataIndex: "cost", key: "cost", render: (cost) => `￥${cost.toLocaleString()}` },
                  {
                    title: "利润", dataIndex: "profit", key: "profit", render: (profit) => (
                      <span style={{ color: profit < 10000 ? '#ff4d4f' : '#52c41a' }}>
                        ￥{profit.toLocaleString()}
                        {profit < 10000 && ' ⚠亏损风险'}
                      </span>
                    )
                  },
                  { title: "利润率", dataIndex: "profitRate", key: "profitRate", render: (rate) => `${rate}%` },
                ]}
                dataSource={mockDepartmentData}
                rowKey="id"
              />
            </div>
          ) : (
            <div ref={productMatrixRef} style={{ height: 400 }} />
          )}
        </Card>
      </Card>
    </div>
  );
};

export default FinancialAnalysisPage;