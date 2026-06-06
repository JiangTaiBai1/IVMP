package com.controller;

import java.math.BigDecimal;
import java.util.List;
import javax.servlet.http.HttpServletResponse;

import com.common.AjaxResult;
import com.common.BaseController;
import com.common.BusinessType;
import com.common.TableDataInfo;
import com.common.XmLog;
import com.utils.ExcelUtil;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.service.IXmProductService;
import com.domain.XmProduct;

/**
 * 商品管理Controller
 * 
 * @author xm
 * @date 2026-04-30
 */
@RestController
@RequestMapping("/xm/product")
public class XmProductController extends BaseController
{
    @Autowired
    private IXmProductService xmProductService;

    /**
     * 查询商品列表
     */
    @PreAuthorize("@ss.hasPermi('product:list')")
    @GetMapping("/list")
    @XmLog(moduleName = "商品管理", businessType = BusinessType.OTHER, content = "查询商品列表")
    public TableDataInfo list(XmProduct xmProduct)
    {
        startPage();
        List<XmProduct> list = xmProductService.selectXmProductList(xmProduct);
        return getDataTable(list);
    }

    /**
     * 导出商品列表
     */
    @PreAuthorize("@ss.hasPermi('product:export')")
    @XmLog(moduleName = "商品管理", businessType = BusinessType.EXPORT, content = "导出商品数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmProduct xmProduct)
    {
        List<XmProduct> list = xmProductService.selectXmProductList(xmProduct);
        ExcelUtil<XmProduct> util = new ExcelUtil<XmProduct>(XmProduct.class);
        util.exportExcel(response, list, "商品数据");
    }

    /**
     * 获取商品详细信息
     */
    @PreAuthorize("@ss.hasPermi('product:query')")
    @GetMapping(value = "/{id}")
    @XmLog(moduleName = "商品管理", businessType = BusinessType.OTHER, content = "查询商品详情")
    public AjaxResult getInfo(@PathVariable("id") Long id)
    {
        return success(xmProductService.selectXmProductById(id));
    }

    /**
     * 根据商品编码获取商品信息
     */
    @PreAuthorize("@ss.hasPermi('product:query')")
    @GetMapping(value = "/code/{productCode}")
    @XmLog(moduleName = "商品管理", businessType = BusinessType.OTHER, content = "根据编码查询商品")
    public AjaxResult getInfoByCode(@PathVariable("productCode") String productCode)
    {
        return success(xmProductService.selectXmProductByCode(productCode));
    }

    /**
     * 生成商品编码
     */
    @GetMapping("/generateCode")
    public AjaxResult generateCode()
    {
        return success(xmProductService.generateProductCode());
    }

    /**
     * 新增商品
     */
    @PreAuthorize("@ss.hasPermi('product:add')")
    @XmLog(moduleName = "商品管理", businessType = BusinessType.INSERT, content = "新增商品")
    @PostMapping
    public AjaxResult add(@RequestBody XmProduct xmProduct)
    {
        return toAjax(xmProductService.insertXmProduct(xmProduct));
    }

    /**
     * 修改商品
     */
    @PreAuthorize("@ss.hasPermi('product:edit')")
    @XmLog(moduleName = "商品管理", businessType = BusinessType.UPDATE, content = "修改商品")
    @PutMapping
    public AjaxResult edit(@RequestBody XmProduct xmProduct)
    {
        return toAjax(xmProductService.updateXmProduct(xmProduct));
    }

    /**
     * 删除商品
     */
    @PreAuthorize("@ss.hasPermi('product:remove')")
    @XmLog(moduleName = "商品管理", businessType = BusinessType.DELETE, content = "删除商品")
    @DeleteMapping("/{ids}")
    public AjaxResult remove(@PathVariable Long[] ids)
    {
        return toAjax(xmProductService.deleteXmProductByIds(ids));
    }

    /**
     * 批量上架
     */
    @PreAuthorize("@ss.hasPermi('product:edit')")
    @XmLog(moduleName = "商品管理", businessType = BusinessType.UPDATE, content = "批量上架商品")
    @PutMapping("/batchOnShelf")
    public AjaxResult batchOnShelf(@RequestBody Long[] ids)
    {
        return toAjax(xmProductService.batchOnShelf(ids));
    }

    /**
     * 批量下架
     */
    @PreAuthorize("@ss.hasPermi('product:edit')")
    @XmLog(moduleName = "商品管理", businessType = BusinessType.UPDATE, content = "批量下架商品")
    @PutMapping("/batchOffShelf")
    public AjaxResult batchOffShelf(@RequestBody Long[] ids)
    {
        return toAjax(xmProductService.batchOffShelf(ids));
    }

    /**
     * 批量调整价格
     */
    @PreAuthorize("@ss.hasPermi('product:edit')")
    @XmLog(moduleName = "商品管理", businessType = BusinessType.UPDATE, content = "批量调整商品价格")
    @PutMapping("/batchAdjustPrice")
    public AjaxResult batchAdjustPrice(@RequestBody AdjustPriceRequest request)
    {
        if (request.getIds() == null || request.getIds().length == 0) {
            return error("请选择要调整价格的商品");
        }
        if (request.getPriceAdjustRate() == null || request.getPriceAdjustRate().compareTo(BigDecimal.ZERO) <= 0) {
            return error("价格调整比例必须大于0");
        }
        return toAjax(xmProductService.batchAdjustPrice(request.getIds(), request.getPriceAdjustRate()));
    }

    /**
     * 查询等级可用库存
     */
    @GetMapping("/availableStock/{grade}")
    public AjaxResult getAvailableStock(@PathVariable("grade") String grade)
    {
        BigDecimal stock = xmProductService.getAvailableStockByGrade(grade);
        return success(stock);
    }

    /**
     * 价格调整请求对象
     */
    public static class AdjustPriceRequest {
        private Long[] ids;
        private BigDecimal priceAdjustRate;

        public Long[] getIds() {
            return ids;
        }

        public void setIds(Long[] ids) {
            this.ids = ids;
        }

        public BigDecimal getPriceAdjustRate() {
            return priceAdjustRate;
        }

        public void setPriceAdjustRate(BigDecimal priceAdjustRate) {
            this.priceAdjustRate = priceAdjustRate;
        }
    }
}
