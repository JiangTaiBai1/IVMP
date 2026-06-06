package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.service.*;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.domain.vo.XmFinanceProfitLossVo;
/**
 * 箱单（箱码清单）Controller
 */
@RestController
@RequestMapping("/xm/packing/box")
public class XmPackingBoxController extends BaseController
{
    @Autowired
    private IXmPackingBoxService xmPackingBoxService;

    /**
     * 查询箱单列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('packingbox:list')")
    @XmLog(moduleName = "箱单", businessType = BusinessType.OTHER, content = "查询箱单列表")
    @GetMapping("/list")
    public TableDataInfo list(XmPackingBox xmPackingBox)
    {
        startPage();
        List<XmPackingBox> list = xmPackingBoxService.selectXmPackingBoxList(xmPackingBox);
        return getDataTable(list);
    }

    /**
     * 箱单（按任务ID获取，不分页）（管理端）
     */
    @PreAuthorize("@ss.hasPermi('packingbox:query')")
    @XmLog(moduleName = "箱单", businessType = BusinessType.OTHER, content = "按任务ID查询箱单")
    @GetMapping("/manifest/{taskId}")
    public AjaxResult manifest(@PathVariable("taskId") String taskId)
    {
        XmPackingBox query = new XmPackingBox();
        query.setTaskId(taskId);
        return success(xmPackingBoxService.selectXmPackingBoxList(query));
    }

    /**
     * 导出箱单列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('packingbox:export')")
    @XmLog(moduleName = "箱单", businessType = BusinessType.EXPORT, content = "导出台账数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmPackingBox xmPackingBox)
    {
        List<XmPackingBox> list = xmPackingBoxService.selectXmPackingBoxList(xmPackingBox);
        ExcelUtil<XmPackingBox> util = new ExcelUtil<XmPackingBox>(XmPackingBox.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "箱单数据");
    }

    /**
     * 获取箱单详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('packingbox:query')")
    @XmLog(moduleName = "箱单", businessType = BusinessType.OTHER, content = "查看箱单详情")
    @GetMapping(value = "/{boxId}")
    public AjaxResult getInfo(@PathVariable("boxId") String boxId)
    {
        return success(xmPackingBoxService.selectXmPackingBoxByBoxId(boxId));
    }

    /**
     * 新增箱单（管理端）
     */
    @PreAuthorize("@ss.hasPermi('packingbox:add')")
    @XmLog(moduleName = "箱单", businessType = BusinessType.INSERT, content = "新增箱单")
    @PostMapping
    public AjaxResult add(@RequestBody XmPackingBox xmPackingBox)
    {
        return toAjax(xmPackingBoxService.insertXmPackingBox(xmPackingBox));
    }

    /**
     * 修改箱单（管理端）
     */
    @PreAuthorize("@ss.hasPermi('packingbox:edit')")
    @XmLog(moduleName = "箱单", businessType = BusinessType.UPDATE, content = "修改箱单")
    @PutMapping
    public AjaxResult edit(@RequestBody XmPackingBox xmPackingBox)
    {
        return toAjax(xmPackingBoxService.updateXmPackingBox(xmPackingBox));
    }

    /**
     * 删除箱单（管理端）
     */
    @PreAuthorize("@ss.hasPermi('packingbox:delete')")
    @XmLog(moduleName = "箱单", businessType = BusinessType.DELETE, content = "删除箱单")
    @DeleteMapping("/{boxIds}")
    public AjaxResult remove(@PathVariable String[] boxIds)
    {
        return toAjax(xmPackingBoxService.deleteXmPackingBoxByBoxIds(boxIds));
    }
}