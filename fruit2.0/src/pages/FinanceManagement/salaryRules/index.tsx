import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  message,
  Popconfirm,
  Typography,
  Row,
  Col,
  Tag,
  Divider,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
  SettingOutlined,
  DollarOutlined,
  TeamOutlined,
  ClockCircleOutlined,
  PercentageOutlined,
} from '@ant-design/icons';
import { financeApi } from '@/services/xm/financeApi';
import { userApi } from '@/services/xm/userApi';

/** 薪资规则视图模型，映射后端 XmSalaryConfig */
interface SalaryRule {
  id: string;
  department: string;
  position: string;
  baseSalary: number;
  performanceBonus: number;
  overtimeRate: number;
  badFruitStandard: number;
  rewardPerPoint: number;
  goodRateBonus: number;
  status: string;
  roleId: string;
  salaryCalcType: string;
  salaryStandard: number;
}

const { Title, Text } = Typography;
const { Option } = Select;
