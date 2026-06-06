import React, { useState, useEffect, useRef } from 'react';
import { Card, Typography, Progress, Badge, Space, Tooltip, Tabs, Button, Modal, Select, Statistic, message, Collapse } from 'antd';
import {
  DashboardOutlined,
  AlertOutlined,
  CheckCircleOutlined,
  LineChartOutlined,
  TeamOutlined,
  HistoryOutlined,
  TrophyOutlined,
  StarOutlined,
  FlagOutlined,
  FireOutlined,
  BarChartOutlined,
  ExportOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  FastForwardOutlined,
  FastBackwardOutlined,
  DownOutlined,
  UpOutlined
} from '@ant-design/icons';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Area, AreaChart, ReferenceLine, ScatterChart, Scatter, ZAxis, Legend } from 'recharts';
import './RealTimeWeightMonitor.css';

const { Title, Text } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;
const { Panel } = Collapse;

interface RealTimeWeightMonitorProps {
  currentWeight: number;
  targetWeight: number;
  threshold: number; // 预警阈值（百分比）
  taskName: string;
}

interface WeightData {
  time: string;
  weight: number;
  isAbnormal?: boolean;
}

interface TeamMember {
  name: string;
  weight: number;
  speed: number;
  todayTotal: number;
}

interface BatchData {
  time: string;
  current: number;
  previous: number;
  average: number;
}

const RealTimeWeightMonitor: React.FC<RealTimeWeightMonitorProps> = ({
  currentWeight,
  targetWeight,
  threshold = 80,
  taskName,
}) => {
  const [displayWeight, setDisplayWeight] = useState(currentWeight);
  const [animationActive, setAnimationActive] = useState(false);
  const [status, setStatus] = useState<'normal' | 'warning' | 'alert'>('normal');
  const [selectedTab, setSelectedTab] = useState('current');
  const [timeRange, setTimeRange] = useState('30min');
  const [weightData, setWeightData] = useState<WeightData[]>([]);
  const [batchData, setBatchData] = useState<BatchData[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    { name: '李分果', weight: 45.75, speed: 2.5, todayTotal: 125.5 },
    { name: '张工人', weight: 42.30, speed: 2.2, todayTotal: 110.2 },
    { name: '赵分果', weight: 48.90, speed: 2.8, todayTotal: 135.8 },
    { name: '刘工人', weight: 39.50, speed: 2.0, todayTotal: 98.5 },
    { name: '孙分果', weight: 46.20, speed: 2.6, todayTotal: 128.3 },
  ]);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [isSprintMode, setIsSprintMode] = useState(false);
  const [isPKMode, setIsPKMode] = useState(false);
  const [pkOpponent, setPkOpponent] = useState('张工人');
  const [currentSpeed, setCurrentSpeed] = useState(2.5);
  const [estimatedTime, setEstimatedTime] = useState(0);

  const [rippleActive, setRippleActive] = useState(false);
  const [isReplayMode, setIsReplayMode] = useState(false);
  const [replayProgress, setReplayProgress] = useState(0);
  const [replaySpeed, setReplaySpeed] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [anomalyDetected, setAnomalyDetected] = useState(false);
  const [anomalyType, setAnomalyType] = useState<string>('');
  const [chartCollapsed, setChartCollapsed] = useState(true);
  const [detailsCollapsed, setDetailsCollapsed] = useState(true);
  const weightRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const replayInterval = useRef<NodeJS.Timeout | null>(null);

  // 计算进度和状态
  const progress = targetWeight > 0 ? (currentWeight / targetWeight) * 100 : 0;

  // 模拟重量数据
  useEffect(() => {
    const generateMockData = () => {
      const data: WeightData[] = [];
      const batchDataArray: BatchData[] = [];
      const now = new Date();
      const minutes = timeRange === '30min' ? 30 : 60;

      for (let i = minutes; i >= 0; i--) {
        const time = new Date(now.getTime() - i * 60 * 1000);
        const timeStr = `${time.getHours().toString().padStart(2, '0')}:${time.getMinutes().toString().padStart(2, '0')}`;
        const baseWeight = Math.max(0, currentWeight - (Math.random() * 5 * (i / minutes)));
        // 模拟异常波动
        const isAbnormal = Math.random() > 0.95;
        const weight = isAbnormal ? baseWeight * (Math.random() > 0.5 ? 1.5 : 0.5) : baseWeight;
        data.push({ time: timeStr, weight, isAbnormal });
        batchDataArray.push({
          time: timeStr,
          current: weight,
          previous: weight * 0.9,
          average: weight * 0.95
        });
      }

      setWeightData(data);
      setBatchData(batchDataArray);
    };

    generateMockData();
    const interval = setInterval(generateMockData, 60000); // 每分钟更新一次

    return () => clearInterval(interval);
  }, [currentWeight, timeRange]);

  // 计算速度和预计完成时间
  useEffect(() => {
    const calculateSpeedAndTime = () => {
      if (weightData.length < 2) return;

      const firstData = weightData[0];
      const lastData = weightData[weightData.length - 1];
      const timeDiff = timeRange === '30min' ? 30 : 60;
      const weightDiff = lastData.weight - firstData.weight;
      const speed = weightDiff / timeDiff;
      setCurrentSpeed(Math.max(0, speed));

      const remainingWeight = Math.max(0, targetWeight - currentWeight);
      const time = speed > 0 ? remainingWeight / speed : 0;
      setEstimatedTime(time);
    };

    calculateSpeedAndTime();
  }, [weightData, currentWeight, targetWeight, timeRange]);

  // 异常检测
  useEffect(() => {
    const detectAnomalies = () => {
      if (weightData.length < 3) return;

      const recentData = weightData.slice(-3);
      const weightChanges = recentData.map((data, index) => {
        if (index === 0) return 0;
        return data.weight - recentData[index - 1].weight;
      });

      // 检测突增异常
      const maxChange = Math.max(...weightChanges);
      if (maxChange > 10) {
        setAnomalyDetected(true);
        setAnomalyType('突增异常');
        message.error('检测到重量突增异常，可能存在误录');
        return;
      }

      // 检测倒扣异常
      const minChange = Math.min(...weightChanges);
      if (minChange < -5) {
        setAnomalyDetected(true);
        setAnomalyType('倒扣异常');
        message.error('检测到重量倒扣异常，可能存在数据回退');
        return;
      }

      // 检测停滞异常（模拟）
      const isStagnant = weightChanges.every(change => Math.abs(change) < 0.1);
      if (isStagnant) {
        setAnomalyDetected(true);
        setAnomalyType('停滞异常');
        message.warning('检测到重量停滞，可能设备故障或人员离岗');
        return;
      }

      setAnomalyDetected(false);
      setAnomalyType('');
    };

    detectAnomalies();
  }, [weightData]);

  useEffect(() => {
    // 更新状态
    if (progress >= 100) {
      setStatus('alert');
      setIsSprintMode(false);
      // 目标达成动画效果
      setTimeout(() => {
        message.success('恭喜！已达成目标重量');
      }, 500);
    } else if (progress >= 90) {
      setStatus('warning');
      setIsSprintMode(true);
    } else if (progress >= threshold) {
      setStatus('warning');
      setIsSprintMode(false);
    } else {
      setStatus('normal');
      setIsSprintMode(false);
    }

    // 数字动画效果
    setAnimationActive(true);
    setRippleActive(true);
    const duration = 1000; // 动画持续时间
    const startTime = Date.now();
    const startValue = displayWeight;
    const endValue = currentWeight;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = easeOutCubic(progress);
      const currentValue = startValue + (endValue - startValue) * easeProgress;
      setDisplayWeight(currentValue);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setAnimationActive(false);
        setDisplayWeight(endValue);
        setTimeout(() => setRippleActive(false), 1000);
      }
    };

    requestAnimationFrame(animate);
  }, [currentWeight, targetWeight, threshold, displayWeight]);

  // 回放模式
  useEffect(() => {
    if (isPlaying && isReplayMode) {
      replayInterval.current = setInterval(() => {
        setReplayProgress(prev => {
          const newProgress = prev + 0.01 * replaySpeed;
          if (newProgress >= 1) {
            setIsPlaying(false);
            return 1;
          }
          return newProgress;
        });
      }, 50);
    } else if (replayInterval.current) {
      clearInterval(replayInterval.current);
      replayInterval.current = null;
    }

    return () => {
      if (replayInterval.current) {
        clearInterval(replayInterval.current);
      }
    };
  }, [isPlaying, isReplayMode, replaySpeed]);

  // 缓动函数
  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

  // 获取状态配置
  const getStatusConfig = () => {
    switch (status) {
      case 'alert':
        return {
          color: '#ff4d4f',
          icon: <AlertOutlined />,
          text: '已达到目标重量',
          pulse: true,
        };
      case 'warning':
        return {
          color: '#faad14',
          icon: <AlertOutlined />,
          text: '接近目标重量',
          pulse: false,
        };
      default:
        return {
          color: '#52c41a',
          icon: <CheckCircleOutlined />,
          text: '正常',
          pulse: false,
        };
    }
  };

  // 获取分果节奏建议
  const getSpeedSuggestion = () => {
    if (progress >= 100) {
      return '已达到目标，可开始收尾工作';
    } else if (progress >= 90) {
      return '已完成90%，最后冲刺！';
    } else if (currentSpeed > 3) {
      return '当前分果速度优秀，保持节奏';
    } else if (currentSpeed > 2) {
      return '速度良好，继续保持';
    } else {
      return '建议加快速度，否则可能延误';
    }
  };

  const statusConfig = getStatusConfig();
  const speedSuggestion = getSpeedSuggestion();

  // 导出报表
  const exportReport = () => {
    message.success('报表导出成功');
    // 实际项目中这里会实现真正的导出功能
  };

  return (
    <Card
      className={`real-time-weight-monitor weight-monitor-card ${status} ${animationActive ? 'animating' : ''} ${isSprintMode ? 'sprint-mode' : ''} ${anomalyDetected ? 'anomaly' : ''}`}
      title={
        <Space align="center">
          <DashboardOutlined style={{ color: statusConfig.color }} />
          <Text strong>实时重量监测</Text>
          <Badge status={status === 'alert' ? 'error' : status === 'warning' ? 'warning' : 'success'} text={statusConfig.text} />
          {anomalyDetected && (
            <Badge status="error" text={anomalyType} />
          )}
          <Button
            type="text"
            icon={<BarChartOutlined />}
            onClick={() => setShowAnalysis(true)}
          >
            分析
          </Button>
        </Space>
      }
      extra={
        <Space size="small">
          <Button
            type={isPKMode ? 'primary' : 'default'}
            icon={<TeamOutlined />}
            size="small"
            onClick={() => setIsPKMode(!isPKMode)}
          >
            {isPKMode ? '退出PK' : '团队PK'}
          </Button>
          <Button
            type={isReplayMode ? 'primary' : 'default'}
            icon={<HistoryOutlined />}
            size="small"
            onClick={() => setIsReplayMode(!isReplayMode)}
          >
            {isReplayMode ? '退出回放' : '历史回放'}
          </Button>
          <Select
            value={timeRange}
            onChange={setTimeRange}
            style={{ width: 80 }}
            size="small"
          >
            <Option value="30min">30分钟</Option>
            <Option value="60min">1小时</Option>
          </Select>
        </Space>
      }
    >
      <Tabs activeKey={selectedTab} onChange={setSelectedTab} size="small">
        <TabPane tab="当前任务" key="current">
          <Space direction="vertical" style={{ width: '100%' }} size="small">
            {/* 秤盘动画 */}
            <div className="scale-container">
              <div className={`scale-dial ${status}`}>
                <div className="scale-pointer" style={{ transform: `rotate(${(progress / 100) * 180 - 90}deg)` }}></div>
              </div>
              <div className={`weight-display ${isSprintMode ? 'sprint-mode' : ''}`} ref={weightRef}>
                <Text style={{ fontSize: isSprintMode ? '40px' : '32px', fontWeight: 'bold', color: statusConfig.color, fontFamily: 'Orbitron, monospace' }}>
                  {displayWeight.toFixed(2)}
                </Text>
                <Text style={{ fontSize: '14px', color: '#fff', marginLeft: 8 }}>kg</Text>
                {rippleActive && <div className="weight-ripple"></div>}
              </div>
            </div>

            {/* 任务信息 */}
            <div className="task-info">
              <Text type="secondary">当前任务: {taskName}</Text>
            </div>

            {/* 速度和预测 */}
            <div className="speed-prediction">
              <Space direction="horizontal" style={{ width: '100%', justifyContent: 'space-between' }} size="small">
                <Statistic
                  title="当前速度"
                  value={currentSpeed.toFixed(2)}
                  suffix="kg/分钟"
                  valueStyle={{ color: '#1890ff' }}
                  size="small"
                />
                <Statistic
                  title="预计完成"
                  value={estimatedTime > 0 ? `${Math.round(estimatedTime)} 分钟` : '已完成'}
                  valueStyle={{ color: estimatedTime > 30 ? '#ff4d4f' : '#52c41a' }}
                  size="small"
                />
                <Statistic
                  title="剩余重量"
                  value={Math.max(0, targetWeight - currentWeight).toFixed(2)}
                  suffix="kg"
                  valueStyle={{ color: statusConfig.color }}
                  size="small"
                />
              </Space>
            </div>

            {/* 分果节奏建议 */}
            <div className="speed-suggestion">
              <Text style={{ color: statusConfig.color, fontWeight: '500', fontSize: '14px' }}>{speedSuggestion}</Text>
            </div>

            {/* 进度条 */}
            <div className="progress-container">
              <Space direction="horizontal" style={{ width: '100%', justifyContent: 'space-between' }} size="small">
                <Text style={{ fontSize: '14px' }}>目标: {targetWeight.toFixed(2)} kg</Text>
                <Text style={{ fontSize: '14px' }}>{Math.round(progress)}%</Text>
              </Space>
              <div className="milestone-progress">
                <Progress
                  percent={Math.min(100, progress)}
                  strokeColor={statusConfig.color}
                  status={status === 'alert' ? 'exception' : status === 'warning' ? 'warning' : 'active'}
                  showInfo={false}
                  size="small"
                />
              </div>
            </div>

            {/* 历史回放控制 */}
            {isReplayMode && (
              <div className="replay-controls">
                <Space direction="horizontal" style={{ width: '100%', justifyContent: 'center', margin: '8px 0' }} size="small">
                  <Button icon={<FastBackwardOutlined />} size="small" onClick={() => setReplayProgress(0)}>重置</Button>
                  <Button
                    icon={isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                    size="small"
                    onClick={() => setIsPlaying(!isPlaying)}
                  >
                    {isPlaying ? '暂停' : '播放'}
                  </Button>
                  <Button icon={<FastForwardOutlined />} size="small" onClick={() => setReplaySpeed(prev => Math.min(3, prev + 0.5))}>加速</Button>
                  <Text style={{ fontSize: '12px' }}>速度: {replaySpeed.toFixed(1)}x</Text>
                </Space>
                <Progress
                  percent={replayProgress * 100}
                  status="active"
                  showInfo={false}
                  size="small"
                />
              </div>
            )}

            {/* 重量曲线 - 可折叠 */}
            <Collapse
              activeKey={chartCollapsed ? [] : ['chart']}
              onChange={() => setChartCollapsed(!chartCollapsed)}
              size="small"
            >
              <Panel
                header={<Text style={{ fontSize: '14px', fontWeight: '500' }}>重量变化趋势</Text>}
                key="chart"
              >
                <div className="weight-chart" ref={chartRef}>
                  <ResponsiveContainer width="100%" height={160}>
                    <AreaChart data={weightData}>
                      <defs>
                        <linearGradient id="weightColor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={statusConfig.color} stopOpacity={0.8} />
                          <stop offset="95%" stopColor={statusConfig.color} stopOpacity={0.1} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                      <YAxis domain={[0, targetWeight * 1.1]} tick={{ fontSize: 10 }} />
                      <RechartsTooltip />
                      <ReferenceLine y={targetWeight} stroke="#ff4d4f" strokeDasharray="3 3" />
                      <Area
                        type="monotone"
                        dataKey="weight"
                        stroke={statusConfig.color}
                        fillOpacity={1}
                        fill="url(#weightColor)"
                      />
                      {/* 异常点标记 */}
                      {weightData.map((data, index) => data.isAbnormal && (
                        <Scatter key={index} data={[{ x: index, y: data.weight }]}>
                          <circle r={4} fill="#ff4d4f" />
                        </Scatter>
                      ))}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Panel>
            </Collapse>
          </Space>
        </TabPane>

        <TabPane tab="个人今日" key="personal">
          <Space direction="horizontal" style={{ width: '100%', justifyContent: 'space-between' }} size="small">
            <Statistic
              title="今日累计"
              value={125.5}
              suffix="kg"
              valueStyle={{ color: '#1890ff' }}
              size="small"
            />
            <Statistic
              title="完成任务"
              value={3}
              valueStyle={{ color: '#52c41a' }}
              size="small"
            />
            <Statistic
              title="平均速度"
              value={2.3}
              suffix="kg/分钟"
              valueStyle={{ color: '#faad14' }}
              size="small"
            />
            <Statistic
              title="最高速度"
              value={3.5}
              suffix="kg/分钟"
              valueStyle={{ color: '#722ed1' }}
              size="small"
            />
          </Space>
        </TabPane>

        <TabPane tab="班组对比" key="team">
          <Collapse
            activeKey={detailsCollapsed ? [] : ['team']}
            onChange={() => setDetailsCollapsed(!detailsCollapsed)}
            size="small"
          >
            <Panel
              header={<Text style={{ fontSize: '14px', fontWeight: '500' }}>班组分果进度</Text>}
              key="team"
            >
              <Space direction="vertical" style={{ width: '100%' }} size="small">
                {teamMembers.map((member) => (
                  <div key={member.name} className="team-member">
                    <Space direction="horizontal" style={{ width: '100%', justifyContent: 'space-between' }} size="small">
                      <Text style={{ fontSize: '14px' }}>{member.name}</Text>
                      <Space direction="horizontal" size="small">
                        <Text style={{ fontSize: '14px' }}>{member.weight.toFixed(2)} kg</Text>
                        <Text type="secondary" style={{ fontSize: '12px' }}>({member.speed.toFixed(1)} kg/分钟)</Text>
                      </Space>
                    </Space>
                    <Progress
                      percent={(member.weight / targetWeight) * 100}
                      strokeColor={member.name === '李分果' ? '#1890ff' : '#d9d9d9'}
                      size="small"
                    />
                  </div>
                ))}
              </Space>
            </Panel>
          </Collapse>
        </TabPane>

        <TabPane tab="历史同期" key="history">
          <Collapse
            activeKey={chartCollapsed ? [] : ['history']}
            onChange={() => setChartCollapsed(!chartCollapsed)}
            size="small"
          >
            <Panel
              header={<Text style={{ fontSize: '14px', fontWeight: '500' }}>历史数据对比</Text>}
              key="history"
            >
              <Space direction="vertical" style={{ width: '100%' }} size="small">
                <ResponsiveContainer width="100%" height={160}>
                  <LineChart data={weightData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, targetWeight * 1.1]} tick={{ fontSize: 10 }} />
                    <RechartsTooltip />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="weight" name="今日" stroke="#1890ff" />
                    <Line type="monotone" dataKey="weight" name="昨日" stroke="#d9d9d9" strokeDasharray="3 3" />
                    <Line type="monotone" dataKey="weight" name="上周同期" stroke="#52c41a" strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </Space>
            </Panel>
          </Collapse>
        </TabPane>
      </Tabs>

      {/* 团队PK模式 */}
      {isPKMode && (
        <div className="pk-mode">
          <Text strong style={{ display: 'block', margin: '8px 0', fontSize: '14px' }}>团队PK模式</Text>
          <Select value={pkOpponent} onChange={setPkOpponent} style={{ width: '100%', marginBottom: 8 }} size="small">
            {teamMembers.map((member) => (
              <Option key={member.name} value={member.name}>{member.name}</Option>
            ))}
          </Select>
          <Space direction="horizontal" style={{ width: '100%', justifyContent: 'space-between' }} size="small">
            <div className="pk-side">
              <Text strong style={{ fontSize: '14px' }}>我方</Text>
              <Text style={{ fontSize: '20px', color: '#1890ff' }}>{currentWeight.toFixed(2)} kg</Text>
              <Text type="secondary" style={{ fontSize: '12px' }}>今日: 125.5 kg</Text>
            </div>
            <div className="pk-side">
              <Text strong style={{ fontSize: '14px' }}>{pkOpponent}</Text>
              <Text style={{ fontSize: '20px', color: '#faad14' }}>
                {teamMembers.find(m => m.name === pkOpponent)?.weight.toFixed(2)} kg
              </Text>
              <Text type="secondary" style={{ fontSize: '12px' }}>今日: {teamMembers.find(m => m.name === pkOpponent)?.todayTotal.toFixed(1)} kg</Text>
            </div>
          </Space>
          <div className="pk-result">
            <Text style={{ color: currentWeight > (teamMembers.find(m => m.name === pkOpponent)?.weight || 0) ? '#52c41a' : '#ff4d4f', fontSize: '14px' }}>
              {currentWeight > (teamMembers.find(m => m.name === pkOpponent)?.weight || 0)
                ? `领先 ${(currentWeight - (teamMembers.find(m => m.name === pkOpponent)?.weight || 0)).toFixed(2)} kg`
                : `落后 ${((teamMembers.find(m => m.name === pkOpponent)?.weight || 0) - currentWeight).toFixed(2)} kg，加油！`}
            </Text>
          </div>
        </div>
      )}

      {/* 分析模态框 */}
      <Modal
        title="重量分析"
        open={showAnalysis}
        onCancel={() => setShowAnalysis(false)}
        footer={[
          <Button key="export" icon={<ExportOutlined />} size="small" onClick={exportReport}>
            导出报表
          </Button>,
          <Button key="close" type="primary" size="small" onClick={() => setShowAnalysis(false)}>
            关闭
          </Button>
        ]}
        width={600}
      >
        <Space direction="vertical" style={{ width: '100%' }} size="small">
          <Text strong style={{ fontSize: '14px' }}>分果效率热力图</Text>
          <div className="heatmap-container">
            {/* 模拟热力图 */}
            <div className="heatmap-grid">
              {Array.from({ length: 6 }).map((_, hour) => (
                <div key={hour} className="heatmap-row">
                  {teamMembers.map((member) => (
                    <div
                      key={member.name}
                      className={`heatmap-cell ${member.speed > 2.5 ? 'high' : member.speed > 2 ? 'medium' : 'low'}`}
                      title={`${member.name} - ${hour + 9}:00 - ${member.speed.toFixed(1)} kg/分钟`}
                    ></div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <Text strong style={{ marginTop: 16, fontSize: '14px' }}>批次对比分析</Text>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={batchData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" tick={{ fontSize: 10 }} />
              <YAxis domain={[0, targetWeight * 1.1]} tick={{ fontSize: 10 }} />
              <RechartsTooltip />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line type="monotone" dataKey="current" name="当前批次" stroke="#1890ff" />
              <Line type="monotone" dataKey="previous" name="上一批次" stroke="#52c41a" strokeDasharray="3 3" />
              <Line type="monotone" dataKey="average" name="平均批次" stroke="#faad14" strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
          <Text strong style={{ marginTop: 16, fontSize: '14px' }}>异常记录</Text>
          <div className="anomaly-records">
            <Text type="secondary" style={{ fontSize: '14px' }}>最近异常: {anomalyDetected ? anomalyType : '无异常'}</Text>
          </div>
        </Space>
      </Modal>
    </Card>
  );
};

export default RealTimeWeightMonitor;