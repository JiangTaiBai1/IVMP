package com.domain;

import java.math.BigDecimal;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 商品管理对象 xm_product
 * 
 * @author xm
 * @date 2026-04-30
 */
@Data
@EqualsAndHashCode(callSuper = true)
public class XmProduct extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 主键ID */
    private Long id;

    /** 商品编码 */
    @Excel(name = "商品编码")
    private String productCode;

    /** 商品名称 */
    @Excel(name = "商品名称")
    private String name;

    /** 成品等级（特级/一级/二级） */
    @Excel(name = "成品等级")
    private String grade;

    /** 水果类型 */
    @Excel(name = "水果类型")
    private String fruitType;

    /** 单份净重（kg） */
    @Excel(name = "单份净重(kg)")
    private BigDecimal packWeight;

    /** 包装类型（纸箱/袋/盒） */
    @Excel(name = "包装类型")
    private String packType;

    /** 包装材料（如泡沫网等） */
    @Excel(name = "包装材料")
    private String packMaterial;

    /** 销售单位（箱/袋/盒） */
    @Excel(name = "销售单位")
    private String unit;

    /** 建议零售价 */
    @Excel(name = "建议零售价")
    private BigDecimal retailPrice;

    /** 批发价 */
    @Excel(name = "批发价")
    private BigDecimal wholesalePrice;

    /** 0-草稿，1-上架，2-下架 */
    @Excel(name = "状态", readConverterExp = "0=草稿,1=上架,2=下架")
    private Integer status;

    /** 销售渠道（逗号分隔：小程序,拼多多,抖音,线下） */
    @Excel(name = "销售渠道")
    private String channels;

    /** 主图URL */
    private String mainImage;

    /** 详情图URL列表（JSON格式） */
    private String detailImages;

    /** 商品描述（富文本） */
    private String description;

    /** 排序顺序 */
    @Excel(name = "排序")
    private Integer sortOrder;

    /** 销售数量统计 */
    @Excel(name = "销售数量")
    private Integer salesCount;

    // 非数据库字段：用于前端展示
    /** 可用库存（实时计算） */
    private BigDecimal availableStock;

    /** 状态名称 */
    private String statusName;

    /**
     * 获取状态名称
     */
    public String getStatusName() {
        if (status == null) {
            return "";
        }
        switch (status) {
            case 0:
                return "草稿";
            case 1:
                return "上架";
            case 2:
                return "下架";
            default:
                return "";
        }
    }
}
