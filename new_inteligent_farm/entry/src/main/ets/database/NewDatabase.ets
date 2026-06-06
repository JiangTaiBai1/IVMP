import relationalStore from '@ohos.data.relationalStore';

// 数据库SQL语句接口定义
export interface DatabaseSqlInterface {
  ENABLE_FOREIGN_KEYS: string;
  CREATE_ROLE_TABLE: string;
  CREATE_USER_TABLE: string;
  CREATE_ATTENDANCE_TABLE: string;
  CREATE_SALARY_CONFIG_TABLE: string;
  CREATE_SALARY_RECORD_TABLE: string;
  CREATE_TASK_TABLE: string;
  CREATE_USER_TASK_RELATION_TABLE: string;
  CREATE_HARVESTING_TASK_TABLE: string;
  CREATE_DRONE_TRANSPORT_TASK_TABLE: string;
  CREATE_VEHICLE_TRANSPORT_TASK_TABLE: string;
  CREATE_PACKING_TASK_TABLE: string;
  CREATE_MOVING_TASK_TABLE: string;
  CREATE_PACKING_BOX_TABLE: string;
  CREATE_BOX_HANDOVER_SCAN_TABLE: string;
  CREATE_FRUIT_INVENTORY_TABLE: string;
  CREATE_FRUIT_SORTING_TABLE: string;
  CREATE_LOSS_RECORD_TABLE: string;
}

// 数据库SQL语句定义
export const DATABASE_SQL: DatabaseSqlInterface = {
  // 开启外键支持
  ENABLE_FOREIGN_KEYS: 'PRAGMA foreign_keys = ON;',
  
  // 系统角色表
  CREATE_ROLE_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_sys_role (
      role_id TEXT NOT NULL PRIMARY KEY,
      role_name TEXT NOT NULL UNIQUE,
      role_intro TEXT,
      create_time INTEGER DEFAULT (strftime('%s', 'now')),
      update_time INTEGER DEFAULT (strftime('%s', 'now'))
    );
  `,
  
  // 系统用户表
  CREATE_USER_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_sys_user (
      user_id TEXT NOT NULL PRIMARY KEY,
      user_name TEXT NOT NULL,
      role_id TEXT NOT NULL,
      account TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      phone TEXT NOT NULL UNIQUE,
      user_status INTEGER DEFAULT 1,
      create_time INTEGER DEFAULT (strftime('%s', 'now')),
      update_time INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (role_id) REFERENCES xm_sys_role(role_id)
    );
  `,
  
  // 考勤打卡记录表
  CREATE_ATTENDANCE_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_attendance_record (
      record_id TEXT NOT NULL PRIMARY KEY,
      user_id TEXT NOT NULL,
      punch_date INTEGER NOT NULL,
      punch_time INTEGER NOT NULL,
      punch_type TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      address TEXT,
      device_info TEXT,
      source TEXT DEFAULT 'MOBILE',
      create_time INTEGER DEFAULT (strftime('%s', 'now')),
      update_time INTEGER DEFAULT (strftime('%s', 'now')),
      UNIQUE(user_id, punch_date, punch_type),
      FOREIGN KEY (user_id) REFERENCES xm_sys_user(user_id)
    );
  `,
  
  // 薪资配置表
  CREATE_SALARY_CONFIG_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_salary_config (
      config_id TEXT NOT NULL PRIMARY KEY,
      role_id TEXT NOT NULL,
      config_name TEXT NOT NULL,
      salary_calc_type TEXT NOT NULL,
      salary_standard REAL NOT NULL,
      status INTEGER DEFAULT 1,
      create_user_id TEXT NOT NULL,
      create_time INTEGER DEFAULT (strftime('%s', 'now')),
      update_time INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (create_user_id) REFERENCES xm_sys_user(user_id)
    );
  `,
  
  // 薪资记录表
  CREATE_SALARY_RECORD_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_salary_record (
      salary_id TEXT NOT NULL PRIMARY KEY,
      user_id TEXT NOT NULL,
      salary_month TEXT NOT NULL,
      task_count INTEGER DEFAULT 0,
      base_salary REAL NOT NULL,
      task_bonus REAL DEFAULT 0.0,
      total_salary REAL NOT NULL,
      deduction_amount REAL DEFAULT 0.0,
      actual_salary REAL,
      work_stat_json TEXT,
      salary_comp_json TEXT,
      salary_status TEXT DEFAULT '待核对',
      check_user_id TEXT,
      check_time INTEGER,
      check_remark TEXT,
      reject_reason TEXT,
      pay_time INTEGER,
      create_time INTEGER DEFAULT (strftime('%s', 'now')),
      update_time INTEGER DEFAULT (strftime('%s', 'now')),
      UNIQUE(user_id, salary_month),
      FOREIGN KEY (user_id) REFERENCES xm_sys_user(user_id),
      FOREIGN KEY (check_user_id) REFERENCES xm_sys_user(user_id)
    );
  `,
  
  // 任务主表
  CREATE_TASK_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_task (
      task_id TEXT NOT NULL PRIMARY KEY,
      task_name TEXT NOT NULL,
      task_type TEXT NOT NULL,
      task_quantity INTEGER NOT NULL,
      task_detail_id TEXT,
      task_status TEXT DEFAULT '待分配',
      principal_id TEXT,
      plan_id TEXT,
      create_time INTEGER DEFAULT (strftime('%s', 'now')),
      update_time INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (principal_id) REFERENCES xm_sys_user(user_id)
    );
  `,
  
  // 员工-任务关联表
  CREATE_USER_TASK_RELATION_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_user_task_relation (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      task_id TEXT NOT NULL,
      receive_time INTEGER,
      complete_time INTEGER,
      task_score INTEGER DEFAULT 5,
      create_time INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (user_id) REFERENCES xm_sys_user(user_id),
      FOREIGN KEY (task_id) REFERENCES xm_task(task_id)
    );
  `,
  
  // 采摘任务表
  CREATE_HARVESTING_TASK_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_task_harvesting (
      task_id TEXT NOT NULL PRIMARY KEY,
      plan_id TEXT NOT NULL,
      start_time INTEGER,
      end_time INTEGER,
      harvest_area TEXT NOT NULL,
      harvest_route TEXT,
      drone_id TEXT,
      operator_id TEXT,
      salary_standard REAL NOT NULL,
      labor_fee REAL DEFAULT 0.0,
      task_status TEXT DEFAULT '待执行',
      report_user_id TEXT NOT NULL,
      report_time INTEGER DEFAULT (strftime('%s', 'now')),
      remark TEXT,
      FOREIGN KEY (operator_id) REFERENCES xm_sys_user(user_id),
      FOREIGN KEY (report_user_id) REFERENCES xm_sys_user(user_id)
    );
  `,
  
  // 无人机运输任务表
  CREATE_DRONE_TRANSPORT_TASK_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_task_drone_transport (
      task_id TEXT NOT NULL PRIMARY KEY,
      plan_id TEXT NOT NULL,
      start_time INTEGER,
      end_time INTEGER,
      takeoff_land_addr TEXT NOT NULL,
      flight_route TEXT,
      drone_id TEXT NOT NULL,
      operator_id TEXT NOT NULL,
      salary_standard REAL NOT NULL,
      labor_fee REAL DEFAULT 0.0,
      task_status TEXT DEFAULT '待执行',
      report_user_id TEXT NOT NULL,
      report_time INTEGER DEFAULT (strftime('%s', 'now')),
      remark TEXT,
      FOREIGN KEY (operator_id) REFERENCES xm_sys_user(user_id),
      FOREIGN KEY (report_user_id) REFERENCES xm_sys_user(user_id)
    );
  `,
  
  // 车辆运输表
  CREATE_VEHICLE_TRANSPORT_TASK_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_task_vehicle_transport (
      task_id TEXT NOT NULL PRIMARY KEY,
      plan_id TEXT NOT NULL,
      start_time INTEGER,
      end_time INTEGER,
      transport_route TEXT NOT NULL,
      car_license TEXT,
      driver_id TEXT,
      salary_standard REAL NOT NULL,
      labor_fee REAL DEFAULT 0.0,
      task_status TEXT DEFAULT '待执行',
      report_user_id TEXT NOT NULL,
      report_time INTEGER DEFAULT (strftime('%s', 'now')),
      remark TEXT,
      FOREIGN KEY (driver_id) REFERENCES xm_sys_user(user_id),
      FOREIGN KEY (report_user_id) REFERENCES xm_sys_user(user_id)
    );
  `,
  
  // 打包任务表
  CREATE_PACKING_TASK_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_task_packing (
      detail_id TEXT NOT NULL PRIMARY KEY,
      task_id TEXT NOT NULL,
      packing_spec TEXT NOT NULL,
      packing_quantity INTEGER NOT NULL,
      consumable_type TEXT NOT NULL,
      complete_time INTEGER,
      record_user_id TEXT NOT NULL,
      FOREIGN KEY (task_id) REFERENCES xm_task(task_id),
      FOREIGN KEY (record_user_id) REFERENCES xm_sys_user(user_id)
    );
  `,
  
  // 搬运任务表
  CREATE_MOVING_TASK_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_task_moving (
      task_id TEXT NOT NULL PRIMARY KEY,
      plan_id TEXT NOT NULL,
      start_time INTEGER,
      end_time INTEGER,
      source TEXT NOT NULL,
      destination TEXT NOT NULL,
      goods_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      weight REAL NOT NULL,
      salary_standard REAL NOT NULL,
      labor_fee REAL DEFAULT 0.0,
      task_status TEXT DEFAULT '待执行',
      report_user_id TEXT NOT NULL,
      report_time INTEGER DEFAULT (strftime('%s', 'now')),
      remark TEXT,
      FOREIGN KEY (report_user_id) REFERENCES xm_sys_user(user_id)
    );
  `,
  
  // 打包箱单
  CREATE_PACKING_BOX_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_packing_box (
      box_id TEXT NOT NULL PRIMARY KEY,
      task_id TEXT NOT NULL,
      box_code TEXT NOT NULL UNIQUE,
      packing_spec TEXT,
      quantity REAL,
      net_weight REAL,
      gross_weight REAL,
      current_holder_user_id TEXT,
      box_status TEXT,
      pack_time INTEGER,
      remark TEXT,
      create_time INTEGER DEFAULT (strftime('%s', 'now')),
      update_time INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (task_id) REFERENCES xm_task(task_id),
      FOREIGN KEY (current_holder_user_id) REFERENCES xm_sys_user(user_id)
    );
  `,
  
  // 扫码交接记录
  CREATE_BOX_HANDOVER_SCAN_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_box_handover_scan (
      scan_id TEXT NOT NULL PRIMARY KEY,
      box_id TEXT,
      box_code TEXT NOT NULL,
      task_id TEXT,
      transport_task_id TEXT,
      scan_type TEXT,
      from_user_id TEXT,
      to_user_id TEXT,
      scan_user_id TEXT,
      scan_time INTEGER,
      location TEXT,
      remark TEXT,
      create_time INTEGER DEFAULT (strftime('%s', 'now')),
      update_time INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (box_id) REFERENCES xm_packing_box(box_id),
      FOREIGN KEY (task_id) REFERENCES xm_task(task_id),
      FOREIGN KEY (transport_task_id) REFERENCES xm_task(task_id),
      FOREIGN KEY (from_user_id) REFERENCES xm_sys_user(user_id),
      FOREIGN KEY (to_user_id) REFERENCES xm_sys_user(user_id),
      FOREIGN KEY (scan_user_id) REFERENCES xm_sys_user(user_id)
    );
  `,
  
  // 水果库存表
  CREATE_FRUIT_INVENTORY_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_fruit_inventory (
      inventory_id TEXT NOT NULL PRIMARY KEY,
      fruit_grade TEXT NOT NULL,
      fruit_quantity INTEGER NOT NULL,
      storage_location TEXT NOT NULL,
      update_user_id TEXT NOT NULL,
      update_time INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (update_user_id) REFERENCES xm_sys_user(user_id)
    );
  `,
  
  // 水果分拣表
  CREATE_FRUIT_SORTING_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_fruit_sorting (
      sorting_id TEXT NOT NULL PRIMARY KEY,
      task_id TEXT NOT NULL,
      big_weight REAL DEFAULT 0.0,
      medium_weight REAL DEFAULT 0.0,
      small_weight REAL DEFAULT 0.0,
      bad_weight REAL DEFAULT 0.0,
      record_user_id TEXT NOT NULL,
      record_time INTEGER DEFAULT (strftime('%s', 'now')),
      remark TEXT,
      FOREIGN KEY (task_id) REFERENCES xm_task(task_id),
      FOREIGN KEY (record_user_id) REFERENCES xm_sys_user(user_id)
    );
  `,
  
  // 损耗记录表
  CREATE_LOSS_RECORD_TABLE: `
    CREATE TABLE IF NOT EXISTS xm_loss_record (
      loss_id TEXT NOT NULL PRIMARY KEY,
      task_id TEXT NOT NULL,
      loss_type TEXT NOT NULL,
      loss_quantity REAL NOT NULL,
      loss_reason TEXT,
      record_user_id TEXT NOT NULL,
      record_time INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (task_id) REFERENCES xm_task(task_id),
      FOREIGN KEY (record_user_id) REFERENCES xm_sys_user(user_id)
    );
  `
};

// 所有创建表的SQL语句数组
export const CREATE_TABLES_SQL = [
  DATABASE_SQL.CREATE_ROLE_TABLE,
  DATABASE_SQL.CREATE_USER_TABLE,
  DATABASE_SQL.CREATE_ATTENDANCE_TABLE,
  DATABASE_SQL.CREATE_SALARY_CONFIG_TABLE,
  DATABASE_SQL.CREATE_SALARY_RECORD_TABLE,
  DATABASE_SQL.CREATE_TASK_TABLE,
  DATABASE_SQL.CREATE_USER_TASK_RELATION_TABLE,
  DATABASE_SQL.CREATE_HARVESTING_TASK_TABLE,
  DATABASE_SQL.CREATE_DRONE_TRANSPORT_TASK_TABLE,
  DATABASE_SQL.CREATE_VEHICLE_TRANSPORT_TASK_TABLE,
  DATABASE_SQL.CREATE_PACKING_TASK_TABLE,
  DATABASE_SQL.CREATE_MOVING_TASK_TABLE,
  DATABASE_SQL.CREATE_PACKING_BOX_TABLE,
  DATABASE_SQL.CREATE_BOX_HANDOVER_SCAN_TABLE,
  DATABASE_SQL.CREATE_FRUIT_INVENTORY_TABLE,
  DATABASE_SQL.CREATE_FRUIT_SORTING_TABLE,
  DATABASE_SQL.CREATE_LOSS_RECORD_TABLE
];

// ==================== 数据库管理类 ====================

// 数据库配置
const DB_NAME = 'new_fruit_system.db';
const DB_VERSION = 1;

// 角色枚举
export enum Role {
  SORTER = '分果员',
  PARTNER = '分果厂合作方',
  PICKER = '采摘工',
  DRONE = '无人机操作员',
  PACKER = '打包工',
  DRIVER = '司机',
  MOVER = '搬运工'
}

// 任务状态枚举
export enum TaskStatus {
  PENDING = '待分配',
  ASSIGNED = '已分配',
  IN_PROGRESS = '进行中',
  COMPLETED = '已完成',
  EXCEPTION = '异常'
}

// 用户类型
export interface User {
  userId: string;
  userName: string;
  account: string;
  password: string;
  roleId: string;
  phone: string;
  userStatus: number;
}

// 任务类型
export interface Task {
  taskId: string;
  taskName: string;
  taskType: string;
  taskQuantity: number;
  taskDetailId: string;
  taskStatus: string;
  principalId: string;
  planId: string;
  createTime: number;
  updateTime: number;
}

// 水果分拣记录
export interface FruitSorting {
  sortingId: string;
  taskId: string;
  bigWeight: number;
  mediumWeight: number;
  smallWeight: number;
  badWeight: number;
  recordUserId: string;
  recordTime: number;
  remark: string;
}

// 损耗记录
export interface LossRecord {
  lossId: string;
  taskId: string;
  lossType: string;
  lossQuantity: number;
  lossReason: string;
  recordUserId: string;
  recordTime: number;
}

// 数据库管理类
export class NewDatabaseManager {
  private static instance: NewDatabaseManager;
  private rdbStore: relationalStore.RdbStore | null = null;

  // 单例模式
  static getInstance(): NewDatabaseManager {
    if (!NewDatabaseManager.instance) {
      NewDatabaseManager.instance = new NewDatabaseManager();
    }
    return NewDatabaseManager.instance;
  }

  // 初始化数据库
  async init(context: Context): Promise<void> {
    const config: relationalStore.StoreConfig = {
      name: DB_NAME,
      securityLevel: relationalStore.SecurityLevel.S1
    };

    try {
      this.rdbStore = await relationalStore.getRdbStore(context, config);
      await this.createTables();
      console.log('NewDatabase数据库初始化成功');
    } catch (err) {
      console.error('NewDatabase数据库初始化失败:', err);
      throw new Error('数据库初始化失败');
    }
  }

  // 创建表
  private async createTables(): Promise<void> {
    if (!this.rdbStore) return;

    try {
      // 开启外键支持
      await this.rdbStore.executeSql(DATABASE_SQL.ENABLE_FOREIGN_KEYS);

      // 执行所有建表语句
      for (const sql of CREATE_TABLES_SQL) {
        await this.rdbStore.executeSql(sql);
      }
      console.log('NewDatabase所有表创建成功');
    } catch (err) {
      console.error('NewDatabase创建表失败:', err);
      throw new Error('创建表失败');
    }
  }

  // ==================== 用户操作 ====================

  // 插入用户
  async insertUser(user: User): Promise<void> {
    if (!this.rdbStore) return;

    const valueBucket: relationalStore.ValuesBucket = {
      user_id: user.userId,
      user_name: user.userName,
      account: user.account,
      password: user.password,
      role_id: user.roleId,
      phone: user.phone,
      user_status: user.userStatus
    };

    await this.rdbStore.insert('xm_sys_user', valueBucket);
  }

  // 根据账号和密码获取用户
  async getUserByCredentials(account: string, password: string): Promise<User | null> {
    if (!this.rdbStore) return null;

    const sql = `SELECT * FROM xm_sys_user WHERE account = '${account}' AND password = '${password}'`;
    const resultSet = await this.rdbStore.querySql(sql);
    let user: User | null = null;

    if (resultSet.goToFirstRow()) {
      user = this.parseUser(resultSet);
    }
    resultSet.close();

    return user;
  }

  // 根据账号获取用户
  async getUserByAccount(account: string): Promise<User | null> {
    if (!this.rdbStore) return null;

    const sql = `SELECT * FROM xm_sys_user WHERE account = '${account}'`;
    const resultSet = await this.rdbStore.querySql(sql);
    let user: User | null = null;

    if (resultSet.goToFirstRow()) {
      user = this.parseUser(resultSet);
    }
    resultSet.close();

    return user;
  }

  // 解析用户
  private parseUser(resultSet: relationalStore.ResultSet): User {
    return {
      userId: resultSet.getString(resultSet.getColumnIndex('user_id')),
      userName: resultSet.getString(resultSet.getColumnIndex('user_name')),
      account: resultSet.getString(resultSet.getColumnIndex('account')),
      password: resultSet.getString(resultSet.getColumnIndex('password')),
      roleId: resultSet.getString(resultSet.getColumnIndex('role_id')),
      phone: resultSet.getString(resultSet.getColumnIndex('phone')),
      userStatus: resultSet.getLong(resultSet.getColumnIndex('user_status'))
    };
  }

  // ==================== 任务操作 ====================

  // 插入任务
  async insertTask(task: Task): Promise<void> {
    if (!this.rdbStore) return;

    const valueBucket: relationalStore.ValuesBucket = {
      task_id: task.taskId,
      task_name: task.taskName,
      task_type: task.taskType,
      task_quantity: task.taskQuantity,
      task_detail_id: task.taskDetailId,
      task_status: task.taskStatus,
      principal_id: task.principalId,
      plan_id: task.planId,
      create_time: task.createTime,
      update_time: task.updateTime
    };

    await this.rdbStore.insert('xm_task', valueBucket);
  }

  // 获取所有任务
  async getAllTasks(): Promise<Task[]> {
    if (!this.rdbStore) return [];

    const sql = `SELECT * FROM xm_task ORDER BY create_time DESC`;
    const resultSet = await this.rdbStore.querySql(sql);
    const tasks: Task[] = [];

    while (resultSet.goToNextRow()) {
      tasks.push(this.parseTask(resultSet));
    }
    resultSet.close();

    return tasks;
  }

  // 根据任务状态获取任务
  async getTasksByStatus(status: string): Promise<Task[]> {
    if (!this.rdbStore) return [];

    const sql = `SELECT * FROM xm_task WHERE task_status = '${status}' ORDER BY create_time DESC`;
    const resultSet = await this.rdbStore.querySql(sql);
    const tasks: Task[] = [];

    while (resultSet.goToNextRow()) {
      tasks.push(this.parseTask(resultSet));
    }
    resultSet.close();

    return tasks;
  }

  // 根据ID获取任务
  async getTaskById(taskId: string): Promise<Task | null> {
    if (!this.rdbStore) return null;

    const sql = `SELECT * FROM xm_task WHERE task_id = '${taskId}'`;
    const resultSet = await this.rdbStore.querySql(sql);
    let task: Task | null = null;

    if (resultSet.goToFirstRow()) {
      task = this.parseTask(resultSet);
    }
    resultSet.close();

    return task;
  }

  // 更新任务
  async updateTask(task: Task): Promise<void> {
    if (!this.rdbStore) return;

    const valueBucket: relationalStore.ValuesBucket = {
      task_name: task.taskName,
      task_type: task.taskType,
      task_quantity: task.taskQuantity,
      task_detail_id: task.taskDetailId,
      task_status: task.taskStatus,
      principal_id: task.principalId,
      plan_id: task.planId,
      update_time: Math.floor(Date.now() / 1000)
    };

    const predicates = new relationalStore.RdbPredicates('xm_task');
    predicates.equalTo('task_id', task.taskId);

    await this.rdbStore.update(valueBucket, predicates);
  }

  // 更新任务状态
  async updateTaskStatus(taskId: string, status: string): Promise<void> {
    if (!this.rdbStore) return;

    const valueBucket: relationalStore.ValuesBucket = {
      task_status: status,
      update_time: Math.floor(Date.now() / 1000)
    };

    const predicates = new relationalStore.RdbPredicates('xm_task');
    predicates.equalTo('task_id', taskId);

    await this.rdbStore.update(valueBucket, predicates);
  }

  // 解析任务
  private parseTask(resultSet: relationalStore.ResultSet): Task {
    return {
      taskId: resultSet.getString(resultSet.getColumnIndex('task_id')),
      taskName: resultSet.getString(resultSet.getColumnIndex('task_name')),
      taskType: resultSet.getString(resultSet.getColumnIndex('task_type')),
      taskQuantity: resultSet.getLong(resultSet.getColumnIndex('task_quantity')),
      taskDetailId: resultSet.getString(resultSet.getColumnIndex('task_detail_id')),
      taskStatus: resultSet.getString(resultSet.getColumnIndex('task_status')),
      principalId: resultSet.getString(resultSet.getColumnIndex('principal_id')),
      planId: resultSet.getString(resultSet.getColumnIndex('plan_id')),
      createTime: resultSet.getLong(resultSet.getColumnIndex('create_time')),
      updateTime: resultSet.getLong(resultSet.getColumnIndex('update_time'))
    };
  }

  // ==================== 水果分拣操作 ====================

  // 插入水果分拣记录
  async insertFruitSorting(sorting: FruitSorting): Promise<void> {
    if (!this.rdbStore) return;

    const valueBucket: relationalStore.ValuesBucket = {
      sorting_id: sorting.sortingId,
      task_id: sorting.taskId,
      big_weight: sorting.bigWeight,
      medium_weight: sorting.mediumWeight,
      small_weight: sorting.smallWeight,
      bad_weight: sorting.badWeight,
      record_user_id: sorting.recordUserId,
      record_time: sorting.recordTime,
      remark: sorting.remark
    };

    await this.rdbStore.insert('xm_fruit_sorting', valueBucket);
  }

  // 根据任务ID获取水果分拣记录
  async getFruitSortingByTaskId(taskId: string): Promise<FruitSorting | null> {
    if (!this.rdbStore) return null;

    const sql = `SELECT * FROM xm_fruit_sorting WHERE task_id = '${taskId}'`;
    const resultSet = await this.rdbStore.querySql(sql);
    let sorting: FruitSorting | null = null;

    if (resultSet.goToFirstRow()) {
      sorting = this.parseFruitSorting(resultSet);
    }
    resultSet.close();

    return sorting;
  }

  // 更新水果分拣记录
  async updateFruitSorting(sorting: FruitSorting): Promise<void> {
    if (!this.rdbStore) return;

    const valueBucket: relationalStore.ValuesBucket = {
      big_weight: sorting.bigWeight,
      medium_weight: sorting.mediumWeight,
      small_weight: sorting.smallWeight,
      bad_weight: sorting.badWeight,
      record_user_id: sorting.recordUserId,
      record_time: sorting.recordTime,
      remark: sorting.remark
    };

    const predicates = new relationalStore.RdbPredicates('xm_fruit_sorting');
    predicates.equalTo('sorting_id', sorting.sortingId);

    await this.rdbStore.update(valueBucket, predicates);
  }

  // 解析水果分拣记录
  private parseFruitSorting(resultSet: relationalStore.ResultSet): FruitSorting {
    return {
      sortingId: resultSet.getString(resultSet.getColumnIndex('sorting_id')),
      taskId: resultSet.getString(resultSet.getColumnIndex('task_id')),
      bigWeight: resultSet.getDouble(resultSet.getColumnIndex('big_weight')),
      mediumWeight: resultSet.getDouble(resultSet.getColumnIndex('medium_weight')),
      smallWeight: resultSet.getDouble(resultSet.getColumnIndex('small_weight')),
      badWeight: resultSet.getDouble(resultSet.getColumnIndex('bad_weight')),
      recordUserId: resultSet.getString(resultSet.getColumnIndex('record_user_id')),
      recordTime: resultSet.getLong(resultSet.getColumnIndex('record_time')),
      remark: resultSet.getString(resultSet.getColumnIndex('remark'))
    };
  }

  // ==================== 损耗记录操作 ====================

  // 插入损耗记录
  async insertLossRecord(loss: LossRecord): Promise<void> {
    if (!this.rdbStore) return;

    const valueBucket: relationalStore.ValuesBucket = {
      loss_id: loss.lossId,
      task_id: loss.taskId,
      loss_type: loss.lossType,
      loss_quantity: loss.lossQuantity,
      loss_reason: loss.lossReason,
      record_user_id: loss.recordUserId,
      record_time: loss.recordTime
    };

    await this.rdbStore.insert('xm_loss_record', valueBucket);
  }

  // 根据任务ID获取损耗记录
  async getLossRecordsByTaskId(taskId: string): Promise<LossRecord[]> {
    if (!this.rdbStore) return [];

    const sql = `SELECT * FROM xm_loss_record WHERE task_id = '${taskId}' ORDER BY record_time DESC`;
    const resultSet = await this.rdbStore.querySql(sql);
    const losses: LossRecord[] = [];

    while (resultSet.goToNextRow()) {
      losses.push(this.parseLossRecord(resultSet));
    }
    resultSet.close();

    return losses;
  }

  // 解析损耗记录
  private parseLossRecord(resultSet: relationalStore.ResultSet): LossRecord {
    return {
      lossId: resultSet.getString(resultSet.getColumnIndex('loss_id')),
      taskId: resultSet.getString(resultSet.getColumnIndex('task_id')),
      lossType: resultSet.getString(resultSet.getColumnIndex('loss_type')),
      lossQuantity: resultSet.getDouble(resultSet.getColumnIndex('loss_quantity')),
      lossReason: resultSet.getString(resultSet.getColumnIndex('loss_reason')),
      recordUserId: resultSet.getString(resultSet.getColumnIndex('record_user_id')),
      recordTime: resultSet.getLong(resultSet.getColumnIndex('record_time'))
    };
  }

  // ==================== 通用操作 ====================

  // 关闭数据库
  async close(): Promise<void> {
    if (this.rdbStore) {
      await this.rdbStore.close();
      this.rdbStore = null;
    }
  }

  // 执行原始SQL
  async executeSql(sql: string): Promise<void> {
    if (!this.rdbStore) return;
    await this.rdbStore.executeSql(sql);
  }

  // 查询原始SQL
  async querySql(sql: string): Promise<relationalStore.ResultSet> {
    if (!this.rdbStore) {
      throw new Error('数据库未初始化');
    }
    return await this.rdbStore.querySql(sql);
  }
}

// 导出实例
export default NewDatabaseManager.getInstance();
