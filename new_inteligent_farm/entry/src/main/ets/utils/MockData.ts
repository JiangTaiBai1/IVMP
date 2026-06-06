// Mock 数据生成工具

// 生成随机字符串
export function randomString(length: number = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// 生成随机日期
export function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// 生成随机数字
export function randomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 生成随机布尔值
export function randomBoolean(): boolean {
  return Math.random() > 0.5;
}

// 生成随机字符串数组
export function randomStringArray(length: number, itemLength: number = 8): string[] {
  const result: string[] = [];
  for (let i = 0; i < length; i++) {
    result.push(randomString(itemLength));
  }
  return result;
}

// 生成随机数字数组
export function randomNumberArray(length: number, min: number, max: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < length; i++) {
    result.push(randomNumber(min, max));
  }
  return result;
}

// 分果任务数据接口
export interface SortingTask {
  id: string;
  taskNo: string;
  productName: string;
  totalWeight: number;
  sortedWeight: number;
  progress: number;
  status: string;
  startTime: string;
  endTime: string;
}

// 生成分果任务数据
export function generateSortingTasks(count: number = 5): SortingTask[] {
  const tasks: SortingTask[] = [];
  const products = ['红富士苹果', '赣南脐橙', '海南香蕉', '新疆葡萄', '陕西猕猴桃'];
  const statuses = ['待处理', '进行中', '已完成', '异常'];
  
  for (let i = 0; i < count; i++) {
    const totalWeight = randomNumber(500, 3000);
    const sortedWeight = randomNumber(0, totalWeight);
    const progress = Math.round((sortedWeight / totalWeight) * 100);
    const status = statuses[randomNumber(0, 3)];
    
    tasks.push({
      id: `task_${i + 1}`,
      taskNo: `ST${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${String(i + 1).padStart(3, '0')}`,
      productName: products[randomNumber(0, products.length - 1)],
      totalWeight,
      sortedWeight,
      progress,
      status,
      startTime: status === '待处理' ? '-' : randomDate(new Date(2024, 0, 1), new Date()).toISOString().slice(0, 19).replace('T', ' '),
      endTime: status === '已完成' ? randomDate(new Date(2024, 0, 1), new Date()).toISOString().slice(0, 19).replace('T', ' ') : '-'
    });
  }
  
  return tasks;
}

// 采摘任务数据接口
export interface PickingTask {
  id: string;
  taskNo: string;
  orchard: string;
  productName: string;
  targetQuantity: number;
  completedQuantity: number;
  status: string;
  priority: string;
  deadline: string;
}

// 生成采摘任务数据
export function generatePickingTasks(count: number = 5): PickingTask[] {
  const tasks: PickingTask[] = [];
  const orchards = ['果园A', '果园B', '果园C', '果园D', '果园E'];
  const products = ['红富士苹果', '赣南脐橙', '海南香蕉', '新疆葡萄', '陕西猕猴桃'];
  const statuses = ['待接收', '进行中', '已完成'];
  const priorities = ['高', '中', '低'];
  
  for (let i = 0; i < count; i++) {
    const targetQuantity = randomNumber(100, 500);
    const completedQuantity = randomNumber(0, targetQuantity);
    const status = statuses[randomNumber(0, 2)];
    
    tasks.push({
      id: `picking_${i + 1}`,
      taskNo: `PT${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${String(i + 1).padStart(3, '0')}`,
      orchard: orchards[randomNumber(0, orchards.length - 1)],
      productName: products[randomNumber(0, products.length - 1)],
      targetQuantity,
      completedQuantity,
      status,
      priority: priorities[randomNumber(0, 2)],
      deadline: randomDate(new Date(), new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).toISOString().slice(0, 19).replace('T', ' ')
    });
  }
  
  return tasks;
}

// 分果厂合作方任务数据接口
export interface PartnerTask {
  id: string;
  taskNo: string;
  source: string;
  productName: string;
  quantity: number;
  status: string;
  deadline: string;
}

// 生成分果厂合作方任务数据
export function generatePartnerTasks(count: number = 5): PartnerTask[] {
  const tasks: PartnerTask[] = [];
  const sources = ['平台', '果园A', '果园B', '果园C', '果园D'];
  const products = ['红富士苹果', '赣南脐橙', '海南香蕉', '新疆葡萄', '陕西猕猴桃'];
  const statuses = ['待接收', '进行中', '已完成'];
  
  for (let i = 0; i < count; i++) {
    tasks.push({
      id: `partner_${i + 1}`,
      taskNo: `PT${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${String(i + 1).padStart(3, '0')}`,
      source: sources[randomNumber(0, sources.length - 1)],
      productName: products[randomNumber(0, products.length - 1)],
      quantity: randomNumber(50, 300),
      status: statuses[randomNumber(0, 2)],
      deadline: randomDate(new Date(), new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).toISOString().slice(0, 19).replace('T', ' ')
    });
  }
  
  return tasks;
}

// 无人机任务数据接口
export interface DroneTask {
  id: string;
  taskNo: string;
  taskType: string;
  route: string;
  distance: number;
  status: string;
  priority: string;
  deadline: string;
}

// 生成无人机任务数据
export function generateDroneTasks(count: number = 5): DroneTask[] {
  const tasks: DroneTask[] = [];
  const taskTypes = ['运输', '巡检', '喷洒'];
  const routes = ['路线A', '路线B', '路线C', '路线D', '路线E'];
  const statuses = ['待执行', '执行中', '已完成'];
  const priorities = ['高', '中', '低'];
  
  for (let i = 0; i < count; i++) {
    tasks.push({
      id: `drone_${i + 1}`,
      taskNo: `DT${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${String(i + 1).padStart(3, '0')}`,
      taskType: taskTypes[randomNumber(0, taskTypes.length - 1)],
      route: routes[randomNumber(0, routes.length - 1)],
      distance: randomNumber(5, 50),
      status: statuses[randomNumber(0, 2)],
      priority: priorities[randomNumber(0, 2)],
      deadline: randomDate(new Date(), new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).toISOString().slice(0, 19).replace('T', ' ')
    });
  }
  
  return tasks;
}

// 打包订单数据接口
export interface PackingOrder {
  id: string;
  orderNo: string;
  productName: string;
  quantity: number;
  weight: number;
  status: string;
  deadline: string;
  priority: string;
}

// 生成打包订单数据
export function generatePackingOrders(count: number = 5): PackingOrder[] {
  const orders: PackingOrder[] = [];
  const products = ['红富士苹果', '赣南脐橙', '海南香蕉', '新疆葡萄', '陕西猕猴桃'];
  const statuses = ['待处理', '处理中', '已完成'];
  const priorities = ['高', '中', '低'];
  
  for (let i = 0; i < count; i++) {
    const quantity = randomNumber(10, 200);
    const weight = randomNumber(20, 500);
    
    orders.push({
      id: `packing_${i + 1}`,
      orderNo: `PK${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${String(i + 1).padStart(3, '0')}`,
      productName: products[randomNumber(0, products.length - 1)],
      quantity,
      weight,
      status: statuses[randomNumber(0, 2)],
      deadline: randomDate(new Date(), new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).toISOString().slice(0, 19).replace('T', ' '),
      priority: priorities[randomNumber(0, 2)]
    });
  }
  
  return orders;
}

// 搬运任务数据接口
export interface DeliveryTask {
  id: string;
  taskNo: string;
  source: string;
  destination: string;
  goodsName: string;
  quantity: number;
  weight: number;
  status: string;
  priority: string;
  deadline: string;
}

// 生成搬运任务数据
export function generateDeliveryTasks(count: number = 5): DeliveryTask[] {
  const tasks: DeliveryTask[] = [];
  const sources = ['仓库A', '仓库B', '分果厂A', '分果厂B', '果园A'];
  const destinations = ['分果厂A', '分果厂B', '市场A', '市场B', '超市A'];
  const goods = ['红富士苹果', '赣南脐橙', '海南香蕉', '新疆葡萄', '陕西猕猴桃'];
  const statuses = ['待接收', '进行中', '已完成'];
  const priorities = ['高', '中', '低'];
  
  for (let i = 0; i < count; i++) {
    const quantity = randomNumber(10, 100);
    const weight = randomNumber(20, 500);
    const source = sources[randomNumber(0, sources.length - 1)];
    let destination = destinations[randomNumber(0, destinations.length - 1)];
    // 确保起点和终点不同
    while (destination === source) {
      destination = destinations[randomNumber(0, destinations.length - 1)];
    }
    
    tasks.push({
      id: `delivery_${i + 1}`,
      taskNo: `DV${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${String(i + 1).padStart(3, '0')}`,
      source,
      destination,
      goodsName: goods[randomNumber(0, goods.length - 1)],
      quantity,
      weight,
      status: statuses[randomNumber(0, 2)],
      priority: priorities[randomNumber(0, 2)],
      deadline: randomDate(new Date(), new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).toISOString().slice(0, 19).replace('T', ' ')
    });
  }
  
  return tasks;
}

// 异常上报数据接口
export interface ExceptionReport {
  id: string;
  taskId: string;
  taskNo: string;
  title: string;
  description: string;
  type: string;
  status: string;
  reportDate: string;
}

// 生成异常上报数据
export function generateExceptionReports(count: number = 3): ExceptionReport[] {
  const reports: ExceptionReport[] = [];
  const types = ['交通', '货物', '设备', '环境', '其他'];
  const statuses = ['处理中', '已处理', '已关闭'];
  const titles = ['道路拥堵', '货物损坏', '设备故障', '天气异常', '人员短缺'];
  const descriptions = [
    '前往目的地的道路拥堵，可能会延迟到达',
    '部分货物在运输过程中损坏，需要重新包装',
    '设备出现故障，需要维修',
    '天气恶劣，无法正常作业',
    '人员短缺，无法按时完成任务'
  ];
  
  for (let i = 0; i < count; i++) {
    reports.push({
      id: `exception_${i + 1}`,
      taskId: `task_${randomNumber(1, 5)}`,
      taskNo: `ST${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${String(randomNumber(1, 5)).padStart(3, '0')}`,
      title: titles[randomNumber(0, titles.length - 1)],
      description: descriptions[randomNumber(0, descriptions.length - 1)],
      type: types[randomNumber(0, types.length - 1)],
      status: statuses[randomNumber(0, 2)],
      reportDate: randomDate(new Date(2024, 0, 1), new Date()).toISOString().slice(0, 10)
    });
  }
  
  return reports;
}

// 航线任务数据接口
export interface RouteTask {
  id: string;
  name: string;
  type: string;
  status: string;
  startTime: string;
  endTime: string;
  distance: number;
  waypoints: number;
}

// 生成航线任务数据
export function generateRouteTasks(count: number = 5): RouteTask[] {
  const tasks: RouteTask[] = [];
  const taskTypes = ['巡检', '运输', '喷洒'];
  const statuses = ['待执行', '执行中', '已完成'];
  
  for (let i = 0; i < count; i++) {
    const taskType = taskTypes[randomNumber(0, taskTypes.length - 1)];
    const status = statuses[randomNumber(0, 2)];
    const distance = parseFloat((Math.random() * 20 + 5).toFixed(1));
    const waypoints = randomNumber(3, 10);
    
    tasks.push({
      id: `ROUTE${String(i + 1).padStart(3, '0')}`,
      name: `${taskType === '巡检' ? '果园巡检' : taskType === '运输' ? '物资运输' : '农药喷洒'}航线${String.fromCharCode(65 + i)}`,
      type: taskType,
      status,
      startTime: `${String(randomNumber(6, 18)).padStart(2, '0')}:00`,
      endTime: `${String(randomNumber(7, 19)).padStart(2, '0')}:${randomNumber(0, 1) === 0 ? '00' : '30'}`,
      distance,
      waypoints
    });
  }
  
  return tasks;
}

// 飞行日志数据接口
export interface FlightLog {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: string;
  distance: number;
  status: string;
  notes: string;
}

// 生成飞行日志数据
export function generateFlightLogs(count: number = 5): FlightLog[] {
  const logs: FlightLog[] = [];
  const statuses = ['正常', '异常'];
  const notes = [
    '任务完成，未发现异常',
    '飞行过程中遇到强风，提前返航',
    '设备正常，任务顺利完成',
    '发现果园病虫害，已记录',
    '天气晴朗，飞行条件良好'
  ];
  
  for (let i = 0; i < count; i++) {
    const date = randomDate(new Date(2024, 0, 1), new Date()).toISOString().slice(0, 10);
    const startHour = randomNumber(6, 16);
    const endHour = startHour + randomNumber(1, 3);
    const duration = `${endHour - startHour}小时${randomNumber(0, 1) === 0 ? '00' : '30'}分钟`;
    const distance = parseFloat((Math.random() * 20 + 5).toFixed(1));
    const status = statuses[randomNumber(0, 1)];
    
    logs.push({
      id: `LOG${String(i + 1).padStart(3, '0')}`,
      date,
      startTime: `${String(startHour).padStart(2, '0')}:00`,
      endTime: `${String(endHour).padStart(2, '0')}:${randomNumber(0, 1) === 0 ? '00' : '30'}`,
      duration,
      distance,
      status,
      notes: notes[randomNumber(0, notes.length - 1)]
    });
  }
  
  return logs;
}

// 设备检查项数据接口
export interface CheckItem {
  id: string;
  name: string;
  status: string;
  description: string;
}

// 生成设备检查项数据
export function generateCheckItems(): CheckItem[] {
  const items: CheckItem[] = [
    {
      id: 'CHECK001',
      name: '电池电量',
      status: '通过',
      description: '电池电量充足，满足飞行需求'
    },
    {
      id: 'CHECK002',
      name: '螺旋桨状态',
      status: '通过',
      description: '螺旋桨无损坏，安装牢固'
    },
    {
      id: 'CHECK003',
      name: '遥控器连接',
      status: '通过',
      description: '遥控器与无人机连接正常'
    },
    {
      id: 'CHECK004',
      name: 'GPS信号',
      status: '通过',
      description: 'GPS信号强度良好'
    },
    {
      id: 'CHECK005',
      name: '相机状态',
      status: '通过',
      description: '相机工作正常'
    },
    {
      id: 'CHECK006',
      name: '气压计',
      status: '通过',
      description: '气压计读数正常'
    }
  ];
  
  // 随机设置一些检查项为未通过状态
  const randomIndex = randomNumber(0, items.length - 1);
  if (randomBoolean()) {
    items[randomIndex].status = '未通过';
    items[randomIndex].description = '需要检查和修复';
  }
  
  return items;
}

// 耗材数据接口
export interface Consumable {
  id: string;
  name: string;
  currentStock: number;
  minStock: number;
  unit: string;
  status: string;
}

// 生成耗材数据
export function generateConsumables(count: number = 5): Consumable[] {
  const consumables: Consumable[] = [];
  const names = ['纸箱', '泡沫箱', '胶带', '标签', '打包带'];
  
  for (let i = 0; i < count; i++) {
    const currentStock = randomNumber(0, 500);
    const minStock = 50;
    const status = currentStock < minStock ? '不足' : '充足';
    
    consumables.push({
      id: `consumable_${i + 1}`,
      name: names[i],
      currentStock,
      minStock,
      unit: '个',
      status
    });
  }
  
  return consumables;
}
