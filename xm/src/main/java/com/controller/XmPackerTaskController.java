package com.controller;

import com.common.BaseController;
import com.common.AjaxResult;
import com.common.XmLog;
import com.common.BusinessType;
import com.utils.SecurityUtils;
import com.domain.XmTaskPacking;
import com.domain.XmConsumableInventory;
import com.service.IXmTaskPackingService;
import com.service.IXmConsumableInventoryService;
import com.service.IXmConsumableReplenishService;
import com.utils.StringUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/packer/task")
@Tag(name = "打包工任务管理")
public class XmPackerTaskController extends BaseController {

    @Autowired
    private IXmTaskPackingService xmTaskPackingService;

    @Autowired
    private IXmConsumableInventoryService xmConsumableInventoryService;

    @Autowired
    private IXmConsumableReplenishService xmConsumableReplenishService;

    @GetMapping("/pending-tasks")
    @Operation(summary = "获取待打包任务")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getPendingTasks() {
        XmTaskPacking query = new XmTaskPacking();
        query.setPackingStatus("0");
        List<XmTaskPacking> tasks = xmTaskPackingService.selectXmTaskPackingList(query);
        return success(tasks);
    }

    @GetMapping("/my-tasks")
    @Operation(summary = "获取我的打包任务")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getMyTasks() {
        String account = SecurityUtils.getUsername();
        XmTaskPacking query = new XmTaskPacking();
        query.setRecordUserId(account);
        List<XmTaskPacking> tasks = xmTaskPackingService.selectXmTaskPackingList(query);
        return success(tasks);
    }

    @GetMapping("/today-tasks")
    @Operation(summary = "获取今日打包任务")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getTodayTasks() {
        String account = SecurityUtils.getUsername();
        XmTaskPacking query = new XmTaskPacking();
        query.setRecordUserId(account);
        List<XmTaskPacking> allTasks = xmTaskPackingService.selectXmTaskPackingList(query);
        // 过滤今日任务
        java.text.SimpleDateFormat sdf = new java.text.SimpleDateFormat("yyyy-MM-dd");
        String today = sdf.format(new Date());
        allTasks.removeIf(t -> t.getCreateTime() == null || !today.equals(sdf.format(t.getCreateTime())));
        return success(allTasks);
    }

    @GetMapping("/{detailId}")
    @Operation(summary = "获取任务详情")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getTaskDetail(@PathVariable String detailId) {
        XmTaskPacking task = xmTaskPackingService.selectXmTaskPackingByDetailId(detailId);
        return success(task);
    }

    @PostMapping("/accept")
    @Operation(summary = "接单")
    @XmLog(moduleName = "打包任务", businessType = BusinessType.INSERT, content = "打包工接单")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult acceptTask(@RequestBody Map<String, String> params) {
        String detailId = params.get("detailId");
        if (StringUtils.isBlank(detailId)) {
            return error("任务ID不能为空");
        }

        XmTaskPacking task = new XmTaskPacking();
        task.setDetailId(detailId);
        task.setPackingStatus("1");
        task.setAcceptTime(new Date());
        task.setRecordUserId(SecurityUtils.getUsername());

        int rows = xmTaskPackingService.updateXmTaskPacking(task);
        return toAjax(rows);
    }

    @PostMapping("/start")
    @Operation(summary = "开始打包")
    @XmLog(moduleName = "打包任务", businessType = BusinessType.INSERT, content = "开始打包")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult startPacking(@RequestBody Map<String, String> params) {
        String detailId = params.get("detailId");
        if (StringUtils.isBlank(detailId)) {
            return error("任务ID不能为空");
        }

        XmTaskPacking task = new XmTaskPacking();
        task.setDetailId(detailId);
        task.setPackingStatus("2");
        task.setStartPackingTime(new Date());

        int rows = xmTaskPackingService.updateXmTaskPacking(task);
        return toAjax(rows);
    }

    @PostMapping("/complete")
    @Operation(summary = "打包完成")
    @XmLog(moduleName = "打包任务", businessType = BusinessType.INSERT, content = "打包完成")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult completePacking(@RequestBody Map<String, Object> params) {
        String detailId = (String) params.get("detailId");
        Long boxCount = params.get("boxCount") != null ? Long.valueOf(params.get("boxCount").toString()) : 0L;
        BigDecimal tapeCount = params.get("tapeCount") != null ? new BigDecimal(params.get("tapeCount").toString())
                : BigDecimal.ZERO;
        Long foamNetCount = params.get("foamNetCount") != null ? Long.valueOf(params.get("foamNetCount").toString())
                : 0L;
        Long labelCount = params.get("labelCount") != null ? Long.valueOf(params.get("labelCount").toString()) : 0L;
        BigDecimal actualWeight = params.get("actualWeight") != null
                ? new BigDecimal(params.get("actualWeight").toString())
                : BigDecimal.ZERO;

        if (StringUtils.isBlank(detailId)) {
            return error("任务ID不能为空");
        }

        XmTaskPacking task = new XmTaskPacking();
        task.setDetailId(detailId);
        task.setPackingStatus("3");
        task.setCompleteTime(new Date());
        task.setBoxCount(boxCount);
        task.setTapeCount(tapeCount);
        task.setFoamNetCount(foamNetCount);
        task.setLabelCount(labelCount);
        task.setActualWeight(actualWeight);
        task.setBoxNo("BOX-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        task.setPackageNo("PKG-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        int rows = xmTaskPackingService.updateXmTaskPacking(task);

        if (rows > 0) {
            consumeMaterials(boxCount, tapeCount, foamNetCount, labelCount);
        }

        return toAjax(rows);
    }

    @PostMapping("/handover")
    @Operation(summary = "交接给快递")
    @XmLog(moduleName = "打包任务", businessType = BusinessType.INSERT, content = "交接给快递")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult handoverToCourier(@RequestBody Map<String, String> params) {
        String detailId = params.get("detailId");
        String logisticsNo = params.get("logisticsNo");

        if (StringUtils.isBlank(detailId)) {
            return error("任务ID不能为空");
        }

        XmTaskPacking task = new XmTaskPacking();
        task.setDetailId(detailId);
        task.setPackingStatus("4");
        task.setHandoverTime(new Date());
        task.setLogisticsNo(logisticsNo);

        int rows = xmTaskPackingService.updateXmTaskPacking(task);
        return toAjax(rows);
    }

    @PostMapping("/report-exception")
    @Operation(summary = "异常上报")
    @XmLog(moduleName = "打包任务", businessType = BusinessType.INSERT, content = "打包工异常上报")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult reportException(@RequestBody Map<String, String> params) {
        String detailId = params.get("detailId");
        String exceptionType = params.get("exceptionType");
        String exceptionDesc = params.get("exceptionDesc");

        if (StringUtils.isBlank(detailId)) {
            return error("任务ID不能为空");
        }

        XmTaskPacking task = new XmTaskPacking();
        task.setDetailId(detailId);
        task.setPackingStatus("5");
        task.setRemark("异常类型: " + exceptionType + ", 描述: " + exceptionDesc);

        int rows = xmTaskPackingService.updateXmTaskPacking(task);
        return toAjax(rows);
    }

    @GetMapping("/consumable-stock")
    @Operation(summary = "查看耗材库存")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getConsumableStock() {
        XmConsumableInventory query = new XmConsumableInventory();
        List<XmConsumableInventory> list = xmConsumableInventoryService.selectXmConsumableInventoryList(query);
        return success(list);
    }

    @PostMapping("/replenish-request")
    @Operation(summary = "补货申请")
    @XmLog(moduleName = "打包任务", businessType = BusinessType.INSERT, content = "发起补货申请")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult requestReplenish(@RequestBody Map<String, Object> params) {
        String consumableType = (String) params.get("consumableType");
        java.math.BigDecimal requestQuantity = new java.math.BigDecimal(params.get("requestQuantity").toString());
        String reason = (String) params.get("reason");

        // 写入耗材补货申请表
        com.domain.XmConsumableReplenish replenish = new com.domain.XmConsumableReplenish();
        replenish.setApplyId(com.utils.IdUtils.fastUUID());
        replenish.setApplicantId(SecurityUtils.getUsername());
        replenish.setConsumableType(consumableType);
        replenish.setApplyQuantity(requestQuantity);
        replenish.setApplyReason(reason);
        replenish.setApplyTime(new Date());
        replenish.setStatus("待处理");
        replenish.setCreateTime(new Date());

        int rows = xmConsumableReplenishService.insertXmConsumableReplenish(replenish);
        if (rows > 0) {
            return success(replenish);
        }
        return error("补货申请失败");
    }

    @GetMapping("/workload")
    @Operation(summary = "获取今日工作量统计")
    @PreAuthorize("isAuthenticated()")
    public AjaxResult getWorkload() {
        String account = SecurityUtils.getUsername();
        XmTaskPacking query = new XmTaskPacking();
        query.setRecordUserId(account);
        List<XmTaskPacking> allTasks = xmTaskPackingService.selectXmTaskPackingList(query);
        java.text.SimpleDateFormat sdf = new java.text.SimpleDateFormat("yyyy-MM-dd");
        String today = sdf.format(new Date());
        long todayCount = allTasks.stream()
                .filter(t -> t.getCreateTime() != null && today.equals(sdf.format(t.getCreateTime()))).count();
        long completedCount = allTasks.stream()
                .filter(t -> "3".equals(t.getPackingStatus()) || "4".equals(t.getPackingStatus())).count();
        long totalBoxes = allTasks.stream().mapToLong(t -> t.getBoxCount() != null ? t.getBoxCount() : 0).sum();
        Map<String, Object> result = new HashMap<>();
        result.put("todayTasks", todayCount);
        result.put("completedTasks", completedCount);
        result.put("totalBoxes", totalBoxes);
        return success(result);
    }

    private void consumeMaterials(Long boxCount, BigDecimal tapeCount, Long foamNetCount, Long labelCount) {
        // 扣减耗材库存
        try {
            XmConsumableInventory query = new XmConsumableInventory();
            List<XmConsumableInventory> list = xmConsumableInventoryService.selectXmConsumableInventoryList(query);
            for (XmConsumableInventory inventory : list) {
                String type = inventory.getConsumableType();
                Long consumeQty = 0L;
                if ("纸箱".equals(type) || "包装盒".equals(type)) {
                    consumeQty = boxCount != null ? boxCount : 0L;
                } else if ("胶带".equals(type)) {
                    consumeQty = tapeCount != null ? tapeCount.longValue() : 0L;
                } else if ("泡沫网".equals(type)) {
                    consumeQty = foamNetCount != null ? foamNetCount : 0L;
                } else if ("标签纸".equals(type)) {
                    consumeQty = labelCount != null ? labelCount : 0L;
                }
                if (consumeQty > 0 && inventory.getConsumableQuantity() != null) {
                    long newQty = Math.max(0L, inventory.getConsumableQuantity() - consumeQty);
                    inventory.setConsumableQuantity(newQty);
                    inventory.setUpdateTime(new Date());
                    xmConsumableInventoryService.updateXmConsumableInventory(inventory);
                }
            }
        } catch (Exception e) {
            // 耗材扣减失败不应阻断打包完成流程
            System.err.println("耗材扣减失败: " + e.getMessage());
        }
    }
}