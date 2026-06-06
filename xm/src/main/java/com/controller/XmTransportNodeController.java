package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.domain.vo.XmSysUserVo;
import com.service.IXmTransportNodeService;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import com.service.IXmSysUserService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.domain.vo.XmFinanceProfitLossVo;

import javax.validation.Valid;

/**
 * 运输节点（时间轴）Controller
 */
@RestController
@RequestMapping("/xm/transport/node")
public class XmTransportNodeController extends BaseController
{
    @Autowired
    private IXmTransportNodeService xmTransportNodeService;

    @Autowired
    private IXmSysUserService xmSysUserService;

    /**
     * 查询运输节点列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transportnode:list')")
    @XmLog(moduleName = "运输节点", businessType = BusinessType.OTHER, content = "查询运输节点列表")
    @GetMapping("/list")
    public TableDataInfo list(XmTransportNode xmTransportNode)
    {
        startPage();
        List<XmTransportNode> list = xmTransportNodeService.selectXmTransportNodeList(xmTransportNode);
        return getDataTable(list);
    }

    /**
     * 导出运输节点列表（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transportnode:export')")
    @XmLog(moduleName = "运输节点", businessType = BusinessType.EXPORT, content = "导出运输节点数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmTransportNode xmTransportNode)
    {
        List<XmTransportNode> list = xmTransportNodeService.selectXmTransportNodeList(xmTransportNode);
        ExcelUtil<XmTransportNode> util = new ExcelUtil<XmTransportNode>(XmTransportNode.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "运输节点数据");
    }

    /**
     * 获取运输节点详细信息（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transportnode:query')")
    @XmLog(moduleName = "运输节点", businessType = BusinessType.OTHER, content = "查看运输节点详情")
    @GetMapping(value = "/{nodeId}")
    public AjaxResult getInfo(@PathVariable("nodeId") String nodeId)
    {
        return success(xmTransportNodeService.selectXmTransportNodeByNodeId(nodeId));
    }

    /**
     * 新增运输节点（员工上报）
     */
    @PreAuthorize("isAuthenticated()")  // 允许登录员工上报，无需特定权限
    @XmLog(moduleName = "运输节点", businessType = BusinessType.INSERT, content = "新增运输节点")
    @PostMapping
    public AjaxResult add(@RequestBody XmTransportNode xmTransportNode)
    {
        if (StringUtils.isBlank(xmTransportNode.getOperatorUserId()))
        {
            String account = SecurityUtils.getUsername();
            XmSysUser xmUser = xmSysUserService.selectXmSysUserByAccount(account);
            if (xmUser == null || StringUtils.isBlank(xmUser.getUserId()))
            {
                return AjaxResult.error("当前登录账号未在 XM 员工表中登记，无法记录运输节点：account=" + account);
            }
            xmTransportNode.setOperatorUserId(xmUser.getUserId());
        }
        return toAjax(xmTransportNodeService.insertXmTransportNode(xmTransportNode));
    }

    /**
     * 修改运输节点（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transportnode:edit')")
    @XmLog(moduleName = "运输节点", businessType = BusinessType.UPDATE, content = "修改运输节点")
    @PutMapping
    public AjaxResult edit(@RequestBody XmTransportNode xmTransportNode)
    {
        return toAjax(xmTransportNodeService.updateXmTransportNode(xmTransportNode));
    }

    /**
     * 删除运输节点（管理端）
     */
    @PreAuthorize("@ss.hasPermi('transportnode:delete')")
    @XmLog(moduleName = "运输节点", businessType = BusinessType.DELETE, content = "删除运输节点")
    @DeleteMapping("/{nodeIds}")
    public AjaxResult remove(@PathVariable String[] nodeIds)
    {
        return toAjax(xmTransportNodeService.deleteXmTransportNodeByNodeIds(nodeIds));
    }
}