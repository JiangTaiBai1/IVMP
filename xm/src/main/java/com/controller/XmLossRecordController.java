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
 * 损耗记录Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/loss_record")
public class XmLossRecordController extends BaseController
{
    @Autowired
    private IXmLossRecordService xmLossRecordService;

    /**
     * 查询损耗记录列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('lossrecord:list')")
    @XmLog(moduleName = "损耗记录", businessType = BusinessType.OTHER, content = "查询损耗记录列表")
    @GetMapping("/list")
    public TableDataInfo list(XmLossRecord xmLossRecord)
    {
        startPage();
        List<XmLossRecord> list = xmLossRecordService.selectXmLossRecordList(xmLossRecord);
        return getDataTable(list);
    }

    /**
     * 导出损耗记录列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('lossrecord:export')")
    @XmLog(moduleName = "损耗记录", businessType = BusinessType.EXPORT, content = "导出损耗记录数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmLossRecord xmLossRecord)
    {
        List<XmLossRecord> list = xmLossRecordService.selectXmLossRecordList(xmLossRecord);
        ExcelUtil<XmLossRecord> util = new ExcelUtil<XmLossRecord>(XmLossRecord.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "损耗记录数据");
    }

    /**
     * 获取损耗记录详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('lossrecord:query')")
    @XmLog(moduleName = "损耗记录", businessType = BusinessType.OTHER, content = "查看损耗记录详情")
    @GetMapping(value = "/{lossId}")
    public AjaxResult getInfo(@PathVariable("lossId") String lossId)
    {
        return success(xmLossRecordService.selectXmLossRecordByLossId(lossId));
    }

    /**
     * 新增损耗记录（管理端/员工录入）
     */
    @PreAuthorize("@ss.hasPermi('lossrecord:add')")
    @XmLog(moduleName = "损耗记录", businessType = BusinessType.INSERT, content = "新增损耗记录")
    @PostMapping
    public AjaxResult add(@RequestBody XmLossRecord xmLossRecord)
    {
        return toAjax(xmLossRecordService.insertXmLossRecord(xmLossRecord));
    }

    /**
     * 修改损耗记录（管理端）
     */
    @PreAuthorize("@ss.hasPermi('lossrecord:edit')")
    @XmLog(moduleName = "损耗记录", businessType = BusinessType.UPDATE, content = "修改损耗记录")
    @PutMapping
    public AjaxResult edit(@RequestBody XmLossRecord xmLossRecord)
    {
        return toAjax(xmLossRecordService.updateXmLossRecord(xmLossRecord));
    }

    /**
     * 删除损耗记录（管理端）
     */
    @PreAuthorize("@ss.hasPermi('lossrecord:delete')")
    @XmLog(moduleName = "损耗记录", businessType = BusinessType.DELETE, content = "删除损耗记录")
    @DeleteMapping("/{lossIds}")
    public AjaxResult remove(@PathVariable String[] lossIds)
    {
        return toAjax(xmLossRecordService.deleteXmLossRecordByLossIds(lossIds));
    }
}