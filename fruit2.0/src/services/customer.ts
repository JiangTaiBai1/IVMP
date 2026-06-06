// src/services/customer.ts
import request from './request';

// 买家管理相关API
const services = {
  // 获取买家列表
  getCustomerList: (params?: any) => {
    return request({
      url: '/api/buyer',
      method: 'GET',
      params,
    });
  },

  // 获取买家详情
  getCustomerDetail: (id: string) => {
    return request({
      url: `/api/buyer/${id}`,
      method: 'GET',
    });
  },

  // 新增买家
  addCustomer: (data: any) => {
    return request({
      url: '/api/buyer',
      method: 'POST',
      data,
    });
  },

  // 更新买家信息
  updateCustomer: (id: string, data: any) => {
    return request({
      url: `/api/buyer/${id}`,
      method: 'PUT',
      data,
    });
  },

  // 删除买家
  deleteCustomer: (id: string) => {
    return request({
      url: `/api/buyer/${id}`,
      method: 'DELETE',
    });
  },

  // 导入买家数据
  importCustomers: (data: FormData) => {
    return request({
      url: '/api/buyer/import',
      method: 'POST',
      data,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // 导出买家数据
  exportCustomers: (params?: any) => {
    return request({
      url: '/api/buyer/export',
      method: 'GET',
      params,
      responseType: 'blob',
    });
  },
};

export default services;