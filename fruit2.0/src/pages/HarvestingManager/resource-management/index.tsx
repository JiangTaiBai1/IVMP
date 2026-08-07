import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Button,
  Space,
  Input,
  Select,
  Tag,
  Modal,
  Form,
  message,
  Row,
  Col,
  Badge,
  Spin,
  Statistic,
  Descriptions,
  Tabs,
  Tooltip,
  Progress,
  Pagination,
} from 'antd';
import {
  CarOutlined,
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  UserOutlined,
  UnorderedListOutlined,
  PoweroffOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import harvestingApi from '@/services/xm/harvestingApi';
import { userApi } from '@/services/xm/userApi';

const { Option } = Select;
const { TabPane } = Tabs;

// 车辆数据接口（与数据库表 xm_vehicle 对应）
interface Vehicle {
  vehicleId: string; // 对应数据库 vehicle_id
  plateNumber: string; // 对应数据库 plate_number
  vehicleType: string; // 对应数据库 vehicle_type
  model: string; // 对应数据库 model
  loadCapacity?: number; // 对应数据库 load_capacity
  status: string; // 对应数据库 status
  ownerType?: string; // 对应数据库 owner_type
  driverId: string; // 对应数据库 driver_id
  purchaseDate: string; // 对应数据库 purchase_date
  maintenanceDate: string; // 对应数据库 maintenance_date
  nextMaintenanceDate: string; // 对应数据库 next_maintenance_date
  remark: string; // 对应数据库 remark
  createTime: string; // 对应数据库 create_time
  updateTime: string; // 对应数据库 update_time
}

// 无人机数据接口（与数据库表 xm_drone_device 对应）
interface Drone {
  droneId: string; // 对应数据库 drone_id
  droneModel: string; // 对应数据库 drone_model
  status: string; // 对应数据库 status
  maintenanceLog?: string; // 对应数据库 maintenance_log
  operatorId: string; // 对应数据库 operator_id
  updateTime: string; // 对应数据库 update_time
}

// 车辆类型映射
const vehicleTypeMap: Record<string, string> = {
  'truck': '卡车',
  'van': '厢式车',
  'pickup': '皮卡车',
  'other': '其他',
};

// 车辆状态映射（与数据库对应）
const vehicleStatusMap: Record<string, { text: string; color: string }> = {
  '空闲': { text: '空闲', color: '#22c55e' },
  '使用中': { text: '使用中', color: '#3b82f6' },
  '维修中': { text: '维修中', color: '#f97316' },
  '报废': { text: '报废', color: '#ef4444' },
  '已完成': { text: '已完成', color: '#22c55e' },
  '进行中': { text: '进行中', color: '#3b82f6' },
};

// 无人机状态映射（与数据库对应）
const droneStatusMap: Record<string, { text: string; color: string }> = {
  '空闲': { text: '空闲', color: '#22c55e' },
  '作业': { text: '作业', color: '#3b82f6' },
  '维修中': { text: '维修中', color: '#f97316' },
  '电量低': { text: '电量低', color: '#ef4444' },
};

const adjustColor = (color: string, amount: number): string => {
  if (color.startsWith('#')) {
    const hex = color.replace('#', '');
    const r = Math.max(0, Math.min(255, parseInt(hex.substring(0, 2), 16) + amount));
    const g = Math.max(0, Math.min(255, parseInt(hex.substring(2, 4), 16) + amount));
    const b = Math.max(0, Math.min(255, parseInt(hex.substring(4, 6), 16) + amount));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }
  return color;
};

const ResourceManagement: React.FC = () => {
  // 状态管理
  const [activeTab, setActiveTab] = useState('vehicle');
  
  // 车辆相关状态
  const [vehicleList, setVehicleList] = useState<Vehicle[]>([]);
  const [vehicleLoading, setVehicleLoading] = useState(false);
  const [vehicleParams, setVehicleParams] = useState({
    pageNum: 1,
    pageSize: 10,
    keyword: '',
    status: '',
    vehicleType: '',
  });
  const [vehicleModalVisible, setVehicleModalVisible] = useState(false);
  const [vehicleDetailVisible, setVehicleDetailVisible] = useState(false);
  const [currentVehicle, setCurrentVehicle] = useState<Vehicle | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [vehicleForm] = Form.useForm();
  const [vehicleTotal, setVehicleTotal] = useState(0);
  // 司机列表
  const [driverList, setDriverList] = useState<{ value: string; label: string }[]>([]);
  
  // 无人机相关状态
  const [droneList, setDroneList] = useState<Drone[]>([]);
  const [droneLoading, setDroneLoading] = useState(false);
  const [droneParams, setDroneParams] = useState({
    pageNum: 1,
    pageSize: 10,
    keyword: '',
    status: '',
  });
  const [droneModalVisible, setDroneModalVisible] = useState(false);
  const [droneDetailVisible, setDroneDetailVisible] = useState(false);
  const [currentDrone, setCurrentDrone] = useState<Drone | null>(null);
  const [droneForm] = Form.useForm();
  const [droneTotal, setDroneTotal] = useState(0);
  // 无人机操作员列表
  const [operatorList, setOperatorList] = useState<{ value: string; label: string }[]>([]);

  // 无人机机队统计
  const [droneStats, setDroneStats] = useState<{
    total: number; idle: number; working: number;
    maintenance: number; other: number; safeStock: number; belowSafe: boolean;
  }>({ total: 0, idle: 0, working: 0, maintenance: 0, other: 0, safeStock: 5, belowSafe: false });

  // 获取车辆列表
  const fetchVehicleList = async () => {
    try {
      setVehicleLoading(true);
      
      // 构建查询参数
      const params = {
        pageNum: vehicleParams.pageNum,
        pageSize: vehicleParams.pageSize,
        keyword: vehicleParams.keyword,
        status: vehicleParams.status,
        vehicleType: vehicleParams.vehicleType,
      };
      
      console.log('===== 车辆搜索请求 =====');
      console.log('请求时间:', new Date().toLocaleTimeString());
      console.log('请求参数:', params);
      console.log('keyword是否为空:', !params.keyword);
      console.log('========================');
      
      // 调用真实API
      const response = await harvestingApi.getVehicleList(params);
      
      console.log('===== 车辆搜索响应 =====');
      console.log('响应时间:', new Date().toLocaleTimeString());
      console.log('响应数据:', response);
      console.log('响应是否包含list:', response && response.list !== undefined);
      console.log('响应是否为数组:', Array.isArray(response));
      console.log('========================');
      
      // 响应拦截器已经处理了数据格式
      let vehicles: any[] = [];
      let total = 0;
      
      if (response && response.list !== undefined) {
        // 分页数据格式
        vehicles = response.list || [];
        total = response.total || 0;
        console.log('获取车辆列表成功:', vehicles.length, '条记录');
      } else if (Array.isArray(response)) {
        // 直接返回数组的格式
        vehicles = response;
        total = response.length;
        console.log('获取车辆列表成功:', response.length, '条记录');
      } else {
        console.error('获取车辆列表失败:', response);
        message.error('获取车辆列表失败: 数据格式错误');
        setVehicleLoading(false);
        return;
      }
      
      // 前端本地搜索过滤
      const { keyword, status, vehicleType } = vehicleParams;
      let filteredVehicles = vehicles;
      
      if (keyword) {
        const lowerKeyword = keyword.toLowerCase();
        filteredVehicles = filteredVehicles.filter(v => {
          const plateNumber = (v.plateNumber || '').toLowerCase();
          const driverId = (v.driverId || '').toLowerCase();
          const model = (v.model || '').toLowerCase();
          return plateNumber.includes(lowerKeyword) || 
                 driverId.includes(lowerKeyword) || 
                 model.includes(lowerKeyword);
        });
        console.log('关键词过滤后:', filteredVehicles.length, '条记录');
      }
      
      if (status) {
        filteredVehicles = filteredVehicles.filter(v => v.status === status);
        console.log('状态过滤后:', filteredVehicles.length, '条记录');
      }
      
      if (vehicleType) {
        filteredVehicles = filteredVehicles.filter(v => v.vehicleType === vehicleType);
        console.log('车辆类型过滤后:', filteredVehicles.length, '条记录');
      }
      
      setVehicleList(filteredVehicles);
      setVehicleTotal(filteredVehicles.length);
      
      setVehicleLoading(false);
    } catch (error) {
      console.error('获取车辆列表异常:', error);
      message.error(`获取车辆列表失败: ${error.message || '网络错误'}`);
      setVehicleLoading(false);
    }
  };

  // 获取无人机列表
  const fetchDroneList = async () => {
    try {
      setDroneLoading(true);
      
      // 构建查询参数
      const params = {
        pageNum: droneParams.pageNum,
        pageSize: droneParams.pageSize,
        keyword: droneParams.keyword,
        status: droneParams.status,
      };
      
      console.log('请求无人机列表参数:', params);
      
      // 调用真实API
      const response = await harvestingApi.getDeviceList(params);
      
      console.log('无人机列表响应:', response);
      
      // 响应拦截器已经处理了数据格式
      if (response && response.list !== undefined) {
        // 分页数据格式
        const drones = response.list || [];
        setDroneList(drones);
        setDroneTotal(response.total || 0);
        console.log('获取无人机列表成功:', drones.length, '条记录');
      } else if (Array.isArray(response)) {
        // 直接返回数组的格式
        setDroneList(response);
        setDroneTotal(response.length);
        console.log('获取无人机列表成功:', response.length, '条记录');
      } else {
        console.error('获取无人机列表失败:', response);
        message.error('获取无人机列表失败: 数据格式错误');
      }
      
      setDroneLoading(false);
    } catch (error) {
      console.error('获取无人机列表异常:', error);
      message.error(`获取无人机列表失败: ${error.message || '网络错误'}`);
      setDroneLoading(false);
    }
  };

  // 获取无人机机队统计
  const fetchDroneStats = async () => {
    try {
      const res = await harvestingApi.getDroneStats();
      if (res) {
        setDroneStats({
          total: Number(res.total) || 0,
          idle: Number(res.idle) || 0,
          working: Number(res.working) || 0,
          maintenance: Number(res.maintenance) || 0,
          other: Number(res.other) || 0,
          safeStock: Number(res.safeStock) || 5,
          belowSafe: Boolean(res.belowSafe),
        });
      }
    } catch (e) {
      console.error('获取无人机统计失败:', e);
    }
  };

  // 加载司机列表（筛选角色为司机的用户）
  const fetchDriverList = async () => {
    try {
      // 并行获取用户列表和角色列表（与员工管理页面相同逻辑）
      const [userResponse, roleResponse] = await Promise.all([
        userApi.getUserListDetail({ pageSize: 1000 }),
        userApi.getRoleList({ pageNum: 1, pageSize: 100 })
      ]);
      
      // 处理用户列表数据
      let users: any[] = [];
      if (userResponse && userResponse.list) {
        users = userResponse.list;
      } else if (userResponse && (userResponse.code === 200 || userResponse.data || userResponse.rows)) {
        users = userResponse.rows || userResponse.data?.rows || userResponse.data?.list || userResponse.data || [];
      }
      
      // 处理角色列表数据
      let roles: any[] = [];
      if (roleResponse && roleResponse.list) {
        roles = roleResponse.list;
      } else if (roleResponse && (roleResponse.code === 200 || roleResponse.data || roleResponse.rows)) {
        roles = roleResponse.rows || roleResponse.data?.rows || roleResponse.data?.list || roleResponse.data || [];
      }
      
      // 统一用户字段名
      users = users.map((item: any) => ({
        ...item,
        userId: item.userId,
        userName: item.userName,
        roleId: String(item.roleId || ''),
      }));
      
      // 统一角色字段名
      roles = roles.map((item: any) => ({
        roleId: String(item.roleId || ''),
        roleName: item.roleName || '未知角色',
      }));
      
      // 为用户添加角色名称
      const usersWithRole = users.map((user: any) => {
        const role = roles.find((r: any) => r.roleId === user.roleId);
        return {
          ...user,
          roleName: role ? role.roleName : user.roleName || '未知角色',
        };
      });
      
      // 筛选角色为司机的用户（与员工管理页面一致）
      const drivers = usersWithRole
        .filter((user: any) => {
          const roleName = user.roleName || '';
          const account = user.account || '';
          // 只保留司机角色，排除管理员
          return roleName === '司机' && 
                 account !== 'admin' && 
                 account !== 'administrator';
        })
        .map((user: any) => ({
          value: user.userId || '',
          label: `${user.userId || ''} - ${user.userName || '未知姓名'}`,
        })).filter((item: any) => item.value);
      
      console.log('司机列表:', drivers);
      setDriverList(drivers);
    } catch (error) {
      console.error('加载司机列表失败:', error);
      // 使用模拟数据
      setDriverList([
        { value: 'SJ001', label: 'SJ001 - 张三' },
        { value: 'SJ002', label: 'SJ002 - 李四' },
        { value: 'SJ003', label: 'SJ003 - 王五' },
      ]);
    }
  };

  // 加载无人机操作员列表（筛选角色为无人机操作员的用户）
  const fetchOperatorList = async () => {
    try {
      // 并行获取用户列表和角色列表
      const [userResponse, roleResponse] = await Promise.all([
        userApi.getUserListDetail({ pageSize: 1000 }),
        userApi.getRoleList({ pageNum: 1, pageSize: 100 })
      ]);
      
      // 处理用户列表数据
      let users: any[] = [];
      if (userResponse && userResponse.list) {
        users = userResponse.list;
      } else if (userResponse && (userResponse.code === 200 || userResponse.data || userResponse.rows)) {
        users = userResponse.rows || userResponse.data?.rows || userResponse.data?.list || userResponse.data || [];
      }
      
      // 处理角色列表数据
      let roles: any[] = [];
      if (roleResponse && roleResponse.list) {
        roles = roleResponse.list;
      } else if (roleResponse && (roleResponse.code === 200 || roleResponse.data || roleResponse.rows)) {
        roles = roleResponse.rows || roleResponse.data?.rows || roleResponse.data?.list || roleResponse.data || [];
      }
      
      // 统一用户字段名
      users = users.map((item: any) => ({
        ...item,
        userId: item.userId,
        userName: item.userName,
        roleId: String(item.roleId || ''),
      }));
      
      // 统一角色字段名
      roles = roles.map((item: any) => ({
        roleId: String(item.roleId || ''),
        roleName: item.roleName || '未知角色',
      }));
      
      // 为用户添加角色名称
      const usersWithRole = users.map((user: any) => {
        const role = roles.find((r: any) => r.roleId === user.roleId);
        return {
          ...user,
          roleName: role ? role.roleName : user.roleName || '未知角色',
        };
      });
      
      // 筛选角色为无人机操作员的用户
      const operators = usersWithRole
        .filter((user: any) => {
          const roleName = user.roleName || '';
          const account = user.account || '';
          // 只保留无人机操作员角色，排除管理员
          return (roleName === '无人机操作员' || roleName.includes('无人机')) && 
                 account !== 'admin' && 
                 account !== 'administrator';
        })
        .map((user: any) => ({
          value: user.userId || '',
          label: `${user.userId || ''} - ${user.userName || '未知姓名'}`,
        })).filter((item: any) => item.value);
      
      console.log('无人机操作员列表:', operators);
      setOperatorList(operators);
    } catch (error) {
      console.error('加载无人机操作员列表失败:', error);
      // 使用模拟数据
      setOperatorList([
        { value: 'OP001', label: 'OP001 - 赵六' },
        { value: 'OP002', label: 'OP002 - 钱七' },
        { value: 'OP003', label: 'OP003 - 孙八' },
      ]);
    }
  };

  // 生成无人机ID（按DRONE001规律）
  const generateDroneId = () => {
    const maxId = droneList.reduce((max, drone) => {
      const id = drone.droneId || '';
      const match = id.match(/^DRONE(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        return Math.max(max, num);
      }
      return max;
    }, 0);
    const nextNum = maxId + 1;
    return `DRONE${String(nextNum).padStart(3, '0')}`;
  };

  // 初始化加载
  useEffect(() => {
    fetchDriverList();
    fetchOperatorList();
    if (activeTab === 'vehicle') {
      fetchVehicleList();
    } else {
      fetchDroneList();
      fetchDroneStats();
    }
  }, [activeTab, vehicleParams, droneParams]);

  // 车辆相关方法
  const handleVehicleSearch = () => {
    setVehicleParams({ ...vehicleParams, pageNum: 1 });
    // 直接调用搜索，确保参数变化后立即获取数据
    fetchVehicleList();
  };

  // 防抖搜索函数
  const debouncedVehicleSearch = (() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
      timer = setTimeout(() => {
        fetchVehicleList();
      }, 300);
    };
  })();

  const handleVehicleReset = () => {
    setVehicleParams({
      pageNum: 1,
      pageSize: 10,
      keyword: '',
      status: '',
      vehicleType: '',
    });
  };

  const handleVehicleTableChange = (pagination: any) => {
    setVehicleParams({
      ...vehicleParams,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    });
  };

  const handleOpenVehicleModal = (vehicle?: any) => {
    // 从运输任务记录中提取车辆信息
    const vehicleInfo = {
      vehicleId: vehicle?.taskId || '',
      plateNumber: vehicle?.carLicense || vehicle?.plateNumber || '',
      vehicleType: 'truck', // 假设默认为卡车
      model: '默认车型', // 假设默认车型
      loadCapacity: 1000, // 假设默认载重
      status: vehicle?.taskStatus || '空闲',
      ownerType: '自有', // 假设默认为自有
      driverId: vehicle?.driverId || '',
      purchaseDate: vehicle?.startTime || dayjs().format('YYYY-MM-DD'),
      maintenanceDate: vehicle?.startTime || dayjs().format('YYYY-MM-DD'),
      nextMaintenanceDate: dayjs().add(30, 'day').format('YYYY-MM-DD'),
      remark: vehicle?.remark || '',
      createTime: vehicle?.createTime || new Date().toISOString(),
      updateTime: vehicle?.updateTime || new Date().toISOString(),
    };
    
    if (vehicle) {
      // 编辑模式
      setIsEditMode(true);
      setCurrentVehicle(vehicleInfo);
      vehicleForm.setFieldsValue({
        plateNumber: vehicleInfo.plateNumber,
        vehicleType: vehicleInfo.vehicleType,
        model: vehicleInfo.model,
        loadCapacity: vehicleInfo.loadCapacity,
        status: vehicleInfo.status,
        ownerType: vehicleInfo.ownerType,
        driverId: vehicleInfo.driverId,
        purchaseDate: vehicleInfo.purchaseDate,
        maintenanceDate: vehicleInfo.maintenanceDate,
        nextMaintenanceDate: vehicleInfo.nextMaintenanceDate,
        remark: vehicleInfo.remark,
      });
    } else {
      // 新增模式
      setIsEditMode(false);
      setCurrentVehicle(null);
      vehicleForm.resetFields();
    }
    setVehicleModalVisible(true);
  };

  const handleViewVehicleDetail = async (vehicle: any) => {
    try {
      const vehicleId = vehicle?.vehicleId || vehicle?.taskId || '';
      console.log('获取车辆详情，ID:', vehicleId);
      
      // 使用路径参数方式调用API
      const response = await harvestingApi.getVehicleDetail(vehicleId);
      console.log('车辆详情API响应:', response);
      
      const vehicleData = response.data || response;
      console.log('车辆详情数据:', vehicleData);
      
      const vehicleInfo = {
        vehicleId: vehicleData.vehicleId || vehicleId,
        plateNumber: vehicleData.plateNumber || vehicleData.carLicense || '',
        vehicleType: vehicleData.vehicleType || 'truck',
        model: vehicleData.model || '默认车型',
        loadCapacity: vehicleData.loadCapacity || 1000,
        status: vehicleData.status || vehicle.taskStatus || '空闲',
        ownerType: vehicleData.ownerType || '自有',
        driverId: vehicleData.driverId || '',
        purchaseDate: vehicleData.purchaseDate || dayjs().format('YYYY-MM-DD'),
        maintenanceDate: vehicleData.maintenanceDate || dayjs().format('YYYY-MM-DD'),
        nextMaintenanceDate: vehicleData.nextMaintenanceDate || dayjs().add(30, 'day').format('YYYY-MM-DD'),
        remark: vehicleData.remark || '',
        createTime: vehicleData.createTime || new Date().toISOString(),
        updateTime: vehicleData.updateTime || new Date().toISOString(),
      };
      
      setCurrentVehicle(vehicleInfo);
      setVehicleDetailVisible(true);
    } catch (error) {
      console.error('获取车辆详情失败:', error);
      // 如果API调用失败，使用本地数据
      const vehicleInfo = {
        vehicleId: vehicle?.vehicleId || vehicle?.taskId || '',
        plateNumber: vehicle?.carLicense || vehicle?.plateNumber || '',
        vehicleType: vehicle?.vehicleType || 'truck',
        model: vehicle?.model || '默认车型',
        loadCapacity: vehicle?.loadCapacity || 1000,
        status: vehicle?.status || vehicle?.taskStatus || '空闲',
        ownerType: vehicle?.ownerType || '自有',
        driverId: vehicle?.driverId || '',
        purchaseDate: vehicle?.purchaseDate || vehicle?.startTime || dayjs().format('YYYY-MM-DD'),
        maintenanceDate: vehicle?.maintenanceDate || vehicle?.startTime || dayjs().format('YYYY-MM-DD'),
        nextMaintenanceDate: vehicle?.nextMaintenanceDate || dayjs().add(30, 'day').format('YYYY-MM-DD'),
        remark: vehicle?.remark || '',
        createTime: vehicle?.createTime || new Date().toISOString(),
        updateTime: vehicle?.updateTime || new Date().toISOString(),
      };
      
      setCurrentVehicle(vehicleInfo);
      setVehicleDetailVisible(true);
    }
  };

  // 生成车辆ID（按VEHICLE001规律）
  const generateVehicleId = () => {
    const maxId = vehicleList.reduce((max, vehicle) => {
      const id = vehicle.vehicleId || '';
      const match = id.match(/^VEHICLE(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        return Math.max(max, num);
      }
      return max;
    }, 0);
    const nextNum = maxId + 1;
    return `VEHICLE${String(nextNum).padStart(3, '0')}`;
  };

  const handleSaveVehicle = async () => {
    vehicleForm.validateFields().then(async (values) => {
      try {
        // 构建车辆数据，确保所有字段都有值且格式正确
        const vehicleId = currentVehicle?.vehicleId || generateVehicleId();
        const now = dayjs().format('YYYY-MM-DD HH:mm:ss');
        
        // 使用驼峰格式的字段名，与后端Java Bean字段一致
        const vehicleData = {
          vehicleId: vehicleId,
          plateNumber: values.plateNumber || '',
          vehicleType: values.vehicleType || 'truck',
          model: values.model || '',
          loadCapacity: values.loadCapacity ? Number(values.loadCapacity) : 0,
          status: values.status || '0',
          ownerType: values.ownerType || '公司',
          driverId: values.driverId || '',
          purchaseDate: values.purchaseDate || dayjs().format('YYYY-MM-DD'),
          maintenanceDate: values.maintenanceDate || dayjs().format('YYYY-MM-DD'),
          nextMaintenanceDate: values.nextMaintenanceDate || dayjs().add(30, 'day').format('YYYY-MM-DD'),
          remark: values.remark || '',
          createTime: now,
          updateTime: now,
        };
        
        console.log('保存车辆数据(驼峰格式):', JSON.stringify(vehicleData, null, 2));
        console.log('isEditMode:', isEditMode);
        console.log('currentVehicle:', currentVehicle);
        
        if (isEditMode) {
          // 编辑模式
          console.log('执行编辑操作 - PUT /xm/vehicle');
          await harvestingApi.updateVehicle(vehicleData);
          message.success('车辆信息更新成功');
        } else {
          // 新增模式
          console.log('执行新增操作 - POST /xm/vehicle');
          await harvestingApi.createVehicle(vehicleData);
          message.success('车辆信息添加成功');
        }
        
        setVehicleModalVisible(false);
        fetchVehicleList();
      } catch (error: any) {
        console.error('保存车辆信息失败:', error);
        console.error('错误详情:', error.response || error.message);
        message.error(`保存车辆信息失败: ${error.message || '未知错误'}`);
      }
    }).catch(info => {
      console.log('验证失败:', info);
    });
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除该车辆吗？',
      onOk: async () => {
        try {
          await harvestingApi.deleteVehicle(vehicleId);
          message.success('车辆删除成功');
          fetchVehicleList();
        } catch (error) {
          console.error('删除车辆失败:', error);
          message.error('删除车辆失败');
        }
      },
    });
  };

  // 无人机相关方法
  const handleDroneSearch = () => {
    setDroneParams({ ...droneParams, pageNum: 1 });
    fetchDroneList();
  };

  const handleDroneReset = () => {
    setDroneParams({
      pageNum: 1,
      pageSize: 10,
      keyword: '',
      status: '',
    });
    fetchDroneList();
  };

  const handleDroneTableChange = (pagination: any) => {
    setDroneParams({
      ...droneParams,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    });
    fetchDroneList();
  };

  const handleOpenDroneModal = (drone?: Drone) => {
    setCurrentDrone(drone);
    if (drone) {
      droneForm.setFieldsValue({
        droneId: drone.droneId,
        droneModel: drone.droneModel,
        status: drone.status,
        maintenanceLog: drone.maintenanceLog,
        operatorId: drone.operatorId,
      });
    } else {
      // 新增时自动生成无人机ID
      const newId = generateDroneId();
      droneForm.setFieldsValue({
        droneId: newId,
      });
    }
    setDroneModalVisible(true);
  };

  const handleViewDroneDetail = (drone: Drone) => {
    setCurrentDrone(drone);
    setDroneDetailVisible(true);
  };

  const handleSaveDrone = () => {
    droneForm.validateFields().then(async values => {
      try {
        if (currentDrone) {
          // 更新无人机
          await harvestingApi.updateDevice({ ...values, droneId: currentDrone.droneId });
          message.success('修改成功');
        } else {
          // 新增无人机
          await harvestingApi.createDevice(values);
          message.success('新增成功');
        }
        setDroneModalVisible(false);
        fetchDroneList();
      } catch (error) {
        console.error('保存无人机失败:', error);
        message.error('保存无人机失败');
      }
    }).catch(info => {
      console.log('验证失败:', info);
    });
  };

  const handleDeleteDrone = (droneId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除该无人机吗？',
      onOk: async () => {
        try {
          await harvestingApi.deleteDevice(droneId);
          message.success('删除成功');
          fetchDroneList();
        } catch (error) {
          console.error('删除无人机失败:', error);
          message.error('删除无人机失败');
        }
      },
    });
  };

  // 车辆表格列定义
  const vehicleColumns = [
    {
      title: '车辆信息',
      key: 'info',
      width: 200,
      render: (_: any, record: any) => {
        // 从记录中提取车辆信息
        const plateNumber = record.carLicense || record.plateNumber || '-';
        // 使用车辆类型映射，尝试多个可能的字段名
        const vehicleType = record.vehicleType || record.carType || record.type || 'truck';
        const vehicleTypeName = vehicleTypeMap[vehicleType] || vehicleType;
        // 不显示默认车型，只在有实际值时显示
        const model = record.model || record.carModel || '';
        // 使用车辆状态映射，优先从车辆字段获取状态
        const status = record.status || record.taskStatus || record.vehicleStatus || '空闲';
        
        return (
          <div style={{ padding: '8px 0' }}>
            <div style={{ marginBottom: 4 }}>
              <Space size={6} wrap>
                <Badge status={vehicleStatusMap[status]?.color || 'default'} text={vehicleStatusMap[status]?.text || status} />
                <Tag color="blue" style={{ fontSize: 12 }}>{vehicleTypeName}</Tag>
              </Space>
            </div>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{plateNumber}</div>
            {model && model !== '默认车型' && (
              <div style={{ fontSize: 12, color: '#666' }}>{model}</div>
            )}
          </div>
        );
      }
    },
    {
      title: '驾驶员',
      key: 'driverId',
      width: 100,
      render: (_: any, record: any) => {
        const driverId = record.driverId || record.DriverId || '';
        // 根据driverId查找司机名字
        const driver = driverList.find(d => d.value === driverId);
        const driverName = driver ? driver.label : (driverId || '-');
        return (
          <div style={{ padding: '8px 0', fontSize: 13 }}>{driverName}</div>
        );
      }
    },
    {
      title: '载重(kg)',
      key: 'loadCapacity',
      width: 80,
      render: (_: any, record: any) => {
        // 从运输任务中提取载重信息，假设默认值为 1000
        const loadCapacity = 1000;
        return (
          <div style={{ padding: '8px 0', fontSize: 13 }}>{loadCapacity}</div>
        );
      }
    },
    {
      title: '下次保养',
      key: 'nextMaintenanceDate',
      width: 120,
      render: (_: any, record: any) => {
        // 从运输任务中提取下次保养日期，假设为当前日期后30天
        const nextMaintenanceDate = dayjs().add(30, 'day').format('YYYY-MM-DD');
        return (
          <div style={{ padding: '8px 0' }}>
            <Space size={4} align="center">
              <CalendarOutlined style={{ color: '#999', fontSize: 13 }} />
              <span style={{ fontSize: 12, color: '#666' }}>
                {nextMaintenanceDate}
              </span>
            </Space>
          </div>
        );
      }
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: Vehicle) => (
        <div style={{ padding: '8px 0' }}>
          <Space size={8} align="center">
            <Tooltip title="查看">
              <Button
                type="link"
                icon={<EyeOutlined />}
                size="small"
                onClick={() => handleViewVehicleDetail(record)}
              />
            </Tooltip>
            <Tooltip title="编辑">
              <Button
                type="link"
                icon={<EditOutlined />}
                size="small"
                onClick={() => handleOpenVehicleModal(record)}
              />
            </Tooltip>
            <Tooltip title="删除">
              <Button
                type="link"
                danger
                icon={<DeleteOutlined />}
                size="small"
                onClick={() => handleDeleteVehicle(record.vehicleId)}
              />
            </Tooltip>
          </Space>
        </div>
      )
    }
  ];

  // 无人机表格列定义
  const droneColumns = [
    {
      title: '无人机信息',
      key: 'info',
      width: 200,
      render: (_: any, record: Drone) => (
        <div style={{ padding: '8px 0' }}>
          <div style={{ marginBottom: 4 }}>
            <Space size={6} wrap>
              <Badge status={droneStatusMap[record.status]?.color || 'default'} text={droneStatusMap[record.status]?.text || record.status} />
              <Tag color="blue" style={{ fontSize: 12 }}>{record.droneModel || '-'}</Tag>
            </Space>
          </div>
          <div style={{ fontWeight: 600, fontSize: 13 }}>{record.droneId || '-'}</div>
        </div>
      )
    },
    {
      title: '操作员ID',
      dataIndex: 'operatorId',
      key: 'operatorId',
      width: 100,
      render: (operatorId: string) => (
        <div style={{ padding: '8px 0', fontSize: 13 }}>{operatorId || '-'}</div>
      )
    },
    {
      title: '维护记录',
      dataIndex: 'maintenanceLog',
      key: 'maintenanceLog',
      width: 220,
      ellipsis: true,
      render: (maintenanceLog: string) => (
        <div style={{ padding: '8px 0' }}>
          <Tooltip title={maintenanceLog}>
            <span style={{ fontSize: 12, color: '#666', lineHeight: '1.4' }}>{maintenanceLog || '-'}</span>
          </Tooltip>
        </div>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, record: Drone) => (
        <div style={{ padding: '8px 0' }}>
          <Space size={8} align="center">
            <Tooltip title="查看">
              <Button
                type="link"
                icon={<EyeOutlined />}
                size="small"
                onClick={() => handleViewDroneDetail(record)}
              />
            </Tooltip>
            <Tooltip title="编辑">
              <Button
                type="link"
                icon={<EditOutlined />}
                size="small"
                onClick={() => handleOpenDroneModal(record)}
              />
            </Tooltip>
            <Tooltip title="删除">
              <Button
                type="link"
                danger
                icon={<DeleteOutlined />}
                size="small"
                onClick={() => handleDeleteDrone(record.droneId)}
              />
            </Tooltip>
          </Space>
        </div>
      )
    }
  ];

  // 获取车辆状态
  const getVehicleStatus = (item: any) => {
    return item.status || item.taskStatus || item.vehicleStatus || '空闲';
  };

  // 统计数据
  const getVehicleStatistics = () => {
    const totalVehicles = vehicleList.length;
    const idleVehicles = vehicleList.filter(item => getVehicleStatus(item) === '空闲').length;
    const usingVehicles = vehicleList.filter(item => getVehicleStatus(item) === '使用中' || getVehicleStatus(item) === '作业' || getVehicleStatus(item) === '进行中').length;
    const maintenanceVehicles = vehicleList.filter(item => getVehicleStatus(item) === '维修中').length;
    
    return {
      totalVehicles,
      idleVehicles,
      usingVehicles,
      maintenanceVehicles,
    };
  };

  const getDroneStatistics = () => {
    const totalDrones = droneList.length;
    const idleDrones = droneList.filter(item => item.status === '空闲').length;
    const usingDrones = droneList.filter(item => item.status === '使用中' || item.status === '作业').length;
    const maintenanceDrones = droneList.filter(item => item.status === '维修中').length;
    
    return {
      totalDrones,
      idleDrones,
      usingDrones,
      maintenanceDrones,
    };
  };

  const vehicleStats = getVehicleStatistics();
  const droneListStats = getDroneStatistics();

  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.textContent = `
      .stat-card {
        border-radius: 20px !important;
        transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), box-shadow 0.4s ease !important;
        border: none !important;
        overflow: hidden;
        position: relative;
      }
      .stat-card:hover {
        transform: translateY(-8px);
      }
      .stat-card-1 {
        background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%) !important;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
      }
      .stat-card-2 {
        background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%) !important;
        box-shadow: 0 4px 20px rgba(251, 191, 36, 0.15);
      }
      .stat-card-3 {
        background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%) !important;
        box-shadow: 0 4px 20px rgba(59, 130, 246, 0.15);
      }
      .stat-card-4 {
        background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%) !important;
        box-shadow: 0 4px 20px rgba(16, 185, 129, 0.15);
      }
      .stat-card-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 24px;
      }
      .stat-icon-wrapper {
        width: 64px;
        height: 64px;
        border-radius: 16px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28px;
        color: #fff;
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
      }
      .stat-card-2 .stat-icon-wrapper {
        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
      }
      .stat-card-3 .stat-icon-wrapper {
        background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
      }
      .stat-card-4 .stat-icon-wrapper {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
      }
      .stat-info {
        flex: 1;
        margin-right: 16px;
      }
      .stat-label {
        font-size: 14px;
        color: #6b7280;
        margin-bottom: 8px;
      }
      .stat-value {
        font-size: 36px;
        font-weight: 700;
        color: #1f2937;
      }
      .stat-unit {
        font-size: 12px;
        color: #9ca3af;
        margin-top: 4px;
      }
      .chart-card {
        background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%) !important;
        border-radius: 20px !important;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08) !important;
        border: 1px solid rgba(255, 255, 255, 0.8) !important;
        overflow: hidden;
        backdrop-filter: blur(10px);
      }
      .chart-card:hover {
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.12) !important;
        transform: translateY(-2px);
        transition: all 0.3s ease;
      }
      .chart-card .ant-card-head {
        background: linear-gradient(135deg, #1e293b 0%, #334155 100%) !important;
        border-bottom: none !important;
        padding: 20px 24px !important;
      }
      .chart-card .ant-card-head-title {
        color: #fff !important;
        font-weight: 600 !important;
        font-size: 15px !important;
      }
    `;
    document.head.appendChild(styleElement);
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  return (
    <div style={{ padding: 24, background: 'linear-gradient(135deg, #f8fafc 0%, #f0f9ff 100%)', minHeight: '100vh' }}>
      {/* 统计卡片 */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {activeTab === 'vehicle' ? (
          <>
            <Col xs={24} sm={6}>
              <Card 
                className="stat-card stat-card-1"
                hoverable
              >
                <div className="stat-card-content">
                  <div className="stat-icon-wrapper">
                    <CarOutlined />
                  </div>
                  <div className="stat-info">
                    <div className="stat-label">总车辆数</div>
                    <div className="stat-value">{vehicleStats.totalVehicles}</div>
                    <div className="stat-unit">辆</div>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card 
                className="stat-card stat-card-2"
                hoverable
              >
                <div className="stat-card-content">
                  <div className="stat-icon-wrapper">
                    <CheckCircleOutlined />
                  </div>
                  <div className="stat-info">
                    <div className="stat-label">闲置</div>
                    <div className="stat-value">{vehicleStats.idleVehicles}</div>
                    <div className="stat-unit">辆</div>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card 
                className="stat-card stat-card-3"
                hoverable
              >
                <div className="stat-card-content">
                  <div className="stat-icon-wrapper">
                    <CarOutlined />
                  </div>
                  <div className="stat-info">
                    <div className="stat-label">使用中</div>
                    <div className="stat-value">{vehicleStats.usingVehicles}</div>
                    <div className="stat-unit">辆</div>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card 
                className="stat-card stat-card-4"
                hoverable
              >
                <div className="stat-card-content">
                  <div className="stat-icon-wrapper">
                    <WarningOutlined />
                  </div>
                  <div className="stat-info">
                    <div className="stat-label">维修中</div>
                    <div className="stat-value">{vehicleStats.maintenanceVehicles}</div>
                    <div className="stat-unit">辆</div>
                  </div>
                </div>
              </Card>
            </Col>
          </>
        ) : (
          <>
            <Col xs={24} sm={6}>
              <Card className="stat-card stat-card-1" hoverable>
                <div className="stat-card-content">
                  <div className="stat-icon-wrapper">
                    <UnorderedListOutlined />
                  </div>
                  <div className="stat-info">
                    <div className="stat-label">总无人机数</div>
                    <div className="stat-value">{droneListStats.totalDrones}</div>
                    <div className="stat-unit">架</div>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card className="stat-card stat-card-2" hoverable>
                <div className="stat-card-content">
                  <div className="stat-icon-wrapper">
                    <CheckCircleOutlined />
                  </div>
                  <div className="stat-info">
                    <div className="stat-label">闲置</div>
                    <div className="stat-value">{droneListStats.idleDrones}</div>
                    <div className="stat-unit">架</div>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card className="stat-card stat-card-3" hoverable>
                <div className="stat-card-content">
                  <div className="stat-icon-wrapper">
                    <UnorderedListOutlined />
                  </div>
                  <div className="stat-info">
                    <div className="stat-label">使用中</div>
                    <div className="stat-value">{droneListStats.usingDrones}</div>
                    <div className="stat-unit">架</div>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={6}>
              <Card className="stat-card stat-card-4" hoverable>
                <div className="stat-card-content">
                  <div className="stat-icon-wrapper">
                    <WarningOutlined />
                  </div>
                  <div className="stat-info">
                    <div className="stat-label">维修中</div>
                    <div className="stat-value">{droneListStats.maintenanceDrones}</div>
                    <div className="stat-unit">架</div>
                  </div>
                </div>
              </Card>
            </Col>
          </>
        )}
      </Row>

      {/* 状态分布卡片 */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        {activeTab === 'vehicle' ? (
          <>
            <Col span={12}>
              <div 
                className="chart-card"
                style={{ 
                  borderRadius: 20, 
                  boxShadow: '0 6px 24px rgba(0,0,0,0.08)',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  padding: '24px',
                  background: '#fff'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ 
                    width: '8px', 
                    height: '20px', 
                    background: 'linear-gradient(180deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '4px',
                    marginRight: '12px'
                  }} />
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>车辆状态分布</h3>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                  {Object.entries(vehicleStatusMap).map(([key, value], index) => {
                    const count = vehicleList.filter(item => getVehicleStatus(item) === key).length;
                    const percent = vehicleList.length > 0 ? Math.round((count / vehicleList.length) * 100) : 0;
                    const colors = ['#667eea', '#f093fb', '#4facfe', '#00f2fe', '#f5576c', '#43e97b'];
                    const color = colors[index % colors.length];
                    
                    return (
                      <div 
                        key={key} 
                        style={{ 
                          padding: '16px', 
                          borderRadius: 12,
                          background: `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`,
                          border: `1px solid ${color}20`
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <span style={{ fontSize: '13px', color: '#475569', fontWeight: 500 }}>{value.text}</span>
                          <div style={{ 
                            width: '20px', 
                            height: '20px', 
                            borderRadius: '50%', 
                            background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <span style={{ fontSize: '10px', color: '#fff', fontWeight: 'bold' }}>{count}</span>
                          </div>
                        </div>
                        <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                          <div 
                            style={{ 
                              height: '100%', 
                              width: `${percent}%`,
                              background: `linear-gradient(90deg, ${color} 0%, ${color}cc 100%)`,
                              borderRadius: '3px',
                              transition: 'width 0.5s ease'
                            }} 
                          />
                        </div>
                        <div style={{ textAlign: 'right', marginTop: '4px' }}>
                          <span style={{ fontSize: '11px', color: '#94a3b8' }}>{percent}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Col>
            <Col span={12}>
              <div 
                className="chart-card"
                style={{ 
                  borderRadius: 20, 
                  boxShadow: '0 6px 24px rgba(0,0,0,0.08)',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  padding: '24px',
                  background: '#fff'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ 
                    width: '8px', 
                    height: '20px', 
                    background: 'linear-gradient(180deg, #4facfe 0%, #00f2fe 100%)',
                    borderRadius: '4px',
                    marginRight: '12px'
                  }} />
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>车辆类型分布</h3>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                  {(() => {
                    const vehicleTypes = [...new Set(vehicleList.map(item => 
                      item.vehicleType || item.carType || item.type || 'truck'
                    ))];
                    const colors = ['#667eea', '#f093fb', '#4facfe', '#00f2fe', '#f5576c', '#43e97b'];
                    
                    return vehicleTypes.map((vehicleType, index) => {
                      const count = vehicleList.filter(item => 
                        (item.vehicleType || item.carType || item.type || 'truck') === vehicleType
                      ).length;
                      const percent = vehicleList.length > 0 ? Math.round((count / vehicleList.length) * 100) : 0;
                      const vehicleTypeName = vehicleTypeMap[vehicleType] || vehicleType;
                      const color = colors[index % colors.length];
                      
                      return (
                        <div 
                          key={vehicleType} 
                          style={{ 
                            padding: '16px', 
                            borderRadius: 12,
                            background: `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`,
                            border: `1px solid ${color}20`
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <span style={{ fontSize: '13px', color: '#475569', fontWeight: 500 }}>{vehicleTypeName}</span>
                            <div style={{ 
                              width: '20px', 
                              height: '20px', 
                              borderRadius: '50%', 
                              background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}>
                              <span style={{ fontSize: '10px', color: '#fff', fontWeight: 'bold' }}>{count}</span>
                            </div>
                          </div>
                          <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                            <div 
                              style={{ 
                                height: '100%', 
                                width: `${percent}%`,
                                background: `linear-gradient(90deg, ${color} 0%, ${color}cc 100%)`,
                                borderRadius: '3px',
                                transition: 'width 0.5s ease'
                              }} 
                            />
                          </div>
                          <div style={{ textAlign: 'right', marginTop: '4px' }}>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{percent}%</span>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </Col>
          </>
        ) : (
          <>
            <Col span={12}>
              <div 
                className="chart-card"
                style={{ 
                  borderRadius: 20, 
                  boxShadow: '0 6px 24px rgba(0,0,0,0.08)',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  padding: '24px',
                  background: '#fff'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ 
                    width: '8px', 
                    height: '20px', 
                    background: 'linear-gradient(180deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '4px',
                    marginRight: '12px'
                  }} />
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>无人机状态分布</h3>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                  {Object.entries(droneStatusMap).map(([key, value], index) => {
                    const count = droneList.filter(item => item.status === key).length;
                    const percent = droneList.length > 0 ? Math.round((count / droneList.length) * 100) : 0;
                    const colors = ['#667eea', '#f093fb', '#4facfe', '#00f2fe', '#f5576c', '#43e97b'];
                    const color = colors[index % colors.length];
                    
                    return (
                      <div 
                        key={key} 
                        style={{ 
                          padding: '16px', 
                          borderRadius: 12,
                          background: `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`,
                          border: `1px solid ${color}20`
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <span style={{ fontSize: '13px', color: '#475569', fontWeight: 500 }}>{value.text}</span>
                          <div style={{ 
                            width: '20px', 
                            height: '20px', 
                            borderRadius: '50%', 
                            background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <span style={{ fontSize: '10px', color: '#fff', fontWeight: 'bold' }}>{count}</span>
                          </div>
                        </div>
                        <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                          <div 
                            style={{ 
                              height: '100%', 
                              width: `${percent}%`,
                              background: `linear-gradient(90deg, ${color} 0%, ${color}cc 100%)`,
                              borderRadius: '3px',
                              transition: 'width 0.5s ease'
                            }} 
                          />
                        </div>
                        <div style={{ textAlign: 'right', marginTop: '4px' }}>
                          <span style={{ fontSize: '11px', color: '#94a3b8' }}>{percent}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Col>
            <Col span={12}>
              <div 
                className="chart-card"
                style={{ 
                  borderRadius: 20, 
                  boxShadow: '0 6px 24px rgba(0,0,0,0.08)',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  padding: '24px',
                  background: '#fff'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ 
                    width: '8px', 
                    height: '20px', 
                    background: 'linear-gradient(180deg, #4facfe 0%, #00f2fe 100%)',
                    borderRadius: '4px',
                    marginRight: '12px'
                  }} />
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>无人机型号分布</h3>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                  {Array.from(new Set(droneList.map(drone => drone.droneModel))).map((model, index) => {
                    const count = droneList.filter(item => item.droneModel === model).length;
                    const percent = droneList.length > 0 ? Math.round((count / droneList.length) * 100) : 0;
                    const colors = ['#667eea', '#f093fb', '#4facfe', '#00f2fe', '#f5576c', '#43e97b'];
                    const color = colors[index % colors.length];
                    
                    return (
                      <div 
                        key={model} 
                        style={{ 
                          padding: '16px', 
                          borderRadius: 12,
                          background: `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`,
                          border: `1px solid ${color}20`
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                          <span style={{ fontSize: '13px', color: '#475569', fontWeight: 500 }}>{model || '未定义'}</span>
                          <div style={{ 
                            width: '20px', 
                            height: '20px', 
                            borderRadius: '50%', 
                            background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <span style={{ fontSize: '10px', color: '#fff', fontWeight: 'bold' }}>{count}</span>
                          </div>
                        </div>
                        <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }}>
                          <div 
                            style={{ 
                              height: '100%', 
                              width: `${percent}%`,
                              background: `linear-gradient(90deg, ${color} 0%, ${color}cc 100%)`,
                              borderRadius: '3px',
                              transition: 'width 0.5s ease'
                            }} 
                          />
                        </div>
                        <div style={{ textAlign: 'right', marginTop: '4px' }}>
                          <span style={{ fontSize: '11px', color: '#94a3b8' }}>{percent}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Col>
          </>
        )}
      </Row>

      {/* 资源管理标签页 */}
      <Card
        title={<Space><EnvironmentOutlined />资源管理</Space>}
        bordered={false}
        style={{ marginBottom: 24 }}
      >
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="车辆管理" key="vehicle">
            {/* 搜索和筛选区域 */}
            <div style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <Input
                placeholder="搜索车牌号/驾驶员/车型"
                value={vehicleParams.keyword}
                onChange={(e) => {
                  const keyword = e.target.value;
                  setVehicleParams({ ...vehicleParams, keyword, pageNum: 1 });
                  // 防抖搜索
                  debouncedVehicleSearch();
                }}
                style={{ width: 240 }}
                prefix={<SearchOutlined />}
                allowClear
                onPressEnter={handleVehicleSearch}
              />
              <Select
                placeholder="状态"
                style={{ width: 120 }}
                allowClear
                value={vehicleParams.status || undefined}
                onChange={(v) => {
                  setVehicleParams({ ...vehicleParams, status: v, pageNum: 1 });
                  debouncedVehicleSearch();
                }}
              >
                {Object.entries(vehicleStatusMap).map(([key, value]) => (
                  <Option key={key} value={key}>{value.text}</Option>
                ))}
              </Select>
              <Select
                placeholder="车辆类型"
                style={{ width: 120 }}
                allowClear
                value={vehicleParams.vehicleType || undefined}
                onChange={(v) => {
                  setVehicleParams({ ...vehicleParams, vehicleType: v, pageNum: 1 });
                  debouncedVehicleSearch();
                }}
              >
                {Object.entries(vehicleTypeMap).map(([key, value]) => (
                  <Option key={key} value={key}>{value}</Option>
                ))}
              </Select>
              <Button type="primary" onClick={handleVehicleSearch}>查询</Button>
              <Button onClick={handleVehicleReset}>重置</Button>
              <div style={{ marginLeft: 'auto' }}>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenVehicleModal()}>
                  新增
                </Button>
              </div>
            </div>
            
            {/* 车辆卡片列表 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px', marginTop: 16 }}>
              {vehicleList.map((vehicle) => {
                const plateNumber = vehicle.carLicense || vehicle.plateNumber || '-';
                const vehicleType = vehicle.vehicleType || vehicle.carType || 'truck';
                const vehicleTypeName = vehicleTypeMap[vehicleType] || vehicleType;
                const status = vehicle.status || vehicle.taskStatus || '空闲';
                const statusInfo = vehicleStatusMap[status] || { text: status, color: 'default' };
                const driverId = vehicle.driverId || '';
                const driver = driverList.find(d => d.value === driverId);
                const driverName = driver ? driver.label : (driverId || '未知驾驶员');
                const nextMaintenanceDate = vehicle.nextMaintenanceDate || dayjs().add(30, 'day').format('YYYY-MM-DD');
                
                return (
                  <Card 
                    key={vehicle.vehicleId} 
                    hoverable
                    style={{ 
                      borderRadius: '16px', 
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}
                    bodyStyle={{ padding: '20px' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <Badge status={statusInfo.color} text={statusInfo.text} />
                          <Tag color="blue" style={{ fontSize: 12 }}>{vehicleTypeName}</Tag>
                        </div>
                        <div style={{ fontSize: '16px', fontWeight: 600, color: '#1a1a1a' }}>{plateNumber}</div>
                        {vehicle.model && vehicle.model !== '默认车型' && (
                          <div style={{ fontSize: '12px', color: '#666' }}>{vehicle.model}</div>
                        )}
                      </div>
                      <div style={{ fontSize: '24px' }}>🚛</div>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: '#666', fontSize: '13px' }}>驾驶员</span>
                        <span style={{ color: '#333', fontSize: '13px', fontWeight: 500 }}>{driverName}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: '#666', fontSize: '13px' }}>载重(kg)</span>
                        <span style={{ color: '#333', fontSize: '13px', fontWeight: 500 }}>{vehicle.loadCapacity || 1000}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: '#666', fontSize: '13px' }}>下次保养</span>
                        <span style={{ color: '#333', fontSize: '13px', fontWeight: 500 }}>{nextMaintenanceDate}</span>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f0f0f0' }}>
                      <Button 
                        type="link" 
                        icon={<EyeOutlined />} 
                        size="small"
                        onClick={() => handleViewVehicleDetail(vehicle)}
                      >查看</Button>
                      <Button 
                        type="link" 
                        icon={<EditOutlined />} 
                        size="small"
                        onClick={() => handleOpenVehicleModal(vehicle)}
                      >编辑</Button>
                      <Button 
                        type="link" 
                        danger 
                        icon={<DeleteOutlined />} 
                        size="small"
                        onClick={() => handleDeleteVehicle(vehicle.vehicleId)}
                      >删除</Button>
                    </div>
                  </Card>
                );
              })}
            </div>
            
            {/* 分页 */}
            <div style={{ marginTop: '16px', textAlign: 'right' }}>
              <Pagination
                current={vehicleParams.pageNum}
                pageSize={vehicleParams.pageSize}
                total={vehicleTotal}
                showTotal={(total) => `共 ${total} 条`}
                showSizeChanger
                showQuickJumper
                onChange={(page, pageSize) => {
                  setVehicleParams({ ...vehicleParams, pageNum: page, pageSize });
                  fetchVehicleList();
                }}
              />
            </div>
          </TabPane>
          <TabPane tab="无人机管理" key="drone">
            {/* 无人机机队统计卡片 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: 16 }}>
              <Card size="small" style={{ borderRadius: 12, borderLeft: '4px solid #667eea' }} bodyStyle={{ padding: '16px 20px' }}>
                <Statistic title="设备总数" value={droneStats.total} suffix="台" />
              </Card>
              <Card size="small" style={{ borderRadius: 12, borderLeft: '4px solid #10b981' }} bodyStyle={{ padding: '16px 20px' }}>
                <Statistic title="空闲可用" value={droneStats.idle} suffix="台" valueStyle={{ color: '#10b981' }} />
              </Card>
              <Card size="small" style={{ borderRadius: 12, borderLeft: '4px solid #3b82f6' }} bodyStyle={{ padding: '16px 20px' }}>
                <Statistic title="作业中" value={droneStats.working} suffix="台" valueStyle={{ color: '#3b82f6' }} />
              </Card>
              <Card size="small" style={{ borderRadius: 12, borderLeft: '4px solid #f59e0b' }} bodyStyle={{ padding: '16px 20px' }}>
                <Statistic title="维修中" value={droneStats.maintenance} suffix="台" valueStyle={{ color: '#f59e0b' }} />
              </Card>
              <Card 
                size="small" 
                style={{ 
                  borderRadius: 12, 
                  borderLeft: `4px solid ${droneStats.belowSafe ? '#ef4444' : '#10b981'}`,
                  background: droneStats.belowSafe ? '#fef2f2' : '#f0fdf4',
                }} 
                bodyStyle={{ padding: '16px 20px' }}
              >
                <Statistic 
                  title="安全库存" 
                  value={droneStats.safeStock} 
                  suffix="台" 
                  prefix={droneStats.belowSafe ? <WarningOutlined /> : <CheckCircleOutlined />}
                  valueStyle={{ color: droneStats.belowSafe ? '#ef4444' : '#10b981' }}
                />
                <div style={{ fontSize: 12, color: droneStats.belowSafe ? '#ef4444' : '#6b7280', marginTop: 4 }}>
                  {droneStats.belowSafe 
                    ? `⚠ 可用数(${droneStats.idle})低于安全库存(${droneStats.safeStock})` 
                    : `✓ 可用数充足`}
                </div>
              </Card>
            </div>

            {/* 搜索和筛选区域 */}
            <div style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <Input
                placeholder="搜索无人机名称/操作员/型号"
                value={droneParams.keyword}
                onChange={(e) => {
                  setDroneParams({ ...droneParams, keyword: e.target.value, pageNum: 1 });
                  fetchDroneList();
                }}
                style={{ width: 240 }}
                prefix={<SearchOutlined />}
                allowClear
                onPressEnter={handleDroneSearch}
              />
              <Select
                placeholder="状态"
                style={{ width: 120 }}
                allowClear
                value={droneParams.status || undefined}
                onChange={(v) => {
                  setDroneParams({ ...droneParams, status: v, pageNum: 1 });
                  fetchDroneList();
                }}
              >
                {Object.entries(droneStatusMap).map(([key, value]) => (
                  <Option key={key} value={key}>{value.text}</Option>
                ))}
              </Select>
              <Button type="primary" onClick={handleDroneSearch}>查询</Button>
              <Button onClick={handleDroneReset}>重置</Button>
              <div style={{ marginLeft: 'auto' }}>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenDroneModal()}>
                  新增
                </Button>
              </div>
            </div>
            
            {/* 无人机卡片列表 */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px', marginTop: 16 }}>
              {droneList.map((drone) => {
                const operator = operatorList.find(o => o.value === drone.operatorId);
                const operatorName = operator ? operator.label : (drone.operatorId || '未知操作员');
                const statusInfo = droneStatusMap[drone.status] || { text: drone.status, color: 'default' };
                
                return (
                  <Card 
                    key={drone.droneId} 
                    hoverable
                    style={{ 
                      borderRadius: '16px', 
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}
                    bodyStyle={{ padding: '20px' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <Badge status={statusInfo.color} text={statusInfo.text} />
                          <Tag color="purple" style={{ fontSize: 12 }}>{drone.droneModel}</Tag>
                        </div>
                        <div style={{ fontSize: '16px', fontWeight: 600, color: '#1a1a1a' }}>{drone.droneId}</div>
                      </div>
                      <img 
                        src="/src/assets/596ba548ed0f2b6655bb6e30f7fa0222.png" 
                        alt="无人机" 
                        style={{ width: '50px', height: '50px', objectFit: 'contain' }}
                      />
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: '#666', fontSize: '13px' }}>操作员</span>
                        <span style={{ color: '#333', fontSize: '13px', fontWeight: 500 }}>{operatorName}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: '#666', fontSize: '13px' }}>维护记录</span>
                        <span style={{ color: '#333', fontSize: '13px', fontWeight: 500, maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {drone.maintenanceLog || '暂无'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: '#666', fontSize: '13px' }}>状态</span>
                        <span style={{ color: '#333', fontSize: '13px', fontWeight: 500 }}>
                          <Badge status={statusInfo.color} text={statusInfo.text} />
                        </span>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f0f0f0' }}>
                      <Button 
                        type="link" 
                        icon={<EyeOutlined />} 
                        size="small"
                        onClick={() => handleViewDroneDetail(drone)}
                      >查看</Button>
                      <Button 
                        type="link" 
                        icon={<EditOutlined />} 
                        size="small"
                        onClick={() => handleOpenDroneModal(drone)}
                      >编辑</Button>
                      <Button 
                        type="link" 
                        danger 
                        icon={<DeleteOutlined />} 
                        size="small"
                        onClick={() => handleDeleteDrone(drone.droneId)}
                      >删除</Button>
                    </div>
                  </Card>
                );
              })}
            </div>
            
            {/* 分页 */}
            <div style={{ marginTop: '16px', textAlign: 'right' }}>
              <Pagination
                current={droneParams.pageNum}
                pageSize={droneParams.pageSize}
                total={droneTotal}
                showTotal={(total) => `共 ${total} 条`}
                showSizeChanger
                showQuickJumper
                onChange={(page, pageSize) => {
                  setDroneParams({ ...droneParams, pageNum: page, pageSize });
                  fetchDroneList();
                }}
              />
            </div>
          </TabPane>
        </Tabs>
      </Card>

      {/* 车辆新增/编辑模态框 */}
      <Modal
        title={currentVehicle ? "编辑车辆" : "新增车辆"}
        open={vehicleModalVisible}
        onOk={handleSaveVehicle}
        onCancel={() => setVehicleModalVisible(false)}
        width={600}
      >
        <Form form={vehicleForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="plateNumber"
                label="车牌号"
              >
                <Input placeholder="请输入车牌号" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="vehicleType"
                label="车辆类型"
              >
                <Select placeholder="请选择车辆类型">
                  {Object.entries(vehicleTypeMap).map(([key, value]) => (
                    <Option key={key} value={key}>{value}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="model"
                label="车型"
              >
                <Input placeholder="请输入车型" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="loadCapacity"
                label="载重(kg)"
              >
                <Input type="number" placeholder="请输入载重" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="status"
                label="状态"
              >
                <Select placeholder="请选择状态">
                  {Object.entries(vehicleStatusMap).map(([key, value]) => (
                    <Option key={key} value={key}>{value.text}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="ownerType"
                label="所有权"
              >
                <Select placeholder="请选择所有权">
                  <Option value="自有">自有</Option>
                  <Option value="租赁">租赁</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="driverId"
                label="驾驶员ID"
              >
                <Select placeholder="请选择驾驶员">
                  {driverList.map(driver => (
                    <Option key={driver.value} value={driver.value}>{driver.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="purchaseDate"
                label="购买日期"
              >
                <Input type="date" placeholder="请选择购买日期" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="maintenanceDate"
                label="上次保养日期"
              >
                <Input type="date" placeholder="请选择上次保养日期" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="nextMaintenanceDate"
                label="下次保养日期"
              >
                <Input type="date" placeholder="请选择下次保养日期" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="remark"
            label="备注"
          >
            <Input.TextArea rows={3} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 车辆详情模态框 */}
      <Modal
        title="车辆详情"
        open={vehicleDetailVisible}
        onCancel={() => setVehicleDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setVehicleDetailVisible(false)}>关闭</Button>
        ]}
        width={600}
      >
        {currentVehicle && (
          <Descriptions bordered>
            <Descriptions.Item label="车辆ID" span={3}>{currentVehicle.vehicleId}</Descriptions.Item>
            <Descriptions.Item label="车牌号" span={3}>{currentVehicle.plateNumber}</Descriptions.Item>
            <Descriptions.Item label="车辆类型" span={3}>
              {vehicleTypeMap[currentVehicle.vehicleType || ''] || currentVehicle.vehicleType || '-'}
            </Descriptions.Item>
            {currentVehicle.model && currentVehicle.model !== '默认车型' && (
              <Descriptions.Item label="车型" span={3}>{currentVehicle.model}</Descriptions.Item>
            )}
            <Descriptions.Item label="载重(kg)" span={3}>{currentVehicle.loadCapacity || 0}</Descriptions.Item>
            <Descriptions.Item label="所有权" span={3}>{currentVehicle.ownerType || '自有'}</Descriptions.Item>
            <Descriptions.Item label="驾驶员" span={3}>
              {(() => {
                const driver = driverList.find(d => d.value === currentVehicle.driverId);
                return driver ? driver.label : (currentVehicle.driverId || '-');
              })()}
            </Descriptions.Item>
            <Descriptions.Item label="状态" span={3}>
              <Badge status={vehicleStatusMap[currentVehicle.status]?.color || 'default'} text={vehicleStatusMap[currentVehicle.status]?.text || currentVehicle.status} />
            </Descriptions.Item>
            <Descriptions.Item label="购买日期" span={3}>{currentVehicle.purchaseDate}</Descriptions.Item>
            <Descriptions.Item label="上次保养" span={3}>{currentVehicle.maintenanceDate}</Descriptions.Item>
            <Descriptions.Item label="下次保养" span={3}>{currentVehicle.nextMaintenanceDate}</Descriptions.Item>
            <Descriptions.Item label="备注" span={3}>{currentVehicle.remark || '-'}</Descriptions.Item>
            <Descriptions.Item label="创建时间" span={3}>
              <Space>
                <CalendarOutlined />
                {dayjs(currentVehicle.createTime).format('YYYY-MM-DD HH:mm:ss')}
              </Space>
            </Descriptions.Item>
            <Descriptions.Item label="更新时间" span={3}>
              <Space>
                <CalendarOutlined />
                {dayjs(currentVehicle.updateTime).format('YYYY-MM-DD HH:mm:ss')}
              </Space>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* 无人机新增/编辑模态框 */}
      <Modal
        title={currentDrone ? "编辑无人机" : "新增无人机"}
        open={droneModalVisible}
        onOk={handleSaveDrone}
        onCancel={() => setDroneModalVisible(false)}
        width={600}
      >
        <Form form={droneForm} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="droneId"
                label="无人机ID"
                rules={[{ required: true, message: "请输入无人机ID" }]}
              >
                <Input placeholder="请输入无人机ID" disabled={!currentDrone} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="droneModel"
                label="型号"
                rules={[{ required: true, message: "请输入型号" }]}
              >
                <Input placeholder="请输入型号" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="status"
                label="状态"
                rules={[{ required: true, message: "请选择状态" }]}
              >
                <Select placeholder="请选择状态">
                  {Object.entries(droneStatusMap).map(([key, value]) => (
                    <Option key={key} value={key}>{value.text}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="operatorId"
                label="操作员ID"
                rules={[{ required: true, message: "请选择操作员" }]}
              >
                <Select placeholder="请选择操作员">
                  {operatorList.map(operator => (
                    <Option key={operator.value} value={operator.value}>{operator.label}</Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="maintenanceLog"
            label="维护记录"
          >
            <Input.TextArea rows={3} placeholder="请输入维护记录" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 无人机详情模态框 */}
      <Modal
        title="无人机详情"
        open={droneDetailVisible}
        onCancel={() => setDroneDetailVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDroneDetailVisible(false)}>关闭</Button>
        ]}
        width={600}
      >
        {currentDrone && (
          <Descriptions bordered>
            <Descriptions.Item label="无人机ID" span={3}>{currentDrone.droneId}</Descriptions.Item>
            <Descriptions.Item label="型号" span={3}>{currentDrone.droneModel}</Descriptions.Item>
            <Descriptions.Item label="状态" span={3}>
              <Badge status={droneStatusMap[currentDrone.status]?.color || 'default'} text={droneStatusMap[currentDrone.status]?.text || currentDrone.status} />
            </Descriptions.Item>
            <Descriptions.Item label="操作员ID" span={3}>{currentDrone.operatorId}</Descriptions.Item>
            <Descriptions.Item label="维护记录" span={3}>{currentDrone.maintenanceLog || '-'}</Descriptions.Item>
            <Descriptions.Item label="更新时间" span={3}>
              <Space>
                <CalendarOutlined />
                {dayjs(currentDrone.updateTime).format('YYYY-MM-DD HH:mm:ss')}
              </Space>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default ResourceManagement;