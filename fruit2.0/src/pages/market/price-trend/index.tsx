import React, { useState, useEffect, useRef, useMemo } from 'react';
import GlobalHeader from '@/components/GlobalHeader';
import { Card, Spin, message, Typography, Space, Tag, Button, Row, Col, Statistic, DatePicker } from 'antd';
import { 
  LineChartOutlined, 
  ReloadOutlined, 
  ThunderboltOutlined,
  RiseOutlined,
  FallOutlined,
  DollarOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { Line } from '@ant-design/charts';
import { AI_ANALYSIS_WS_BASE_URL } from '@/config/env';
import { marked } from 'marked';
import dayjs, { Dayjs } from 'dayjs';
import './index.css';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

interface PriceData {
  date: string;
  price: number;
  type: string;
}

interface ChartData {
  date: string;
  value: number;
  category: string;
}

const PriceTrend: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [priceData, setPriceData] = useState<PriceData[]>([]);
  const [minPriceData, setMinPriceData] = useState<PriceData[]>([]);
  const [maxPriceData, setMaxPriceData] = useState<PriceData[]>([]);
  const [analysis, setAnalysis] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);
  const [dateRange, setDateRange] = useState<[Dayjs, Dayjs] | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // 配置 marked
  useEffect(() => {
    marked.setOptions({
      gfm: true,
      breaks: true,
    });
  }, []);

  // 从文本中提取价格数据（适配多种格式）
  const extractPriceData = (text: string): { avg: PriceData[], min: PriceData[], max: PriceData[] } => {
    const avgData: PriceData[] = [];
    const minData: PriceData[] = [];
    const maxData: PriceData[] = [];
    
    console.log('🔍 正在提取价格数据，原始文本:', text);
    
    // 格式1: data: ["2026-05-08", "最低价格: 0.0, 最高价格: 40.0, 平均价格: 13.0"]
    const dataArrayPattern = /data:\s*\[\s*"(\d{4}-\d{2}-\d{2})",\s*"最低价格:\s*(\d+\.?\d*),\s*最高价格:\s*(\d+\.?\d*),\s*平均价格:\s*(\d+\.?\d*)"/g;
    
    let matches = [...text.matchAll(dataArrayPattern)];
    if (matches.length > 0) {
      console.log('📊 使用格式1提取数据，匹配到', matches.length, '条记录');
      matches.forEach(match => {
        const date = match[1]; // 2026-05-08
        const minPrice = parseFloat(match[2]); // 0.0
        const maxPrice = parseFloat(match[3]); // 40.0
        const avgPrice = parseFloat(match[4]); // 13.0
        
        avgData.push({
          date: date,
          price: avgPrice,
          type: '平均价格',
        });
        
        minData.push({
          date: date,
          price: minPrice,
          type: '最低价格',
        });
        
        maxData.push({
          date: date,
          price: maxPrice,
          type: '最高价格',
        });
      });
    } else {
      // 格式2: 数据概览表格格式（从你的截图中看到的格式）
      // | 2026-05-08 | 0.5 | 40 | 10 | 晴/多云 | 0% |
      const tableDataPattern = /\|\s*(\d{4}-\d{2}-\d{2})\s*\|\s*(\d+\.?\d*)\s*\|\s*(\d+\.?\d*)\s*\|\s*(\d+\.?\d*)\s*\|/g;
      
      matches = [...text.matchAll(tableDataPattern)];
      if (matches.length > 0) {
        console.log('📊 使用格式2（数据概览表格）提取数据，匹配到', matches.length, '条记录');
        matches.forEach(match => {
          const date = match[1]; // 2026-05-08
          const minPrice = parseFloat(match[2]); // 0.5 (最低价格)
          const maxPrice = parseFloat(match[3]); // 40 (最高价格)
          const avgPrice = parseFloat(match[4]); // 10 (平均价格)
          
          // 只添加有效价格数据（非0值）
          if (minPrice > 0 || maxPrice > 0 || avgPrice > 0) {
            avgData.push({
              date: date,
              price: avgPrice,
              type: '平均价格',
            });
            
            minData.push({
              date: date,
              price: minPrice,
              type: '最低价格',
            });
            
            maxData.push({
              date: date,
              price: maxPrice,
              type: '最高价格',
            });
          }
        });
      } else {
        // 格式3: Markdown表格格式 | 2026-05-15 | ... | **0.35-0.50** | ...
        const tableRowPattern = /\|\s*(\d{4}-\d{2}-\d{2})\s*\|[^|]*\|[^|]*\|\s*\*\*(\d+\.?\d*)-(\d+\.?\d*)\*\*/g;
        
        matches = [...text.matchAll(tableRowPattern)];
        if (matches.length > 0) {
          console.log('📊 使用格式3（Markdown表格）提取数据，匹配到', matches.length, '条记录');
          matches.forEach(match => {
            const date = match[1]; // 2026-05-15
            const minPrice = parseFloat(match[2]); // 0.35
            const maxPrice = parseFloat(match[3]); // 0.50
            const avgPrice = (minPrice + maxPrice) / 2; // 平均价格
            
            avgData.push({
              date: date,
              price: parseFloat(avgPrice.toFixed(2)),
              type: '平均价格',
            });
            
            minData.push({
              date: date,
              price: minPrice,
              type: '最低价格',
            });
            
            maxData.push({
              date: date,
              price: maxPrice,
              type: '最高价格',
            });
          });
        } else {
          // 格式4: 尝试更宽松的数据提取模式
          // 匹配类似 "最低价格: 0.0, 最高价格: 40.0, 平均价格: 13.0" 的文本
          const pricePattern = /最低价格:\s*(\d+\.?\d*),\s*最高价格:\s*(\d+\.?\d*),\s*平均价格:\s*(\d+\.?\d*)/g;
          const datePattern = /(\d{4}-\d{2}-\d{2})/g;
          
          const priceMatches = [...text.matchAll(pricePattern)];
          const dateMatches = [...text.matchAll(datePattern)];
          
          console.log('📊 尝试格式4提取，价格匹配:', priceMatches.length, '日期匹配:', dateMatches.length);
          
          if (priceMatches.length > 0 && dateMatches.length >= priceMatches.length) {
            priceMatches.forEach((priceMatch, index) => {
              if (index < dateMatches.length) {
                const date = dateMatches[index][1];
                const minPrice = parseFloat(priceMatch[1]);
                const maxPrice = parseFloat(priceMatch[2]);
                const avgPrice = parseFloat(priceMatch[3]);
                
                avgData.push({
                  date: date,
                  price: avgPrice,
                  type: '平均价格',
                });
                
                minData.push({
                  date: date,
                  price: minPrice,
                  type: '最低价格',
                });
                
                maxData.push({
                  date: date,
                  price: maxPrice,
                  type: '最高价格',
                });
              }
            });
          } else {
            // 格式5: 尝试从HTML表格中提取（如果Markdown已转换为HTML）
            // 匹配HTML表格行
            const htmlTablePattern = /<tr[^>]*>[\s\S]*?<td[^>]*>(\d{4}-\d{2}-\d{2})<\/td>[\s\S]*?<td[^>]*>(\d+\.?\d*)<\/td>[\s\S]*?<td[^>]*>(\d+\.?\d*)<\/td>[\s\S]*?<td[^>]*>(\d+\.?\d*)<\/td>[\s\S]*?<\/tr>/g;
            
            const htmlMatches = [...text.matchAll(htmlTablePattern)];
            if (htmlMatches.length > 0) {
              console.log('📊 使用格式5（HTML表格）提取数据，匹配到', htmlMatches.length, '条记录');
              htmlMatches.forEach(match => {
                const date = match[1]; // 2026-05-08
                const minPrice = parseFloat(match[2]); // 最低价格
                const maxPrice = parseFloat(match[3]); // 最高价格
                const avgPrice = parseFloat(match[4]); // 平均价格
                
                // 只添加有效价格数据（非0值）
                if (minPrice > 0 || maxPrice > 0 || avgPrice > 0) {
                  avgData.push({
                    date: date,
                    price: avgPrice,
                    type: '平均价格',
                  });
                  
                  minData.push({
                    date: date,
                    price: minPrice,
                    type: '最低价格',
                  });
                  
                  maxData.push({
                    date: date,
                    price: maxPrice,
                    type: '最高价格',
                  });
                }
              });
            }
          }
        }
      }
    }

    // 去重并排序
    const sortAndUnique = (data: PriceData[]) => {
      return Array.from(
        new Map(data.map(item => [item.date, item])).values()
      ).sort((a, b) => a.date.localeCompare(b.date));
    };

    const result = {
      avg: sortAndUnique(avgData),
      min: sortAndUnique(minData),
      max: sortAndUnique(maxData),
    };
    
    console.log('📊 提取结果:', result);
    return result;
  };

  // 连接 WebSocket 并获取价格趋势分析
  const fetchPriceTrend = (customDateRange?: [Dayjs, Dayjs] | null) => {
    setLoading(true);
    setAnalysis('');
    setPriceData([]); // 清空旧数据
    setMinPriceData([]);
    setMaxPriceData([]);

    // 使用传入的日期范围或当前状态的日期范围
    const currentDateRange = customDateRange !== undefined ? customDateRange : dateRange;

    try {
      // 关闭已有连接
      if (wsRef.current) {
        wsRef.current.close();
      }

      // 建立 WebSocket 连接（开发环境走代理，生产环境直连）
      const wsProtocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const wsBase = isDev ? `${wsProtocol}://${window.location.host}` : (AI_ANALYSIS_WS_BASE_URL || `${wsProtocol}://${window.location.host}`);
      const ws = new WebSocket(`${wsBase}/forecast`);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('✅ WebSocket 连接成功');
        setIsConnected(true);

        // 构建请求参数 - 只传 id 和 time
        let timeRange = null;
        if (currentDateRange && currentDateRange[0] && currentDateRange[1]) {
          timeRange = `${currentDateRange[0].format('YYYY-MM-DD')}-${currentDateRange[1].format('YYYY-MM-DD')}`;
        }
        
        const request = {
          id: 'price_trend_user_001',
          time: timeRange,
        };

        ws.send(JSON.stringify(request));
        console.log('📤 发送请求:', request);
      };

      ws.onmessage = (event) => {
        const data = event.data;
        console.log('📥 收到数据:', data);

        // 检查是否是结束标记
        if (data === '[END]' || data === 'END') {
          console.log('✅ 数据接收完成');
          setLoading(false);
          ws.close();
          return;
        }

        // 累积分析文本（Markdown格式）
        setAnalysis((prev) => {
          const newText = prev + data;
          
          console.log('📝 累积文本长度:', newText.length);
          console.log('📝 累积文本片段:', newText.substring(Math.max(0, newText.length - 200))); // 显示最后200字符
          
          // 实时从累积的Markdown中提取价格数据
          const extracted = extractPriceData(newText);
          if (extracted.avg.length > 0) {
            console.log('📊 提取到价格数据:', extracted);
            setPriceData(extracted.avg);
            setMinPriceData(extracted.min);
            setMaxPriceData(extracted.max);
          } else {
            console.log('⚠️ 未能提取到价格数据，尝试查找表格标题...');
            // 检查是否包含数据概览表格
            if (newText.includes('数据概览') || newText.includes('日期') || newText.includes('最低价格') || newText.includes('最高价格')) {
              console.log('✅ 发现数据概览相关内容');
            }
          }
          
          return newText;
        });
      };

      ws.onerror = (error) => {
        console.error('❌ WebSocket 错误:', error);
        message.error('连接失败，请检查网络或后端服务');
        setLoading(false);
        setIsConnected(false);
      };

      ws.onclose = () => {
        console.log('🔌 WebSocket 连接关闭');
        setIsConnected(false);
        setLoading(false);
      };
    } catch (error) {
      console.error('❌ 创建 WebSocket 失败:', error);
      message.error('连接失败');
      setLoading(false);
    }
  };

  // 组件挂载时设置默认日期范围并获取数据
  useEffect(() => {
    // 设置默认日期范围（最近7天）
    const defaultRange: [Dayjs, Dayjs] = [dayjs().subtract(7, 'day'), dayjs()];
    setDateRange(defaultRange);
    
    // 直接使用默认日期范围获取数据
    fetchPriceTrend(defaultRange);

    // 清理函数
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  // 根据日期范围筛选价格数据（前端筛选，用于图表显示）
  // 注意：这里只是为了在用户选择日期后立即更新图表，实际数据来自后端
  const filteredPriceData = useMemo(() => {
    if (!dateRange || priceData.length === 0) return priceData;
    
    const startDate = dateRange[0].format('YYYY-MM-DD');
    const endDate = dateRange[1].format('YYYY-MM-DD');
    
    return priceData.filter(item => {
      return item.date >= startDate && item.date <= endDate;
    });
  }, [priceData, dateRange]);

  const filteredMinPriceData = useMemo(() => {
    if (!dateRange || minPriceData.length === 0) return minPriceData;
    
    const startDate = dateRange[0].format('YYYY-MM-DD');
    const endDate = dateRange[1].format('YYYY-MM-DD');
    
    return minPriceData.filter(item => {
      return item.date >= startDate && item.date <= endDate;
    });
  }, [minPriceData, dateRange]);

  const filteredMaxPriceData = useMemo(() => {
    if (!dateRange || maxPriceData.length === 0) return maxPriceData;
    
    const startDate = dateRange[0].format('YYYY-MM-DD');
    const endDate = dateRange[1].format('YYYY-MM-DD');
    
    return maxPriceData.filter(item => {
      return item.date >= startDate && item.date <= endDate;
    });
  }, [maxPriceData, dateRange]);

  // 计算统计数据
  const calculateStats = () => {
    if (filteredPriceData.length === 0) return { avg: 0, max: 0, min: 0, trend: 0 };

    const avgPrices = filteredPriceData.map(d => d.price);
    const minPrices = filteredMinPriceData.map(d => d.price);
    const maxPrices = filteredMaxPriceData.map(d => d.price);
    
    const avg = avgPrices.reduce((a, b) => a + b, 0) / avgPrices.length;
    const max = maxPrices.length > 0 ? Math.max(...maxPrices) : 0;
    const min = minPrices.length > 0 ? Math.min(...minPrices) : 0;
    
    // 计算趋势（最后一个相比第一个的变化）
    const trend = filteredPriceData.length >= 2 
      ? ((filteredPriceData[filteredPriceData.length - 1].price - filteredPriceData[0].price) / filteredPriceData[0].price) * 100
      : 0;

    return { avg, max, min, trend };
  };

  const stats = calculateStats();

  // 准备图表数据 - 四条线
  const chartData: ChartData[] = useMemo(() => {
    const data: ChartData[] = [];
    
    // 平均价格线
    filteredPriceData.forEach(item => {
      data.push({
        date: item.date,
        value: item.price,
        category: '平均价格',
      });
    });
    
    // 最低价格线
    filteredMinPriceData.forEach(item => {
      data.push({
        date: item.date,
        value: item.price,
        category: '最低价格',
      });
    });
    
    // 最高价格线
    filteredMaxPriceData.forEach(item => {
      data.push({
        date: item.date,
        value: item.price,
        category: '最高价格',
      });
    });
    
    // 价格趋势线（移动平均）
    if (filteredPriceData.length >= 3) {
      const window = 3; // 3日移动平均
      for (let i = window - 1; i < filteredPriceData.length; i++) {
        const sum = filteredPriceData.slice(i - window + 1, i + 1).reduce((acc, item) => acc + item.price, 0);
        const avg = sum / window;
        data.push({
          date: filteredPriceData[i].date,
          value: parseFloat(avg.toFixed(2)),
          category: '价格趋势',
        });
      }
    }
    
    return data;
  }, [filteredPriceData, filteredMinPriceData, filteredMaxPriceData]);

  // 图表配置
  const chartConfig = {
    data: chartData,
    xField: 'date',
    yField: 'value',
    seriesField: 'category',
    smooth: true,
    animation: {
      appear: {
        animation: 'path-in',
        duration: 1000,
      },
    },
    point: {
      size: 4,
      shape: (datum: any) => {
        // 为不同类型的价格线设置不同的标记形状
        switch (datum.category) {
          case '平均价格':
            return 'circle'; // 圆形
          case '最低价格':
            return 'triangle-down'; // 向下三角形
          case '最高价格':
            return 'triangle'; // 向上三角形
          case '价格趋势':
            return 'diamond'; // 菱形
          default:
            return 'circle';
        }
      },
    },
    lineStyle: (datum: any) => {
      // 为不同类型的价格线设置不同的线条样式
      switch (datum.category) {
        case '平均价格':
          return {
            stroke: '#1890FF', // 蓝色
            lineWidth: 3,
            lineDash: [0], // 实线
          };
        case '最低价格':
          return {
            stroke: '#52C41A', // 绿色
            lineWidth: 2,
            lineDash: [0], // 实线
          };
        case '最高价格':
          return {
            stroke: '#FF4D4F', // 红色
            lineWidth: 2,
            lineDash: [0], // 实线
          };
        case '价格趋势':
          return {
            stroke: '#FA8C16', // 橙色
            lineWidth: 3,
            lineDash: [4, 4], // 虚线
          };
        default:
          return {
            stroke: '#1890FF',
            lineWidth: 2,
          };
      }
    },
    tooltip: {
      showMarkers: true,
      formatter: (datum: any) => {
        const icons = {
          '平均价格': '🔵',
          '最低价格': '🟢',
          '最高价格': '🔴',
          '价格趋势': '🟠',
        };
        return {
          name: `${icons[datum.category as keyof typeof icons] || ''} ${datum.category}`,
          value: `${datum.value.toFixed(2)} 元/斤`,
        };
      },
    },
    yAxis: {
      label: {
        formatter: (v: string) => `${v} 元`,
      },
      title: {
        text: '价格（元/斤）',
        style: {
          fontSize: 12,
          fontWeight: 'bold',
        },
      },
      grid: {
        line: {
          style: {
            stroke: '#f0f0f0',
            lineWidth: 1,
            lineDash: [3, 3],
          },
        },
      },
    },
    xAxis: {
      title: {
        text: '时间',
        style: {
          fontSize: 12,
          fontWeight: 'bold',
        },
      },
      label: {
        style: {
          fontSize: 11,
        },
      },
    },
    color: ['#1890FF', '#52C41A', '#FF4D4F', '#FA8C16'], // 蓝、绿、红、橙
    legend: {
      position: 'top',
      offsetY: -10,
      itemName: {
        style: {
          fontSize: 13,
          fontWeight: 'bold',
        },
        formatter: (text: string) => {
          const icons = {
            '平均价格': '🔵 平均价格',
            '最低价格': '🟢 最低价格',
            '最高价格': '🔴 最高价格',
            '价格趋势': '🟠 价格趋势',
          };
          return icons[text as keyof typeof icons] || text;
        },
      },
      marker: {
        symbol: (category: string) => {
          switch (category) {
            case '平均价格':
              return 'circle';
            case '最低价格':
              return 'triangle-down';
            case '最高价格':
              return 'triangle';
            case '价格趋势':
              return 'diamond';
            default:
              return 'circle';
          }
        },
      },
    },
  };

  // 自定义 Markdown 渲染组件
  const MarkdownWithChart: React.FC<{ content: string; chartData: ChartData[] }> = ({ content, chartData }) => {
    const htmlContent = useMemo(() => {
      if (!content) return '';
      return marked(content);
    }, [content]);

    return (
      <div className="markdown-content">
        {/* 渲染 Markdown 内容 */}
        <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
      </div>
    );
  };

  // 处理日期范围变化 - 重新请求后端数据
  const handleDateRangeChange = (dates: any) => {
    setDateRange(dates);
    
    // 如果选择了日期范围，重新请求后端数据
    if (dates) {
      fetchPriceTrend(dates);
    }
  };

  return (
    <div style={{ padding: 24, background: '#f5f7fa', minHeight: '100vh' }}>
      <GlobalHeader />
      {/* 页面标题 */}
      <Card style={{ marginBottom: 24 }}>
        <Space direction="vertical" size="small" style={{ width: '100%' }}>
          <Space>
            <LineChartOutlined style={{ fontSize: 32, color: '#1890ff' }} />
            <Title level={2} style={{ margin: 0 }}>
              奉节脐橙价格趋势分析
            </Title>
          </Space>
          <Text type="secondary">
            基于市场数据和天气预测的智能价格分析
          </Text>
          <Space>
            <Tag color="blue">实时数据</Tag>
            <Tag color="green">AI 分析</Tag>
            <Tag color="orange">趋势预测</Tag>
            {isConnected && <Tag color="success">已连接</Tag>}
          </Space>
        </Space>
      </Card>

      {/* 日期筛选和操作栏 */}
      <Card style={{ marginBottom: 24 }}>
        <Row justify="space-between" align="middle" gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Space>
              <CalendarOutlined style={{ color: '#1890ff' }} />
              <Text strong>日期范围：</Text>
              <RangePicker
                value={dateRange}
                onChange={handleDateRangeChange}
                format="YYYY-MM-DD"
                placeholder={['开始日期', '结束日期']}
              />
            </Space>
          </Col>
          <Col xs={24} md={12} style={{ textAlign: 'right' }}>
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              onClick={() => fetchPriceTrend()}
              loading={loading}
            >
              刷新分析
            </Button>
          </Col>
        </Row>
      </Card>

      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="平均价格"
              value={stats.avg}
              precision={2}
              suffix="元/斤"
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="最高价格"
              value={stats.max}
              precision={2}
              suffix="元/斤"
              prefix={<RiseOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="最低价格"
              value={stats.min}
              precision={2}
              suffix="元/斤"
              prefix={<FallOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="价格趋势"
              value={Math.abs(stats.trend)}
              precision={2}
              suffix="%"
              prefix={stats.trend >= 0 ? <RiseOutlined /> : <FallOutlined />}
              valueStyle={{ color: stats.trend >= 0 ? '#cf1322' : '#3f8600' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 价格趋势图 */}
      <Card
        title={
          <Space>
            <LineChartOutlined />
            <span>价格波动趋势图</span>
            {filteredPriceData.length > 0 && (
              <Tag color="green">{filteredPriceData.length} 个数据点</Tag>
            )}
          </Space>
        }
        style={{ marginBottom: 24 }}
      >
        {filteredPriceData.length > 0 ? (
          <div style={{ height: 400 }}>
            <Line {...chartConfig} />
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <Spin spinning={loading} size="large" />
            <div style={{ marginTop: 16 }}>
              <Text type="secondary">
                {loading 
                  ? '正在从 AI 分析中提取价格数据...' 
                  : '暂无价格数据，请调整日期范围或点击刷新按钮'}
              </Text>
            </div>
          </div>
        )}
      </Card>

      {/* AI 分析结果 - Markdown 转 HTML 渲染 + 嵌入图表 */}
      <Card
        title={
          <Space>
            <ThunderboltOutlined />
            <span>AI 智能分析</span>
          </Space>
        }
        loading={loading && !analysis}
      >
        {analysis ? (
          <MarkdownWithChart content={analysis} chartData={chartData} />
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Spin spinning={loading} />
            <div style={{ marginTop: 16 }}>
              <Text type="secondary">
                {loading ? '正在连接 AI 分析服务...' : '暂无分析数据，请点击刷新按钮获取'}
              </Text>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};

export default PriceTrend;
