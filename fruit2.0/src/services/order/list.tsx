// src/pages/order/list.tsx
import React, { useState, useEffect } from "react";
import { Table, Button, Space, Input, Select, message } from "antd";
import { orderApi } from "@/services/xm/orderApi";

const OrderList = () => {
  // 状态定义
  const [list, setList] = useState([]); // 订单列表数据
  const [total, setTotal] = useState(0); // 总条数
  const [loading, setLoading] = useState(false); // 加载状态
  // 查询参数（和后端分页规则匹配）
  const [params, setParams] = useState({
    pageNum: 1,
    pageSize: 10,
    orderNo: "", // 订单编号
    status: "", // 订单状态
  });

  // 核心：获取订单列表数据
  const fetchOrderList = async () => {
    setLoading(true); // 显示加载中
    try {
      // 调用接口，传查询参数
      const res = await orderApi.getOrderList(params);
      setList(res.list); // 存列表数据
      setTotal(res.total); // 存总条数
    } catch (error: any) {
      console.error("获取订单失败：", error);
      message.error(error?.message || "获取订单列表失败，请稍后重试");
    } finally {
      setLoading(false); // 隐藏加载中
    }
  };

  // 搜索按钮点击
  const handleSearch = () => {
    params.pageNum = 1; // 搜索后重置页码
    fetchOrderList();
  };

  // 重置按钮点击
  const handleReset = () => {
    setParams({ pageNum: 1, pageSize: 10, orderNo: "", status: "" });
    fetchOrderList();
  };

  // 分页切换
  const handleTableChange = (pagination) => {
    setParams({
      ...params,
      pageNum: pagination.current, // 当前页码
      pageSize: pagination.pageSize, // 每页条数
    });
    fetchOrderList();
  };

  // 页面加载时自动获取列表
  useEffect(() => {
    fetchOrderList();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      {/* 搜索区域 */}
      <Space style={{ marginBottom: 20 }}>
        <Input
          placeholder="请输入订单编号"
          value={params.orderNo}
          onChange={(e) => setParams({ ...params, orderNo: e.target.value })}
          style={{ width: 200 }}
        />
        <Select
          placeholder="请选择订单状态"
          value={params.status}
          onChange={(v) => setParams({ ...params, status: v })}
          style={{ width: 150 }}
          options={[
            { label: "待付款", value: "0" },
            { label: "已付款", value: "1" },
            { label: "已发货", value: "2" },
            { label: "已完成", value: "3" },
          ]}
        />
        <Button type="primary" onClick={handleSearch}>
          查询
        </Button>
        <Button onClick={handleReset}>重置</Button>
        <Button type="primary" onClick={() => console.log("新增订单")}>
          新增
        </Button>
      </Space>

      {/* 订单表格 */}
      <Table
        // 列配置
        columns={[
          { title: "订单ID", dataIndex: "orderId", key: "orderId" },
          { title: "订单编号", dataIndex: "orderNo", key: "orderNo" },
          { title: "订单金额(元)", dataIndex: "amount", key: "amount" },
          { title: "买家名称", dataIndex: "buyerName", key: "buyerName" },
          { title: "买家电话", dataIndex: "buyerPhone", key: "buyerPhone" },
          {
            title: "订单状态",
            dataIndex: "status",
            key: "status",
            render: (v) => {
              const map = {
                "0": "待付款",
                "1": "已付款",
                "2": "已发货",
                "3": "已完成",
              };
              return map[v] || "未知";
            },
          },
          { title: "创建时间", dataIndex: "createTime", key: "createTime" },
          {
            title: "操作",
            key: "action",
            render: (_, record) => (
              <Space>
                <Button onClick={() => console.log("查看详情", record.orderId)}>
                  详情
                </Button>
                <Button
                  danger
                  onClick={() => {
                    orderApi.deleteOrder(record.orderId)
                      .then(fetchOrderList)
                      .catch((err: any) => {
                        console.error("删除订单失败：", err);
                        message.error(err?.message || "删除订单失败，请稍后重试");
                      });
                  }}
                >
                  删除
                </Button>
              </Space>
            ),
          },
        ]}
        dataSource={list} // 表格数据
        rowKey="orderId" // 唯一标识
        loading={loading} // 加载状态
        // 分页配置
        pagination={{
          current: params.pageNum,
          pageSize: params.pageSize,
          total: total,
          showSizeChanger: true, // 显示条数切换
          showTotal: (total) => `共 ${total} 条订单`,
        }}
        onChange={handleTableChange} // 分页/排序/筛选触发
      />
    </div>
  );
};

export default OrderList;
