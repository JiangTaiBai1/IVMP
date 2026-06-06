import request from '@/utils/request';

export interface Product {
  id?: number;
  productCode?: string;
  name?: string;
  grade?: string;
  fruitType?: string;
  packWeight?: number;
  packType?: string;
  packMaterial?: string;
  unit?: string;
  retailPrice?: number;
  wholesalePrice?: number;
  status?: number;
  channels?: string;
  mainImage?: string;
  detailImages?: string;
  description?: string;
  sortOrder?: number;
  salesCount?: number;
  availableStock?: number;
  statusName?: string;
  createTime?: string;
  updateTime?: string;
  remark?: string;
}

export interface ProductQuery {
  productCode?: string;
  name?: string;
  grade?: string;
  fruitType?: string;
  status?: number;
  pageNum?: number;
  pageSize?: number;
}

// 查询商品列表
export function getProductList(params: ProductQuery) {
  return request({
    url: '/product/list',
    method: 'get',
    params,
  });
}

// 获取商品详情
export function getProductDetail(id: number) {
  return request({
    url: `/product/${id}`,
    method: 'get',
  });
}

// 根据商品编码查询
export function getProductByCode(productCode: string) {
  return request({
    url: `/product/code/${productCode}`,
    method: 'get',
  });
}

// 生成商品编码
export function generateProductCode() {
  return request({
    url: '/product/generateCode',
    method: 'get',
  });
}

// 新增商品
export function addProduct(data: Product) {
  return request({
    url: '/product',
    method: 'post',
    data,
  });
}

// 修改商品
export function updateProduct(data: Product) {
  return request({
    url: '/product',
    method: 'put',
    data,
  });
}

// 删除商品
export function deleteProduct(ids: number[]) {
  return request({
    url: `/product/${ids.join(',')}`,
    method: 'delete',
  });
}

// 批量上架
export function batchOnShelf(ids: number[]) {
  return request({
    url: '/product/batchOnShelf',
    method: 'put',
    data: ids,
  });
}

// 批量下架
export function batchOffShelf(ids: number[]) {
  return request({
    url: '/product/batchOffShelf',
    method: 'put',
    data: ids,
  });
}

// 批量调整价格
export function batchAdjustPrice(ids: number[], priceAdjustRate: number) {
  return request({
    url: '/product/batchAdjustPrice',
    method: 'put',
    data: {
      ids,
      priceAdjustRate,
    },
  });
}

// 查询等级可用库存
export function getAvailableStock(grade: string) {
  return request({
    url: `/product/availableStock/${grade}`,
    method: 'get',
  });
}

// 导出商品数据
export function exportProduct(params: ProductQuery) {
  return request({
    url: '/product/export',
    method: 'post',
    params,
    responseType: 'blob',
  });
}
