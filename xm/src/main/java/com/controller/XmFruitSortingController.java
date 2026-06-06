package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.XmAttendanceRecord;
import com.domain.XmBoxHandoverScan;
import com.domain.XmFinanceLedgerEntry;
import com.domain.XmSysUser;
import com.domain.vo.XmFruitSortingFullVo;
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
 * 水果分拣（分果）聚合接口 Controller
 */
@RestController
@RequestMapping("/xm/sorting")
public class XmFruitSortingController extends BaseController
{
    @Autowired
    private IXmFruitSortingAggregationService xmFruitSortingAggregationService;

    /**
     * 分果 Full 聚合：任务详情 + 等级配置 + 结果明细/汇总 + 质检复核 + 损耗率。
     */
    @PreAuthorize("@ss.hasPermi('sorting:full')")
    @XmLog(moduleName = "水果分拣", businessType = BusinessType.OTHER, content = "查看分果聚合详情")
    @GetMapping("/full/{taskId}")
    public AjaxResult full(@PathVariable("taskId") String taskId)
    {
        XmFruitSortingFullVo vo = xmFruitSortingAggregationService.selectFruitSortingFullByTaskId(taskId);
        return success(vo);
    }
}