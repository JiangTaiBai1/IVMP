package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.math.BigDecimal;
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
 * 合作方-任务分配与跟踪Controller
 */
@RestController
@RequestMapping("/xm/partner/task")
public class XmPartnerTaskRelationController extends BaseController
{
    @Autowired
    private IXmPartnerTaskRelationService xmPartnerTaskRelationService;

    @Autowired
    private IXmSysUserService xmSysUserService;

    private XmSysUser getCurrentXmUserOrThrow()
    {
        String account = SecurityUtils.getUsername();
        XmSysUser xmUser = xmSysUserService.selectXmSysUserByAccount(account);
        if (xmUser == null || StringUtils.isBlank(xmUser.getUserId()))
        {
            throw new IllegalStateException("当前登录账号未在 XM 员工表中登记：account=" + account);
        }
        return xmUser;
    }

    /**
     * 查询分配列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:task:list')")
    @XmLog(moduleName = "合作方任务分配", businessType = BusinessType.OTHER, content = "查询任务分配列表")
    @GetMapping("/list")
    public TableDataInfo list(XmPartnerTaskRelation xmPartnerTaskRelation)
    {
        startPage();
        List<XmPartnerTaskRelation> list = xmPartnerTaskRelationService.selectXmPartnerTaskRelationList(xmPartnerTaskRelation);
        return getDataTable(list);
    }

    /**
     * 获取分配详情（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:task:query')")
    @XmLog(moduleName = "合作方任务分配", businessType = BusinessType.OTHER, content = "查看任务分配详情")
    @GetMapping(value = "/{id}")
    public AjaxResult getInfo(@PathVariable("id") Long id)
    {
        return success(xmPartnerTaskRelationService.selectXmPartnerTaskRelationById(id));
    }

    /**
     * 分配任务给合作方（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:task:assign')")
    @XmLog(moduleName = "合作方任务分配", businessType = BusinessType.INSERT, content = "分配任务给合作方")
    @PostMapping("/assign")
    public AjaxResult assign(@RequestBody XmPartnerTaskRelation xmPartnerTaskRelation)
    {
        XmSysUser operator = getCurrentXmUserOrThrow();
        if (xmPartnerTaskRelation != null)
        {
            if (StringUtils.isBlank(xmPartnerTaskRelation.getAssignUserId()))
            {
                xmPartnerTaskRelation.setAssignUserId(operator.getUserId());
            }
            if (xmPartnerTaskRelation.getAssignTime() == null)
            {
                xmPartnerTaskRelation.setAssignTime(new Date());
            }
        }
        return toAjax(xmPartnerTaskRelationService.insertXmPartnerTaskRelation(xmPartnerTaskRelation));
    }

    /**
     * 修改分配信息（金额/备注）（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:task:edit')")
    @XmLog(moduleName = "合作方任务分配", businessType = BusinessType.UPDATE, content = "修改任务分配信息")
    @PutMapping
    public AjaxResult edit(@RequestBody XmPartnerTaskRelation xmPartnerTaskRelation)
    {
        return toAjax(xmPartnerTaskRelationService.updateXmPartnerTaskRelation(xmPartnerTaskRelation));
    }

    /**
     * 取消分配（管理端）
     */
    @PreAuthorize("@ss.hasPermi('partner:task:delete')")
    @XmLog(moduleName = "合作方任务分配", businessType = BusinessType.DELETE, content = "取消任务分配")
    @DeleteMapping("/{ids}")
    public AjaxResult remove(@PathVariable Long[] ids)
    {
        return toAjax(xmPartnerTaskRelationService.deleteXmPartnerTaskRelationByIds(ids));
    }
    
    @GetMapping("/my-tasks")
    @XmLog(moduleName = "合作方任务", businessType = BusinessType.OTHER, content = "查询我的任务")
    public AjaxResult myTasks()
    {
        String partnerId = SecurityUtils.getUsername();
        List<XmPartnerTaskRelation> list = xmPartnerTaskRelationService.selectByPartnerId(partnerId);
        return success(list);
    }
    
    @PostMapping("/receive")
    @XmLog(moduleName = "合作方任务", businessType = BusinessType.UPDATE, content = "接收任务")
    public AjaxResult receiveTask(@RequestBody Map<String, Object> params)
    {
        Long id = Long.valueOf(params.get("id").toString());
        return toAjax(xmPartnerTaskRelationService.receiveTask(id));
    }
    
    @PostMapping("/report-capacity")
    @XmLog(moduleName = "合作方任务", businessType = BusinessType.UPDATE, content = "产能上报")
    public AjaxResult reportCapacity(@RequestBody Map<String, Object> params)
    {
        Long id = Long.valueOf(params.get("id").toString());
        BigDecimal largeWeight = new BigDecimal(params.get("largeWeight").toString());
        BigDecimal mediumWeight = new BigDecimal(params.get("mediumWeight").toString());
        BigDecimal smallWeight = new BigDecimal(params.get("smallWeight").toString());
        return toAjax(xmPartnerTaskRelationService.reportCapacity(id, largeWeight, mediumWeight, smallWeight));
    }
    
    @PostMapping("/complete")
    @XmLog(moduleName = "合作方任务", businessType = BusinessType.UPDATE, content = "完成任务")
    public AjaxResult completeTask(@RequestBody Map<String, Object> params)
    {
        Long id = Long.valueOf(params.get("id").toString());
        return toAjax(xmPartnerTaskRelationService.completeTask(id));
    }
    
    @PostMapping("/confirm-reconciliation")
    @XmLog(moduleName = "合作方任务", businessType = BusinessType.UPDATE, content = "确认对账")
    public AjaxResult confirmReconciliation(@RequestBody Map<String, Object> params)
    {
        Long id = Long.valueOf(params.get("id").toString());
        return toAjax(xmPartnerTaskRelationService.confirmReconciliation(id));
    }
    
    @PostMapping("/dispute")
    @XmLog(moduleName = "合作方任务", businessType = BusinessType.UPDATE, content = "发起异议")
    public AjaxResult reportDispute(@RequestBody Map<String, Object> params)
    {
        Long id = Long.valueOf(params.get("id").toString());
        String disputeDescription = (String) params.get("disputeDescription");
        return toAjax(xmPartnerTaskRelationService.reportDispute(id, disputeDescription));
    }
    
    @PostMapping("/handover")
    @XmLog(moduleName = "合作方任务", businessType = BusinessType.UPDATE, content = "质检交接")
    public AjaxResult handover(@RequestBody Map<String, Object> params)
    {
        Long id = Long.valueOf(params.get("id").toString());
        return toAjax(xmPartnerTaskRelationService.handover(id));
    }
}