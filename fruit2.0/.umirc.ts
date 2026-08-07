// umirc.ts
import { defineConfig } from "@umijs/max";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";

export default defineConfig({
  antd: {},
  access: {},
  model: {},
  initialState: {},
  request: {},
  // 内置布局配置
  layout: {
    theme: "light",
    // title 和 logo 在 app.tsx 中配置，以禁用点击跳转
    title: "果蔬产销一体化系统",
    fixSiderbar: true,
    fixHeader: true,
    locale: false,
  },
  routes: [
    // 重定向旧路径到新路径
    {
      path: "/factory/packing/salaryCalculate",
      redirect: "/fruit-sorting-factory/salaryCalculate",
    },
    {
      path: "/factory/packing/index",
      redirect: "/fruit-sorting-factory/index",
    },
    {
      path: "/factory/packing/packingManage",
      redirect: "/fruit-sorting-factory/packingManage",
    },
    // 登录页路由 - 独立布局，不显示导航栏
    {
      name: "登录",
      path: "/login",
      component: "@/pages/Login",
      layout: false,
    },
    // 根路径重定向：默认跳转到登录页
    {
      path: "/",
      redirect: "/login",
    },
    // Dashboard 首页
    {
      name: "首页",
      path: "/dashboard",
      access: 'admin',
      component: "@/pages/Dashboard",
    },

    // 工厂模块（原有）
    {
      name: "采摘规划",
      path: "/factory/harvest",
      access: 'admin',
      routes: [
        {
          name: "规划预测",
          path: "/factory/harvest/orderManage",
          component: "@/pages/factory/harvest/OrderManage",
        },
        {
          name: "任务分配",
          path: "/factory/harvest/assignment",
          component: "@/pages/factory/harvest/assignment",
        },
        {
          name: "规划查看",
          path: "/factory/harvest/view",
          component: "@/pages/factory/harvest/view",
        },
      ],
    },
    // 分果管理
    // {
    //   name: "分果管理",
    //   path: "/factory/packing",
    //   routes: [
    //     {
    //       name: "任务管理",
    //       path: "/factory/packing/index",
    //       component: "@/pages/factory/packing/index",
    //     },
    //     {
    //       name: "任务分配",
    //       path: "/factory/packing/salaryCalculate",
    //       component: "@/pages/financial/SalaryCalculate",
    //     },
    //     {
    //       name: "分果打包任务分配",
    //       path: "/factory/packing/packingManage",
    //       component: "@/pages/factory/harvest/PackingManage",
    //     },
    //   ],
    // },
    // 订单管理模块（核心）- 嵌套路由
    {
      name: "订单管理",
      path: "/order",
      access: 'admin',
      routes: [
        {
          name: "订单列表",
          path: "/order/list",
          component: "@/pages/order/index",
        },
        {
          name: "订单详情",
          path: "/order/detail/:orderId",
          component: "@/pages/order/detail",
          hideInMenu: true,
        },
        {
          name: "收货管理",
          path: "/order/receive",
          component: "@/pages/order/receive",
        },
        {
          name: "物流管理",
          path: "/order/logistics",
          component: "@/pages/order/logistics",
        },
        {
          name: "库存管理",
          path: "/order/inventory",
          component: "@/pages/order/inventory",
        },
      ],
    },
    {
      name: "市场分析",
      path: "/market",
      access: "admin",
      routes: [
        {
          name: "价格趋势",
          path: "/market/price-trend",
          component: "@/pages/market/price-trend/index",
        },
      ],
    },
    // 商品管理模块
    {
      name: "商品管理",
      path: "/product",
      access: 'admin',
      routes: [
        {
          name: "商品列表",
          path: "/product",
          component: "@/pages/Product/index",
        },
        {
          name: "新增商品",
          path: "/product/form",
          component: "@/pages/Product/ProductForm",
          hideInMenu: true,
        },
        {
          name: "编辑商品",
          path: "/product/form/:id",
          component: "@/pages/Product/ProductForm",
          hideInMenu: true,
        },
      ],
    },
    {
      name: "系统管理",
      path: "/system",
      access: 'admin',
      routes: [
        {
          name: "权限与审计",
          path: "/system",
          component: "@/pages/system/index",
        },
      ],
    },
    {
      name: "人员管理",
      path: "/staff/list",
      component: "@/pages/staff-management/list",
      access: 'admin',
    },
    {
      name: "合作方管理",
      path: "/cooperation",
      access: 'admin',
      routes: [
        {
          name: "合作方管理",
          path: "/cooperation",
          component: "@/pages/cooperation/index",
        },
      ],
    },
    // 财务管理
    {
      name: "财务管理",
      path: "/finance",
      component: "@/pages/FinanceManagement/index",
      access: 'finance',
      routes: [
        {
          name: "收支记录",
          path: "/finance/records",
          component: "@/pages/FinanceManagement/records/index",
        },
        {
          name: "工资管理",
          path: "/finance/salary",
          component: "@/pages/FinanceManagement/salary/index",
        },
        {
          name: "薪资规则",
          path: "/finance/salary-rules",
          component: "@/pages/FinanceManagement/salaryRules/index",
        },
        {
          name: "合作方结算",
          path: "/finance/partner-settlement",
          component: "@/pages/FinanceManagement/PartnerSettlement",
        },
        {
          name: "盈亏分析",
          path: "/finance/simple-profit-analysis",
          component: "@/pages/FinanceManagement/simpleProfitAnalysis/index",
        },
      ],
    },
    // 采摘任务管理
    {
      name: "采摘总负责任务管理",
      path: "/harvesting-manager",
      component: "@/pages/HarvestingManager/index",
      access: 'harvesting',
      routes: [
        {
          name: "任务收件箱",
          path: "/harvesting-manager/task-inbox",
          component: "@/pages/HarvestingManager/task-inbox/index",
        },
        {
          name: "地块资源调度",
          path: "/harvesting-manager/resource-dispatch-tasks",
          component: "@/pages/HarvestingManager/resource-dispatch-tasks/index",
        },
        {
          name: "日报上报",
          path: "/harvesting-manager/report-history",
          component: "@/pages/HarvestingManager/report-history/index",
        },
        {
          name: "员工管理",
          path: "employee/list",
          component: "@/pages/HarvestingManager/employee-management/list",
        },
        {
          name: "资源管理",
          path: "/harvesting-manager/resource",
          component: "@/pages/HarvestingManager/resource-management/index",
        },
        {
          name: "异常管理",
          path: "/harvesting-manager/exception",
          component: "@/pages/HarvestingManager/exception-management/index",
        },
      ],
    },
    // 分果厂管理
    {
      name: "分果厂管理",
      path: "/fruit-sorting-factory",
      access: 'admin',
      routes: [
        {
          name: "任务管理",
          path: "/fruit-sorting-factory/index",
          component: "@/pages/factory/packing/index",
        },
        {
          name: "任务分配",
          path: "/fruit-sorting-factory/salaryCalculate",
          component: "@/pages/financial/SalaryCalculate",
        },
        {
          name: "分果打包任务分配",
          path: "/fruit-sorting-factory/packingManage",
          component: "@/pages/factory/harvest/PackingManage",
        },
        {
          name: "分果结果上报",
          path: "/fruit-sorting-factory/result-report",
          component: "@/pages/fruit-sorting-factory/reporting/result-report",
          access: 'admin',
        },
        {
          name: "粗分任务",
          path: "/fruit-sorting-factory/rough-task",
          component: "@/pages/fruit-sorting-factory/reporting/rough-task",
          access: 'admin',
        },
        // {
        //   name: "产能上报",
        //   path: "/fruit-sorting-factory/capacity-report",
        //   component: "@/pages/fruit-sorting-factory/reporting/capacity-report",
        //   access: 'admin',
        // },
        {
          name: "质检复核",
          path: "/fruit-sorting-factory/review-task",
          component: "@/pages/fruit-sorting-factory/review/review-task",
          access: 'admin',
        },
        {
          name: "对账结算",
          path: "/fruit-sorting-factory/settlement",
          component: "@/pages/fruit-sorting-factory/settlement/settlement",
          access: 'admin',
        },
        {
          name: "异常管理",
          path: "/fruit-sorting-factory/exception",
          component: "@/pages/fruit-sorting-factory/exception/exception",
          access: 'admin',
        },
      ],
    },
    // 智能助手页面
    {
      name: "智能助手",
      path: "/ai-assistant",
      component: "@/pages/AIAssistant",
    },
  ],
  runtimePublicPath: false,
  publicPath: "/",
  npmClient: "pnpm",
  // 配置Mock：开发环境启用

  // 核心：代理配置（地址从环境变量读取，避免硬编码）
  proxy: {
    "/prod-api": {
      // 本地后端（开发环境）
      target: process.env.UMI_APP_BACKEND_URL || "http://localhost:8080",
      changeOrigin: true,
      pathRewrite: { "^/prod-api": "" },
      secure: false,
    },
    // 智能体服务代理
    "/api/real": {
      target: process.env.UMI_AGENT_API_URL || "http://localhost:8081",
      changeOrigin: true,
      secure: false,
    },
    // AI 数据分析服务代理
    "/upload-auto": {
      target: process.env.UMI_APP_AI_ANALYSIS_HTTP_URL || "http://localhost:5008",
      changeOrigin: true,
      autoRewrite: true,
      secure: false,
    },
    "/data/dis": {
      target: process.env.UMI_APP_AI_ANALYSIS_WS_URL || "ws://localhost:5008",
      changeOrigin: true,
      autoRewrite: true,
      ws: true,
      secure: false,
    },
    // SCIW Python 预测服务代理
    "/sciw-api": {
      target: process.env.UMI_SCIW_API_URL || "http://127.0.0.1:8000",
      changeOrigin: true,
      pathRewrite: { "^/sciw-api": "" },
      secure: false,
    },
  },

  // 添加 vite 插件配置
  vite: {
    plugins: [
      // 自动导入 Element Plus 的 API
      AutoImport({
        resolvers: [ElementPlusResolver()],
      }),
      // 自动导入 Element Plus 组件
      Components({
        resolvers: [ElementPlusResolver()],
      }),
    ],
    server: {
      port: 8002, // 更改端口为 8002
      hmr: {
        protocol: 'ws',
        host: 'localhost',
        port: 8002, // 使用与主服务器相同的端口
      },
    },
  },
});
