package com.service.impl;

import java.math.BigDecimal;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;

import com.common.ServiceException;
import com.domain.FinishedProductInventory;
import com.mapper.FinishedProductInventoryMapper;
import com.utils.SecurityUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.mapper.XmProductMapper;
import com.domain.XmProduct;
import com.service.IXmProductService;

/**
 * 商品管理Service业务层处理
 * 
 * @author xm
 * @date 2026-04-30
 */
@Service
public class XmProductServiceImpl implements IXmProductService {
    @Autowired
    private XmProductMapper xmProductMapper;

    @Autowired
    private FinishedProductInventoryMapper finishedProductInventoryMapper;

    /**
     * 查询商品
     * 
     * @param id 商品主键
     * @return 商品
     */
    @Override
    public XmProduct selectXmProductById(Long id) {
        XmProduct product = xmProductMapper.selectXmProductById(id);
        if (product != null && product.getGrade() != null) {
            // 查询可用库存
            BigDecimal availableStock = getAvailableStockByGrade(product.getGrade());
            product.setAvailableStock(availableStock);
        }
        return product;
    }

    /**
     * 根据商品编码查询商品
     * 
     * @param productCode 商品编码
     * @return 商品
     */
    @Override
    public XmProduct selectXmProductByCode(String productCode) {
        return xmProductMapper.selectXmProductByCode(productCode);
    }

    /**
     * 查询商品列表
     * 
     * @param xmProduct 商品
     * @return 商品
     */
    @Override
    public List<XmProduct> selectXmProductList(XmProduct xmProduct) {
        List<XmProduct> list = xmProductMapper.selectXmProductList(xmProduct);
        // 批量查询库存信息
        for (XmProduct product : list) {
            if (product.getGrade() != null) {
                BigDecimal availableStock = getAvailableStockByGrade(product.getGrade());
                product.setAvailableStock(availableStock);
            }
        }
        return list;
    }

    /**
     * 新增商品
     * 
     * @param xmProduct 商品
     * @return 结果
     */
    @Override
    public int insertXmProduct(XmProduct xmProduct) {
        // 检查商品编码唯一性
        if (!checkProductCodeUnique(xmProduct.getProductCode(), null)) {
            throw new ServiceException("商品编码已存在：" + xmProduct.getProductCode());
        }

        // 如果直接上架（status=1），校验库存
        if ("1".equals(xmProduct.getStatus())) {
            validateStockForOnShelf(xmProduct.getName(), xmProduct.getGrade());
        }

        // 设置创建信息
        xmProduct.setCreateBy(SecurityUtils.getUsername());
        xmProduct.setCreateTime(new Date());
        xmProduct.setUpdateTime(new Date());

        // 初始化销售数量
        if (xmProduct.getSalesCount() == null) {
            xmProduct.setSalesCount(0);
        }

        return xmProductMapper.insertXmProduct(xmProduct);
    }

    /**
     * 修改商品
     * 
     * @param xmProduct 商品
     * @return 结果
     */
    @Override
    public int updateXmProduct(XmProduct xmProduct) {
        // 检查商品编码唯一性
        if (!checkProductCodeUnique(xmProduct.getProductCode(), xmProduct.getId())) {
            throw new ServiceException("商品编码已存在：" + xmProduct.getProductCode());
        }

        // 如果从非上架状态改为上架，校验库存
        if ("1".equals(xmProduct.getStatus())) {
            XmProduct existing = xmProductMapper.selectXmProductById(xmProduct.getId());
            if (existing != null && !"1".equals(existing.getStatus())) {
                validateStockForOnShelf(xmProduct.getName() != null ? xmProduct.getName() : existing.getName(),
                        xmProduct.getGrade() != null ? xmProduct.getGrade() : existing.getGrade());
            }
        }

        // 设置更新信息
        xmProduct.setUpdateBy(SecurityUtils.getUsername());
        xmProduct.setUpdateTime(new Date());

        return xmProductMapper.updateXmProduct(xmProduct);
    }

    /**
     * 校验上架所需库存
     */
    private void validateStockForOnShelf(String productName, String grade) {
        if (grade == null || grade.isEmpty()) {
            throw new ServiceException("上架商品必须设置等级");
        }
        BigDecimal availableStock = getAvailableStockByGrade(grade);
        if (availableStock == null || availableStock.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ServiceException("商品【" + productName + "】对应等级【" + grade + "】库存不足，无法上架");
        }
    }

    /**
     * 批量删除商品
     * 
     * @param ids 需要删除的商品主键
     * @return 结果
     */
    @Override
    public int deleteXmProductByIds(Long[] ids) {
        // TODO: 检查商品是否已产生订单，如有订单则不允许删除
        return xmProductMapper.deleteXmProductByIds(ids);
    }

    /**
     * 删除商品信息
     * 
     * @param id 商品主键
     * @return 结果
     */
    @Override
    public int deleteXmProductById(Long id) {
        // TODO: 检查商品是否已产生订单，如有订单则不允许删除
        return xmProductMapper.deleteXmProductById(id);
    }

    /**
     * 批量上架商品
     * 
     * @param ids 商品ID列表
     * @return 结果
     */
    @Override
    public int batchOnShelf(Long[] ids) {
        // 检查库存是否充足
        for (Long id : ids) {
            XmProduct product = xmProductMapper.selectXmProductById(id);
            if (product != null) {
                BigDecimal availableStock = getAvailableStockByGrade(product.getGrade());
                if (availableStock == null || availableStock.compareTo(BigDecimal.ZERO) <= 0) {
                    throw new ServiceException(
                            "商品【" + product.getName() + "】对应等级【" + product.getGrade() + "】库存不足，无法上架");
                }
            }
        }
        return xmProductMapper.batchUpdateStatus(ids, 1);
    }

    /**
     * 批量下架商品
     * 
     * @param ids 商品ID列表
     * @return 结果
     */
    @Override
    public int batchOffShelf(Long[] ids) {
        return xmProductMapper.batchUpdateStatus(ids, 2);
    }

    /**
     * 批量调整价格
     * 
     * @param ids             商品ID列表
     * @param priceAdjustRate 价格调整比例
     * @return 结果
     */
    @Override
    public int batchAdjustPrice(Long[] ids, BigDecimal priceAdjustRate) {
        if (priceAdjustRate == null || priceAdjustRate.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ServiceException("价格调整比例必须大于0");
        }
        return xmProductMapper.batchUpdatePrice(ids, priceAdjustRate);
    }

    /**
     * 更新商品销售数量
     * 
     * @param id       商品ID
     * @param quantity 增加的数量
     * @return 结果
     */
    @Override
    public int updateSalesCount(Long id, Integer quantity) {
        return xmProductMapper.updateSalesCount(id, quantity);
    }

    /**
     * 检查商品编码是否唯一
     * 
     * @param productCode 商品编码
     * @param id          商品ID
     * @return true-唯一，false-不唯一
     */
    @Override
    public boolean checkProductCodeUnique(String productCode, Long id) {
        int count = xmProductMapper.checkProductCodeUnique(productCode, id);
        return count == 0;
    }

    /**
     * 生成商品编码
     * 
     * @return 商品编码
     */
    @Override
    public String generateProductCode() {
        SimpleDateFormat sdf = new SimpleDateFormat("yyyyMMdd");
        String dateStr = sdf.format(new Date());

        // 查询今天已有的商品数量
        XmProduct query = new XmProduct();
        List<XmProduct> list = xmProductMapper.selectXmProductList(query);

        // 过滤今天创建的商品
        long todayCount = list.stream()
                .filter(p -> p.getProductCode() != null && p.getProductCode().startsWith("P-" + dateStr))
                .count();

        // 生成新编码
        String sequence = String.format("%03d", todayCount + 1);
        return "P-" + dateStr + "-" + sequence;
    }

    /**
     * 查询商品可用库存（根据等级从成品库存中查询）
     * 
     * @param grade 等级
     * @return 可用库存（kg）
     */
    @Override
    public BigDecimal getAvailableStockByGrade(String grade) {
        if (grade == null || grade.isEmpty()) {
            return BigDecimal.ZERO;
        }

        // 查询成品库存
        FinishedProductInventory query = new FinishedProductInventory();
        query.setGrade(grade);
        List<FinishedProductInventory> inventoryList = finishedProductInventoryMapper
                .selectFinishedProductInventoryList(query);

        // 计算总库存
        BigDecimal totalStock = BigDecimal.ZERO;
        for (FinishedProductInventory inventory : inventoryList) {
            if (inventory.getQuantity() != null) {
                totalStock = totalStock.add(inventory.getQuantity());
            }
        }

        return totalStock;
    }
}
