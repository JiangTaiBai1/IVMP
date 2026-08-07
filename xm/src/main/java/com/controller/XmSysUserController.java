package com.controller;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.domain.vo.XmSysUserVo;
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
 * 系统用户Controller
 *
 * @author HanderHuo
 * @date 2026-02-13
 */
@RestController
@RequestMapping("/xm/user")
@Api(tags = "XM-用户管理")
public class XmSysUserController extends BaseController
{
    @Autowired
    private IXmSysUserService xmSysUserService;

    @ApiOperation("XM用户登录")
    @PostMapping("/login")
    public AjaxResult login(@Valid @RequestBody XmLoginRequest request) {
        XmLoginResponse response = xmSysUserService.login(request.getAccount(), request.getPassword());
        return success(response);
    }

    /**
     * 查询系统用户列表
     */
    @ApiOperation("查询系统用户列表")
    @PreAuthorize("@ss.hasPermi('xm:user:list')")
    @XmLog(moduleName = "系统用户", businessType = BusinessType.OTHER, content = "查询用户列表")
    @GetMapping("/list")
    public TableDataInfo list(XmSysUser xmSysUser)
    {
        startPage();
        List<XmSysUser> list = xmSysUserService.selectXmSysUserList(xmSysUser);
        return getDataTable(list);
    }

    /**
     * 查询系统用户列表（用户-角色-权限 多表联合查询）
     *
     * 支持参数：
     * - keyword：模糊匹配 userName/account/phone/roleName
     * - userName/account/phone/roleId/userStatus/roleName/permissionId
     */
    @ApiOperation("查询系统用户列表（含角色与权限聚合）")
    @PreAuthorize("@ss.hasPermi('xm:user:list')")
    @XmLog(moduleName = "系统用户", businessType = BusinessType.OTHER, content = "查询用户详情列表")
    @GetMapping("/listDetail")
    public TableDataInfo listDetail(XmSysUserVo query)
    {
        startPage();
        List<XmSysUserVo> list = xmSysUserService.selectXmSysUserDetailList(query);
        return getDataTable(list);
    }

    /**
     * 查询“我负责的员工”列表（自动按当前登录人作为负责人进行数据范围过滤）。
     *
     * 负责人识别逻辑：使用当前登录账号（SecurityUtils.getUsername）匹配 xm_sys_user.account，获取其 xm_sys_user.user_id 作为 principalId。
     */
    @ApiOperation("查询我负责的员工列表（含角色与权限聚合）")
    @PreAuthorize("@ss.hasPermi('xm:user:list')")
    @XmLog(moduleName = "系统用户", businessType = BusinessType.OTHER, content = "查询我负责的员工列表")
    @GetMapping("/listMyDetail")
    public TableDataInfo listMyDetail(XmSysUserVo query)
    {
        String currentAccount = SecurityUtils.getUsername();
        XmSysUser principal = xmSysUserService.selectXmSysUserByAccount(currentAccount);
        if (principal == null || principal.getUserId() == null || principal.getUserId().trim().isEmpty())
        {
            throw new ServiceException("当前登录账号未在 XM 员工表中登记，无法按负责人筛选员工：account=" + currentAccount);
        }

        // 防止前端传入 principalId 越权查询：强制以当前登录人作为负责人
        query.setPrincipalId(principal.getUserId());
        query.setExcludeSelf(Boolean.TRUE);

        startPage();
        List<XmSysUserVo> list = xmSysUserService.selectXmSysUserDetailList(query);
        return getDataTable(list);
    }

    /**
     * 导出系统用户列表
     */
    @ApiOperation("导出系统用户列表")
    @PreAuthorize("@ss.hasPermi('xm:user:export')")
    @XmLog(moduleName = "系统用户", businessType = BusinessType.EXPORT, content = "导出用户数据")
    @PostMapping("/export")
    public void export(HttpServletResponse response, XmSysUser xmSysUser)
    {
        List<XmSysUser> list = xmSysUserService.selectXmSysUserList(xmSysUser);
        ExcelUtil<XmSysUser> util = new ExcelUtil<XmSysUser>(XmSysUser.class);
        util.exportExcel((javax.servlet.http.HttpServletResponse) response, list, "系统用户数据");
    }

    /**
     * 获取系统用户详细信息
     */
    @ApiOperation("获取系统用户详情")
    @PreAuthorize("@ss.hasPermi('xm:user:query')")
    @XmLog(moduleName = "系统用户", businessType = BusinessType.OTHER, content = "查看用户详情")
    @GetMapping(value = "/{userId}")
    public AjaxResult getInfo(@PathVariable("userId") String userId)
    {
        return success(xmSysUserService.selectXmSysUserByUserId(userId));
    }

    /**
     * 获取系统用户详细信息（含角色与权限）
     */
    @ApiOperation("获取系统用户详情（含角色与权限聚合）")
    @PreAuthorize("@ss.hasPermi('xm:user:query')")
    @XmLog(moduleName = "系统用户", businessType = BusinessType.OTHER, content = "查看用户详情（含角色权限）")
    @GetMapping(value = "/detail/{userId}")
    public AjaxResult getDetail(@PathVariable("userId") String userId)
    {
        return success(xmSysUserService.selectXmSysUserDetailByUserId(userId));
    }

    /**
     * 新增系统用户
     */
    @ApiOperation("新增系统用户")
    @PreAuthorize("@ss.hasPermi('xm:user:add')")
    @XmLog(moduleName = "系统用户", businessType = BusinessType.INSERT, content = "新增用户")
    @PostMapping
    public AjaxResult add(@RequestBody XmSysUser xmSysUser)
    {
        return toAjax(xmSysUserService.insertXmSysUser(xmSysUser));
    }

    /**
     * 修改系统用户
     */
    @ApiOperation("修改系统用户")
    @PreAuthorize("@ss.hasPermi('xm:user:edit')")
    @XmLog(moduleName = "系统用户", businessType = BusinessType.UPDATE, content = "修改用户")
    @PutMapping
    public AjaxResult edit(@RequestBody XmSysUser xmSysUser)
    {
        return toAjax(xmSysUserService.updateXmSysUser(xmSysUser));
    }

    /**
     * 删除系统用户
     */
    @ApiOperation("删除系统用户")
    @PreAuthorize("@ss.hasPermi('xm:user:remove')")
    @XmLog(moduleName = "系统用户", businessType = BusinessType.DELETE, content = "删除用户")
    @DeleteMapping("/{userIds}")
    public AjaxResult remove(@PathVariable String[] userIds)
    {
        return toAjax(xmSysUserService.deleteXmSysUserByUserIds(userIds));
    }

    /**
     * 重置用户密码（管理员操作）
     * 后端生成随机安全密码，BCrypt 加密后更新，返回新密码（仅此一次可见）
     */
    @ApiOperation("重置用户密码")
    @PreAuthorize("@ss.hasPermi('xm:user:resetPwd')")
    @XmLog(moduleName = "系统用户", businessType = BusinessType.UPDATE, content = "重置用户密码")
    @PutMapping("/{userId}/reset-password")
    public AjaxResult resetPassword(@PathVariable("userId") String userId)
    {
        String newPassword = xmSysUserService.resetPassword(userId);
        return success(newPassword);
    }

    /**
     * 系统用户登出（JWT 无状态，前端清除 token 即可；后端提供端点仅用于记录/统计）
     */
    @ApiOperation("XM用户登出")
    @GetMapping("/logout")
    public AjaxResult logout()
    {
        return success();
    }
}