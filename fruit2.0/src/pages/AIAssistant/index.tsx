import React, { useState, useEffect } from 'react';
import { Layout, Card, Button, Input, message, Typography, Avatar } from 'antd';
import { SendOutlined, AudioOutlined, HistoryOutlined, SettingOutlined, SmileOutlined } from '@ant-design/icons';

const { Content } = Layout;
const { Text, Title } = Typography;

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);

  // 初始化消息
  useEffect(() => {
    setMessages([
      {
        id: '1',
        text: '你好！我是你的智能助手，有什么可以帮你的吗？',
        isUser: false,
        timestamp: new Date(),
      },
    ]);
  }, []);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    // 添加用户消息
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    try {
      // 模拟AI响应
      await new Promise(resolve => setTimeout(resolve, 1000));

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: `我收到了你的消息："${inputValue}"。这是一个智能助手的示例响应。`,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      message.error('发送消息失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Content style={{ padding: '24px', background: '#f0f2f5' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' }}>
          {/* 头部 */}
          <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0', background: '#fafafa', borderRadius: '8px 8px 0 0' }}>
            <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
              <Avatar size={32} icon={<SmileOutlined />} />
              智能助手
            </Title>
          </div>

          {/* 消息区域 */}
          <div style={{ padding: '24px', maxHeight: 500, overflowY: 'auto' }}>
            {messages.map(message => (
              <div key={message.id} style={{ marginBottom: 16, display: 'flex', flexDirection: message.isUser ? 'row-reverse' : 'row' }}>
                <Avatar size={32} style={{ margin: '0 8px' }}>
                  {message.isUser ? '我' : 'AI'}
                </Avatar>
                <div style={{ maxWidth: '70%' }}>
                  <Card
                    size="small"
                    style={{
                      background: message.isUser ? '#e6f7ff' : '#f6f8fa',
                      border: 'none',
                      borderRadius: 8,
                      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
                    }}
                  >
                    <Text>{message.text}</Text>
                  </Card>
                  <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4, textAlign: message.isUser ? 'right' : 'left' }}>
                    {message.timestamp.toLocaleTimeString()}
                  </Text>
                </div>
              </div>
            ))}
          </div>

          {/* 输入区域 */}
          <div style={{ padding: '16px 24px', borderTop: '1px solid #f0f0f0', background: '#fafafa', borderRadius: '0 0 8px 8px' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="输入消息..."
                style={{ flex: 1 }}
                suffix={
                  <Button
                    type="text"
                    icon={<AudioOutlined />}
                    onClick={() => message.info('语音输入功能开发中')}
                  />
                }
              />
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={handleSendMessage}
                loading={loading}
              >
                发送
              </Button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <Button type="text" icon={<HistoryOutlined />} onClick={() => message.info('历史记录功能开发中')}>
                历史记录
              </Button>
              <Button type="text" icon={<SettingOutlined />} onClick={() => message.info('设置功能开发中')}>
                设置
              </Button>
            </div>
          </div>
        </div>
      </Content>
    </Layout>
  );
}
