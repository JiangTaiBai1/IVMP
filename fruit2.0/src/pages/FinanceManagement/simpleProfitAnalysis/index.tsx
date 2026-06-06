
import React, { useState, useMemo, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  DatePicker,
  Select,
  Button,
  Table,
  Tag,
  Space,
  Typography,
  Divider,
  Alert,
  message,
  Spin,
  Empty
} from 'antd';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  PieChartOutlined,
  CalendarOutlined,
  ReloadOutlined,
  WalletOutlined,
  RiseOutlined,
  DollarOutlined,
  DownloadOutlined,
  LinkOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import ReactECharts from 'echarts-for-react';
import { exportData } from '@/utils/exportUtils';
import { financeApi } from '@/services/xm/financeApi';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Title, Text, Paragraph } = Typography;

// 收支记录数据接口（与records页面一致）
interface FinanceRecord {
  entryId: string;
  entryType: 'INCOME' | 'EXPENSE';
  category: string;
  amount: number;
  entryDate: string;
  bizDate?: string;
  operatorName?: string;
  relatedTaskName?: string;
  description?: string;
  remark?: string;
  source?: 'AUTO' | 'MANUAL';
  status: 'normal' | 'deleted';
  createTime?: string;
}

// 月度盈亏汇总接口
interface MonthlyProfit {
  month: string;
  year: number;
  monthNum: number;
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  profitRate: number;
  incomeCount: number;
  expenseCount: number;
  incomeByCategory: Record<string, number>;
  expenseByCategory: Record<string, number>;
}

// 汇总统计接口
interface SummaryData {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
  profitRate: number;
  incomeCount: number;
  expenseCount: number;
}



const SimpleProfitAnalysis: React.FC = () => {
  // 状态管理
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(dayjs().year());
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 本地数据状态 - 从API获取的真实数据
  const [records, setRecords] = useState<FinanceRecord[]>([]);

  // 加载财务记录（与records页面相同的API调用）
  const loadRecords = async (params?: any) => {
    setLoading(true);
    try {
      const response = await financeApi.getLedgerList(params || {
        pageNum: 1,
        pageSize: 100
      });
      console.log('财务记录API响应:', response);
      // 响应拦截器将 data.rows 映射为 list
      if (response && response.list) {
        // 字段映射，确保与前端组件使用的字段一致
        const mappedRecords = response.list.map((record: any) => ({
          ...record,
          entryDate: record.bizDate, // API返回bizDate，前端使用entryDate
          operatorName: record.createUserId, // API返回createUserId，前端使用operatorName
          relatedTaskName: record.relatedTaskId, // API返回relatedTaskId，前端使用relatedTaskName
          description: record.remark, // API返回remark，前端使用description
          status: 'normal', // 默认状态
          source: 'MANUAL' // 默认来源
        }));
        setRecords(mappedRecords);
      } else {
        console.warn('API响应格式不符合预期:', response);
        setRecords([]);
      }
    } catch (error) {
      console.error('加载财务记录失败:', error);
      message.error('加载财务记录失败');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  // 初始加载数据
  useEffect(() => {
    loadRecords();
  }, []);

  // 处理刷新数据
  const handleRefresh = () => {
    loadRecords();
  };

  // 过滤后的记录数据
  const filteredRecords = useMemo(() => {
    let result = [...records];

    // 按日期范围过滤
    if (dateRange && dateRange[0] && dateRange[1]) {
      result = result.filter(record => {
        const recordDate = dayjs(record.entryDate);
        return recordDate.isAfter(dateRange[0]!.subtract(1, 'day')) && 
               recordDate.isBefore(dateRange[1]!.add(1, 'day'));
      });
    }
    // 按年份过滤
    else if (selectedYear) {
      result = result.filter(record => {
        const recordYear = dayjs(record.entryDate).year();
        return recordYear === selectedYear;
      });
      // 按月份过滤
      if (selectedMonth) {
        result = result.filter(record => {
          const recordMonth = dayjs(record.entryDate).month() + 1;
          return recordMonth === selectedMonth;
        });
      }
    }

    // 按类别过滤
    if (categoryFilter) {
      result = result.filter(record => record.category === categoryFilter);
    }

    // 只显示正常状态的记录
    result = result.filter(record => record.status === 'normal');

    return result;
  }, [records, dateRange, selectedYear, selectedMonth, categoryFilter]);

  // 计算月度盈亏数据
  const monthlyData: MonthlyProfit[] = useMemo(() => {
    const monthlyMap = new Map<string, MonthlyProfit>();

    filteredRecords.forEach(record => {
      const date = dayjs(record.entryDate);
      const monthKey = date.format('YYYY-MM');
      
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, {
          month: monthKey,
          year: date.year(),
          monthNum: date.month() + 1,
          totalIncome: 0,
          totalExpense: 0,
          netProfit: 0,
          profitRate: 0,
          incomeCount: 0,
          expenseCount: 0,
          incomeByCategory: {},
          expenseByCategory: {},
        });
      }

      const monthData = monthlyMap.get(monthKey)!;
      
      if (record.entryType === 'INCOME') {
        monthData.totalIncome += record.amount;
        monthData.incomeCount += 1;
        monthData.incomeByCategory[record.category] = 
          (monthData.incomeByCategory[record.category] || 0) + record.amount;
      } else {
        monthData.totalExpense += record.amount;
        monthData.expenseCount += 1;
        monthData.expenseByCategory[record.category] = 
          (monthData.expenseByCategory[record.category] || 0) + record.amount;
      }
    });

    // 计算净利润和利润率
    monthlyMap.forEach(data => {
      data.netProfit = data.totalIncome - data.totalExpense;
      data.profitRate = data.totalIncome > 0 ? (data.netProfit / data.totalIncome) * 100 : 0;
    });

    // 按月份排序
    return Array.from(monthlyMap.values()).sort((a, b) => a.month.localeCompare(b.month));
  }, [filteredRecords]);

  // 汇总统计数据
  const summary: SummaryData = useMemo(() => {
    const totalIncome = filteredRecords
      .filter(r => r.entryType === 'INCOME')
      .reduce((sum, r) => sum + r.amount, 0);
    const totalExpense = filteredRecords
      .filter(r => r.entryType === 'EXPENSE')
      .reduce((sum, r) => sum + r.amount, 0);
    const incomeCount = filteredRecords.filter(r => r.entryType === 'INCOME').length;
    const expenseCount = filteredRecords.filter(r => r.entryType === 'EXPENSE').length;
    const netProfit = totalIncome - totalExpense;
    const profitRate = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;

    return {
      totalIncome,
      totalExpense,
      netProfit,
      profitRate,
      incomeCount,
      expenseCount,
    };
  }, [filteredRecords]);

  // 类别统计
  const categoryStats = useMemo(() => {
    const incomeCategories: Record<string, number> = {};
    const expenseCategories: Record<string, number> = {};

    filteredRecords.forEach(record => {
      if (record.entryType === 'INCOME') {
        incomeCategories[record.category] = 
          (incomeCategories[record.category] || 0) + record.amount;
      } else {
        expenseCategories[record.category] = 
          (expenseCategories[record.category] || 0) + record.amount;
      }
    });

    return { incomeCategories, expenseCategories };
  }, [filteredRecords]);

  // 所有类别列表
  const allCategories = useMemo(() => {
    const categories = new Set<string>();
    filteredRecords.forEach(record => categories.add(record.category));
    return Array.from(categories);
  }, [filteredRecords]);

  // 表格列定义
  const columns: ColumnsType<MonthlyProfit> = [
    {
      title: '月份',
      dataIndex: 'month',
      key: 'month',
      render: (text) => (
        <Space>
          <CalendarOutlined />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: '收入笔数',
      dataIndex: 'incomeCount',
      key: 'incomeCount',
      align: 'center',
    },
    {
      title: '支出笔数',
      dataIndex: 'expenseCount',
      key: 'expenseCount',
      align: 'center',
    },
    {
      title: '总收入',
      dataIndex: 'totalIncome',
      key: 'totalIncome',
      align: 'right',
      render: (value) => (
        <Text type="success" strong>
          <ArrowUpOutlined /> ¥{value.toLocaleString()}
        </Text>
      ),
    },
    {
      title: '总支出',
      dataIndex: 'totalExpense',
      key: 'totalExpense',
      align: 'right',
      render: (value) => (
        <Text type="danger" strong>
          <ArrowDownOutlined /> ¥{value.toLocaleString()}
        </Text>
      ),
    },
    {
      title: '净利润',
      dataIndex: 'netProfit',
      key: 'netProfit',
      align: 'right',
      render: (value) => (
        <Text type={value >= 0 ? 'success' : 'danger'} strong style={{ fontSize: 16 }}>
          {value >= 0 ? '+' : ''}¥{value.toLocaleString()}
        </Text>
      ),
    },
    {
      title: '利润率',
      dataIndex: 'profitRate',
      key: 'profitRate',
      align: 'right',
      render: (value) => (
        <Tag color={value >= 0 ? 'green' : 'red'}>
          {value >= 0 ? <RiseOutlined /> : <ArrowDownOutlined />}
          {value.toFixed(2)}%
        </Tag>
      ),
    },
  ];

  // 趋势图配置
  const trendChartOption = useMemo(() => {
    return {
      title: {
        text: '月度收支趋势',
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' },
        formatter: function(params: any[]) {
          let result = params[0].axisValue + '<br/>';
          params.forEach(param => {
            const value = param.value?.toLocaleString() || 0;
            result += `${param.marker} ${param.seriesName}: ¥${value}<br/>`;
          });
          return result;
        }
      },
      legend: {
        data: ['收入', '支出', '净利润'],
        bottom: 0,
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: monthlyData.map(item => item.month),
        axisLabel: { rotate: 45 },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: (value: number) => '¥' + (value / 1000) + 'k',
        },
      },
      series: [
        {
          name: '收入',
          type: 'bar',
          data: monthlyData.map(item => item.totalIncome),
          itemStyle: { color: '#52c41a' },
        },
        {
          name: '支出',
          type: 'bar',
          data: monthlyData.map(item => item.totalExpense),
          itemStyle: { color: '#ff4d4f' },
        },
        {
          name: '净利润',
          type: 'line',
          data: monthlyData.map(item => item.netProfit),
          itemStyle: { color: '#1890ff' },
          lineStyle: { width: 3 },
          symbol: 'circle',
          symbolSize: 8,
        },
      ],
    };
  }, [monthlyData]);

  // 收入分类饼图
  const incomePieOption = useMemo(() => {
    const data = Object.entries(categoryStats.incomeCategories).map(([name, value]) => ({
      name,
      value,
    }));
    
    return {
      title: {
        text: '收入分类占比',
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
        formatter: '{b}: ¥{c} ({d}%)',
      },
      legend: {
        orient: 'vertical',
        left: 'left',
      },
      series: [
        {
          name: '收入分类',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            show: true,
            formatter: '{b}\n{d}%',
          },
          data,
        },
      ],
    };
  }, [categoryStats]);

  // 支出分类饼图
  const expensePieOption = useMemo(() => {
    const data = Object.entries(categoryStats.expenseCategories).map(([name, value]) => ({
      name,
      value,
    }));
    
    return {
      title: {
        text: '支出分类占比',
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
        formatter: '{b}: ¥{c} ({d}%)',
      },
      legend: {
        orient: 'vertical',
        left: 'left',
      },
      series: [
        {
          name: '支出分类',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            show: true,
            formatter: '{b}\n{d}%',
          },
          data,
        },
      ],
    };
  }, [categoryStats]);

  // 重置筛选
  const handleReset = () => {
    setDateRange(null);
    setSelectedYear(dayjs().year());
    setSelectedMonth(null);
    setCategoryFilter(null);
  };

  // 导出盈亏汇总
  const handleExport = () => {
    try {
      const exportDataList = monthlyData.map(item => ({
        '月份': item.month,
        '收入笔数': item.incomeCount,
        '支出笔数': item.expenseCount,
        '总收入': item.totalIncome,
        '总支出': item.totalExpense,
        '净利润': item.netProfit,
        '利润率(%)': item.profitRate.toFixed(2),
      }));

      exportData(
        exportDataList,
        `盈亏分析_${dayjs().format('YYYY-MM-DD')}`,
        'excel',
        { sheetName: '盈亏分析' }
      );

      message.success('导出成功');
    } catch (error) {
      message.error('导出失败');
    }
  };

  // 跳转到收支记录页面
  const handleGoToRecords = () => {
    window.location.href = '/finance/records';
  };

  return (
    <Spin spinning={loading} tip="加载中...">
    <div style={{ 
      padding: '24px',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4edf5 100%)',
      minHeight: '100vh',
    }}>
      {/* 页面标题 */}
      <Card 
        style={{ 
          marginBottom: 24, 
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          border: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <Title level={3} style={{ margin: 0, color: '#2c3e50' }}>
              <PieChartOutlined style={{ marginRight: 12, color: '#1890ff' }} />
              收支盈亏分析
            </Title>
            <Paragraph type="secondary" style={{ margin: '8px 0 0 0' }}>
              基于本地收支记录数据进行盈亏分析
              <Button type="link" icon={<LinkOutlined />} onClick={handleGoToRecords} style={{ marginLeft: 8 }}>
                查看收支记录
              </Button>
            </Paragraph>
          </div>
          <div style={{ textAlign: 'right' }}>
            <Text type="secondary" style={{ fontSize: 13 }}>
              数据更新时间: {dayjs().format('YYYY-MM-DD HH:mm')}
            </Text>
          </div>
        </div>
      </Card>
      
      {/* 筛选条件 */}
      <Card 
        style={{ 
          marginBottom: 24, 
          borderRadius: 12,
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          border: 'none',
        }}
      >
        <Space wrap>
          <RangePicker
            value={dateRange}
            onChange={setDateRange}
            placeholder={['开始日期', '结束日期']}
          />
          <Select
            placeholder="选择年份"
            value={selectedYear}
            onChange={setSelectedYear}
            style={{ width: 120 }}
            allowClear
          >
            {Array.from({ length: 5 }, (_, i) => dayjs().year() - i).map(year => (
              <Option key={year} value={year}>{year}年</Option>
            ))}
          </Select>
          <Select
            placeholder="选择月份"
            value={selectedMonth}
            onChange={setSelectedMonth}
            style={{ width: 120 }}
            allowClear
          >
            {Array.from({ length: 12 }, (_, i) => (
              <Option key={i + 1} value={i + 1}>{i + 1}月</Option>
            ))}
          </Select>
          <Select
            placeholder="选择类别"
            value={categoryFilter}
            onChange={setCategoryFilter}
            style={{ width: 150 }}
            allowClear
          >
            {allCategories.map(cat => (
              <Option key={cat} value={cat}>{cat}</Option>
            ))}
          </Select>
          <Button icon={<ReloadOutlined />} onClick={handleReset}>
            重置
          </Button>
          <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
            刷新数据
          </Button>
          <Button type="primary" icon={<DownloadOutlined />} onClick={handleExport}>
            导出汇总
          </Button>
        </Space>
      </Card>

      {/* 汇总统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            style={{ 
              borderRadius: 12, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: 'none',
              background: 'linear-gradient(135deg, #ffffff 0%, #f6ffed 100%)',
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Statistic
              title={<Text style={{ color: '#666', fontSize: 14 }}>总收入</Text>}
              value={summary.totalIncome}
              precision={2}
              valueStyle={{ color: '#52c41a', fontSize: 26, fontWeight: 'bold' }}
              prefix={<ArrowUpOutlined style={{ fontSize: 18 }} />}
              suffix="元"
              formatter={(value) => `¥${Number(value).toLocaleString()}`}
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {summary.incomeCount} 笔收入记录
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            style={{ 
              borderRadius: 12, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: 'none',
              background: 'linear-gradient(135deg, #ffffff 0%, #fff1f0 100%)',
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Statistic
              title={<Text style={{ color: '#666', fontSize: 14 }}>总支出</Text>}
              value={summary.totalExpense}
              precision={2}
              valueStyle={{ color: '#ff4d4f', fontSize: 26, fontWeight: 'bold' }}
              prefix={<ArrowDownOutlined style={{ fontSize: 18 }} />}
              suffix="元"
              formatter={(value) => `¥${Number(value).toLocaleString()}`}
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {summary.expenseCount} 笔支出记录
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            style={{ 
              borderRadius: 12, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: 'none',
              background: summary.netProfit >= 0 
                ? 'linear-gradient(135deg, #ffffff 0%, #f6ffed 100%)'
                : 'linear-gradient(135deg, #ffffff 0%, #fff1f0 100%)',
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Statistic
              title={<Text style={{ color: '#666', fontSize: 14 }}>净利润</Text>}
              value={summary.netProfit}
              precision={2}
              valueStyle={{ 
                color: summary.netProfit >= 0 ? '#52c41a' : '#ff4d4f',
                fontSize: 26, 
                fontWeight: 'bold'
              }}
              prefix={summary.netProfit >= 0 ? <RiseOutlined style={{ fontSize: 18 }} /> : <ArrowDownOutlined style={{ fontSize: 18 }} />}
              suffix="元"
              formatter={(value) => `${Number(value) >= 0 ? '+' : ''}¥${Number(value).toLocaleString()}`}
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {summary.netProfit >= 0 ? '盈利状态' : '亏损状态'}
              </Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card 
            style={{ 
              borderRadius: 12, 
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: 'none',
              background: 'linear-gradient(135deg, #ffffff 0%, #fff7e6 100%)',
            }}
            bodyStyle={{ padding: '20px' }}
          >
            <Statistic
              title={<Text style={{ color: '#666', fontSize: 14 }}>利润率</Text>}
              value={summary.profitRate}
              precision={2}
              valueStyle={{ 
                color: summary.profitRate >= 0 ? '#52c41a' : '#ff4d4f',
                fontSize: 26, 
                fontWeight: 'bold'
              }}
              prefix={<DollarOutlined style={{ fontSize: 18 }} />}
              suffix="%"
            />
            <div style={{ marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                收支比率分析
              </Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 盈亏状态提示 */}
      <Alert
        message={
          <Space>
            <WalletOutlined />
            <Text strong>盈亏分析结果</Text>
          </Space>
        }
        description={
          <div>
            <Text>
              当前筛选条件下：总收入 <Text type="success">¥{summary.totalIncome.toLocaleString()}</Text>，
              总支出 <Text type="danger">¥{summary.totalExpense.toLocaleString()}</Text>，
              净利润 <Text type={summary.netProfit >= 0 ? 'success' : 'danger'} strong>¥{summary.netProfit.toLocaleString()}</Text>，
              利润率 <Text type={summary.profitRate >= 0 ? 'success' : 'danger'} strong>{summary.profitRate.toFixed(2)}%</Text>
            </Text>
            <br />
            <Text type="secondary">
              计算公式：净利润 = 总收入 - 总支出；利润率 = (净利润 / 总收入) × 100%
            </Text>
          </div>
        }
        type={summary.netProfit >= 0 ? 'success' : 'error'}
        showIcon
        style={{ marginBottom: 24 }}
      />

      {/* 图表区域 */}
      {monthlyData.length > 0 ? (
        <>
          <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
            <Col xs={24} lg={24}>
              <Card 
                title="月度收支趋势对比" 
                style={{ 
                  borderRadius: 12, 
                  boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                  border: 'none',
                }}
                bodyStyle={{ padding: 0 }}
              >
                <div style={{ padding: '20px' }}>
                  <ReactECharts option={trendChartOption} style={{ height: 350 }} />
                </div>
              </Card>
            </Col>
          </Row>
          
          <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
            <Col xs={24} lg={12}>
              <Card 
                title="收入分类占比" 
                style={{ 
                  borderRadius: 12, 
                  boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                  border: 'none',
                }}
                bodyStyle={{ padding: 0 }}
              >
                <div style={{ padding: '20px' }}>
                  <ReactECharts option={incomePieOption} style={{ height: 350 }} />
                </div>
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card 
                title="支出分类占比" 
                style={{ 
                  borderRadius: 12, 
                  boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                  border: 'none',
                }}
                bodyStyle={{ padding: 0 }}
              >
                <div style={{ padding: '20px' }}>
                  <ReactECharts option={expensePieOption} style={{ height: 350 }} />
                </div>
              </Card>
            </Col>
          </Row>
        </>
      ) : (
        <Empty description="暂无数据，请调整筛选条件" style={{ marginBottom: 24 }} />
      )}

      {/* 月度盈亏汇总表 */}
      <Card 
        title="月度盈亏汇总表" 
        style={{ 
          borderRadius: 12, 
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          border: 'none',
        }}
      >
        <Table
          columns={columns}
          dataSource={monthlyData}
          rowKey="month"
          pagination={false}
          locale={{ emptyText: '暂无数据' }}
          summary={(pageData) => {
            const totalIncome = pageData.reduce((sum, item) => sum + item.totalIncome, 0);
            const totalExpense = pageData.reduce((sum, item) => sum + item.totalExpense, 0);
            const totalNetProfit = totalIncome - totalExpense;
            const avgProfitRate = totalIncome > 0 ? (totalNetProfit / totalIncome) * 100 : 0;
            
            return (
              <Table.Summary fixed>
                <Table.Summary.Row style={{ backgroundColor: '#fafafa' }}>
                  <Table.Summary.Cell index={0}>
                    <Text strong>合计</Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={1} align="center">
                    {pageData.reduce((sum, item) => sum + item.incomeCount, 0)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={2} align="center">
                    {pageData.reduce((sum, item) => sum + item.expenseCount, 0)}
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={3} align="right">
                    <Text type="success" strong>¥{totalIncome.toLocaleString()}</Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={4} align="right">
                    <Text type="danger" strong>¥{totalExpense.toLocaleString()}</Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={5} align="right">
                    <Text type={totalNetProfit >= 0 ? 'success' : 'danger'} strong style={{ fontSize: 16 }}>
                      {totalNetProfit >= 0 ? '+' : ''}¥{totalNetProfit.toLocaleString()}
                    </Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={6} align="right">
                    <Tag color={avgProfitRate >= 0 ? 'green' : 'red'}>
                      {avgProfitRate.toFixed(2)}%
                    </Tag>
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              </Table.Summary>
            );
          }}
        />
      </Card>
    </div>
    </Spin>
  );
};

export default SimpleProfitAnalysis;