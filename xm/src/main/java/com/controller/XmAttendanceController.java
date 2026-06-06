package com.controller;

import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.XmAttendanceRecord;
import com.domain.XmSysUser;
import com.service.IXmAttendanceRecordService;
import com.service.IXmSysUserService;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;


/**
 * 考勤管理Controller（移动打卡、考勤统计）
 */
@RestController
@RequestMapping("/xm/attendance")
public class XmAttendanceController extends BaseController
{
    @Autowired
    private IXmAttendanceRecordService xmAttendanceRecordService;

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
     * 管理端：考勤记录列表（需要权限 attendance:list）
     */
    @PreAuthorize("@ss.hasPermi('attendance:list')")
    @XmLog(moduleName = "考勤管理", businessType = BusinessType.OTHER, content = "查询考勤列表")
    @GetMapping("/list")
    public TableDataInfo list(XmAttendanceRecord xmAttendanceRecord)
    {
        startPage();
        List<XmAttendanceRecord> list = xmAttendanceRecordService.selectXmAttendanceRecordList(xmAttendanceRecord);
        return getDataTable(list);
    }

    /**
     * 移动打卡（IN/OUT），仅需登录即可使用
     */
    @PreAuthorize("isAuthenticated()")
    @XmLog(moduleName = "考勤管理", businessType = BusinessType.INSERT, content = "移动打卡")
    @PostMapping("/punch")
    public AjaxResult punch(@RequestBody Map<String, Object> body)
    {
        String punchType = body.get("punchType") == null ? null : String.valueOf(body.get("punchType"));
        XmSysUser xmUser = getCurrentXmUserOrThrow();

        XmAttendanceRecord payload = new XmAttendanceRecord();
        payload.setAddress(body.get("address") == null ? null : String.valueOf(body.get("address")));
        payload.setDeviceInfo(body.get("deviceInfo") == null ? null : String.valueOf(body.get("deviceInfo")));
        payload.setSource(body.get("source") == null ? null : String.valueOf(body.get("source")));
        try
        {
            if (body.get("latitude") != null)
            {
                payload.setLatitude(new java.math.BigDecimal(String.valueOf(body.get("latitude"))));
            }
            if (body.get("longitude") != null)
            {
                payload.setLongitude(new java.math.BigDecimal(String.valueOf(body.get("longitude"))));
            }
        }
        catch (Exception ignore)
        {
        }

        int affected = xmAttendanceRecordService.punch(xmUser.getUserId(), punchType, new Date(), payload);
        return AjaxResult.success("打卡成功", affected);
    }

    /**
     * 员工端：我的考勤月统计（仅需登录）
     */
    @PreAuthorize("isAuthenticated()")
    @XmLog(moduleName = "考勤管理", businessType = BusinessType.OTHER, content = "查看我的考勤统计")
    @GetMapping("/my/stat")
    public AjaxResult myStat(@RequestParam("month") String month)
    {
        XmSysUser xmUser = getCurrentXmUserOrThrow();
        Map<String, Object> stat = xmAttendanceRecordService.statMonth(xmUser.getUserId(), month);
        return AjaxResult.success(stat);
    }

    /**
     * 管理端：删除考勤记录（需要权限 attendance:delete）
     */
    @PreAuthorize("@ss.hasPermi('attendance:delete')")
    @XmLog(moduleName = "考勤管理", businessType = BusinessType.DELETE, content = "删除考勤记录")
    @DeleteMapping("/{recordIds}")
    public AjaxResult remove(@PathVariable String[] recordIds)
    {
        return toAjax(xmAttendanceRecordService.deleteXmAttendanceRecordByRecordIds(recordIds));
    }
}