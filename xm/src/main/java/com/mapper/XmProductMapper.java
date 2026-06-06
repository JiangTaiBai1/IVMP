package com.mapper;

import com.domain.XmProduct;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.util.List;

/**
 * 商品管理Mapper接口
 * 
 * @author xm
 * @date 2026-04-30
 */
@Mapper
public interface XmProductMapper 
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
    XmProduct selectXmProductByCode(@Param("productCode") String productCode);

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
     * 删除商品
     * 
     * @param id 商品主键
     * @return 结果
     */
    int deleteXmProductById(Long id);

    /**
     * 批量删除商品
     * 
     * @param ids 需要删除的数据主键集合
     * @return 结果
     */
    int deleteXmProductByIds(Long[] ids);

    /**
     * 批量更新商品状态
     * 
     * @param ids 商品ID列表
     * @param status 状态
     * @return 结果
     */
    int batchUpdateStatus(@Param("ids") Long[] ids, @Param("status") Integer status);

    /**
     * 批量更新商品价格
     * 
     * @param ids 商品ID列表
     * @param priceAdjustRate 价格调整比例（如1.1表示上涨10%）
     * @return 结果
     */
    int batchUpdatePrice(@Param("ids") Long[] ids, @Param("priceAdjustRate") BigDecimal priceAdjustRate);

    /**
     * 更新商品销售数量
     * 
     * @param id 商品ID
     * @param quantity 增加的数量
     * @return 结果
     */
    int updateSalesCount(@Param("id") Long id, @Param("quantity") Integer quantity);

    /**
     * 检查商品编码是否唯一
     * 
     * @param productCode 商品编码
     * @param id 商品ID（编辑时排除自身）
     * @return 结果
     */
    int checkProductCodeUnique(@Param("productCode") String productCode, @Param("id") Long id);
}
