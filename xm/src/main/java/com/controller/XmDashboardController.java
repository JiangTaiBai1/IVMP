package com.controller;

import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.XmAttendanceRecord;
import com.domain.XmBoxHandoverScan;
import com.domain.XmSysUser;
import com.domain.vo.XmDashboardKpiVo;
import com.domain.vo.XmOrderTrendEchartsVo;
import com.service.IXmAttendanceRecordService;
import com.service.IXmBoxHandoverScanService;
import com.service.IXmDashboardService;
import com.service.IXmSysUserService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * XM 数据看板 Controller（KPI 聚合） 产销趋势。
 */
@RestController
@RequestMapping("/xm/dashboard")
public class XmDashboardController extends BaseController
{
    @Autowired
    private IXmDashboardService xmDashboardService;

    /**
     * KPI 聚合：订单/任务/库存/损耗/打卡/售后。
     */
    @PreAuthorize("@ss.hasPermi('dashboard:view')")
    @XmLog(moduleName = "数据看板", businessType = BusinessType.OTHER, content = "查看KPI聚合数据")
    @GetMapping("/kpi")
    public AjaxResult kpi() {
        try {
            XmDashboardKpiVo vo = xmDashboardService.getKpi();
            return success(vo);
        } catch (Exception e) {
            return error("获取看板数据失败：" + e.getMessage());
        }
    }

    /**
     * 获取近30天产销趋势（ECharts格式）
     */
    @PreAuthorize("@ss.hasPermi('dashboard:view')")
    @XmLog(moduleName = "数据看板", businessType = BusinessType.OTHER, content = "查看近30天产销趋势")
    @GetMapping("/trend/echarts/day")
    public AjaxResult getTrendEchartsByDay() {
        try {
            XmOrderTrendEchartsVo echartsVo = xmDashboardService.getOrderTrendEchartsByDay();
            return success(echartsVo);
        } catch (Exception e) {
            return error("获取日产销趋势ECharts数据失败: " + e.getMessage());
        }
    }

    /**
     * 获取近12个月产销趋势（ECharts格式）
     */
    @PreAuthorize("@ss.hasPermi('dashboard:view')")
    @XmLog(moduleName = "数据看板", businessType = BusinessType.OTHER, content = "查看近12个月产销趋势")
    @GetMapping("/trend/echarts/month")
    public AjaxResult getTrendEchartsByMonth() {
        try {
            XmOrderTrendEchartsVo echartsVo = xmDashboardService.getOrderTrendEchartsByMonth();
            return success(echartsVo);
        } catch (Exception e) {
            return error("获取月产销趋势ECharts数据失败: " + e.getMessage());
        }
    }
}