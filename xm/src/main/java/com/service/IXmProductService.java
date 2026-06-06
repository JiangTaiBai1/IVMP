package com.service;

import java.math.BigDecimal;
import java.util.List;
import com.domain.XmProduct;

/**
 * 商品管理Service接口
 * 
 * @author xm
 * @date 2026-04-30
 */
public interface IXmProductService 
{
    /**
     * 查询商品
     * 
     * @param id 商品主键
     * @return 商品
     */
    XmProduct selectXmProductById(Long id);

    /**
     * 根据商品编码查询商品
     * 
     * @param productCode 商品编码
     * @return 商品
     */
    XmProduct selectXmProductByCode(String productCode);

    /**
     * 查询商品列表
     * 
     * @param xmProduct 商品
     * @return 商品集合
     */
    List<XmProduct> selectXmProductList(XmProduct xmProduct);

    /**
     * 新增商品
     * 
     * @param xmProduct 商品
     * @return 结果
     */
    int insertXmProduct(XmProduct xmProduct);

    /**
     * 修改商品
     * 
     * @param xmProduct 商品
     * @return 结果
     */
    int updateXmProduct(XmProduct xmProduct);

    /**
     * 批量删除商品
     * 
     * @param ids 需要删除的商品主键集合
     * @return 结果
     */
    int deleteXmProductByIds(Long[] ids);

    /**
     * 删除商品信息
     * 
     * @param id 商品主键
     * @return 结果
     */
    int deleteXmProductById(Long id);

    /**
     * 批量上架商品
     * 
     * @param ids 商品ID列表
     * @return 结果
     */
    int batchOnShelf(Long[] ids);

    /**
     * 批量下架商品
     * 
     * @param ids 商品ID列表
     * @return 结果
     */
    int batchOffShelf(Long[] ids);

    /**
     * 批量调整价格
     * 
     * @param ids 商品ID列表
     * @param priceAdjustRate 价格调整比例（如1.1表示上涨10%）
     * @return 结果
     */
    int batchAdjustPrice(Long[] ids, BigDecimal priceAdjustRate);

    /**
     * 更新商品销售数量
     * 
     * @param id 商品ID
     * @param quantity 增加的数量
     * @return 结果
     */
    int updateSalesCount(Long id, Integer quantity);

    /**
     * 检查商品编码是否唯一
     * 
     * @param productCode 商品编码
     * @param id 商品ID（编辑时排除自身）
     * @return true-唯一，false-不唯一
     */
    boolean checkProductCodeUnique(String productCode, Long id);

    /**
     * 生成商品编码
     * 
     * @return 商品编码
     */
    String generateProductCode();

    /**
     * 查询商品可用库存（根据等级从成品库存中查询）
     * 
     * @param grade 等级
     * @return 可用库存（kg）
     */
    BigDecimal getAvailableStockByGrade(String grade);
}
