import React, { useState, useRef, useEffect } from 'react';

interface CaptchaProps {
  onChange: (value: string, isValid?: boolean) => void;
  onVerify?: (isValid: boolean) => void;
}

const Captcha: React.FC<CaptchaProps> = ({ onChange, onVerify }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [captchaValue, setCaptchaValue] = useState<string>('');
  const [userInput, setUserInput] = useState<string>('');

  // 生成随机数学运算
  const generateMathOperation = (): { expression: string; result: number } => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const operators = ['+', '-', '*'];
    const operator = operators[Math.floor(Math.random() * operators.length)];
    
    let result: number;
    let expression: string;
    
    switch (operator) {
      case '+':
        result = num1 + num2;
        expression = `${num1} + ${num2}`;
        break;
      case '-':
        const max = Math.max(num1, num2);
        const min = Math.min(num1, num2);
        result = max - min;
        expression = `${max} - ${min}`;
        break;
      case '*':
        const multiplier = Math.floor(Math.random() * 5) + 1;
        const multiplicand = Math.floor(Math.random() * 5) + 1;
        result = multiplier * multiplicand;
        expression = `${multiplier} × ${multiplicand}`;
        break;
      default:
        result = num1 + num2;
        expression = `${num1} + ${num2}`;
    }
    
    return { expression, result };
  };

  // 绘制验证码
  const drawCaptcha = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const { expression, result } = generateMathOperation();
    setCaptchaValue(result.toString());
    
    // 绘制背景
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制干扰线
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `rgba(${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, 0.5)`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }
    
    // 绘制干扰点
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = `rgba(${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, ${Math.floor(Math.random() * 255)}, 0.5)`;
      ctx.beginPath();
      ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, 1, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // 绘制数学表达式
    ctx.font = '20px Arial';
    ctx.fillStyle = '#333';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(expression, canvas.width / 2, canvas.height / 2);
    
    // 刷新后清空输入和验证状态
    setUserInput('');
    onChange('', false);
    if (onVerify) onVerify(false);
  };

  // 验证用户输入（实时验证）
  const verifyInput = (input: string) => {
    const isValid = input === captchaValue;
    if (onVerify) onVerify(isValid);
    return isValid;
  };

  // 处理输入变化（实时验证）
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUserInput(value);
    
    // 实时验证
    const isValid = verifyInput(value);
    
    // 通知父组件输入值和验证结果
    onChange(value, isValid);
  };

  // 刷新验证码
  const handleRefresh = () => {
    drawCaptcha();
  };

  // 初始化
  useEffect(() => {
    drawCaptcha();
  }, []);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <input
        type="text"
        value={userInput}
        onChange={handleInputChange}
        placeholder="请输入计算结果"
        style={{
          flex: 1,
          height: '40px',
          padding: '0 12px',
          border: `1px solid ${userInput && userInput === captchaValue ? '#52c41a' : '#d9d9d9'}`,
          borderRadius: '4px',
          fontSize: '14px',
          outline: 'none',
        }}
      />
      <canvas
        ref={canvasRef}
        width={120}
        height={40}
        style={{
          border: '1px solid #d9d9d9',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
        onClick={handleRefresh}
      />
    </div>
  );
};

export default Captcha;