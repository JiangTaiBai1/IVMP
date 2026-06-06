package com.service.impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import com.common.*;
import com.domain.*;
import com.domain.vo.*;
import com.mapper.*;
import com.service.*;

import org.springframework.transaction.annotation.Transactional;
import com.service.IXmConsumableUsageService;
import com.service.IXmSysUserService;
import com.utils.DateUtils;
import com.utils.*;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.utils.SecurityUtils;

/**
 * 系统权限Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmSysPermissionServiceImpl implements IXmSysPermissionService 
{
    @Autowired
    private XmSysPermissionMapper xmSysPermissionMapper;

    /**
     * 查询系统权限
     * 
     * @param permissionId 系统权限主键
     * @return 系统权限
     */
    @Override
    public XmSysPermission selectXmSysPermissionByPermissionId(String permissionId)
    {
        return xmSysPermissionMapper.selectXmSysPermissionByPermissionId(permissionId);
    }

    /**
     * 查询系统权限列表
     * 
     * @param xmSysPermission 系统权限
     * @return 系统权限
     */
    @Override
    public List<XmSysPermission> selectXmSysPermissionList(XmSysPermission xmSysPermission)
    {
        return xmSysPermissionMapper.selectXmSysPermissionList(xmSysPermission);
    }

    /**
     * 新增系统权限
     * 
     * @param xmSysPermission 系统权限
     * @return 结果
     */
    @Override
    public int insertXmSysPermission(XmSysPermission xmSysPermission)
    {
        xmSysPermission.setCreateTime(DateUtils.getNowDate());
        return xmSysPermissionMapper.insertXmSysPermission(xmSysPermission);
    }

    /**
     * 修改系统权限
     * 
     * @param xmSysPermission 系统权限
     * @return 结果
     */
    @Override
    public int updateXmSysPermission(XmSysPermission xmSysPermission)
    {
        xmSysPermission.setUpdateTime(DateUtils.getNowDate());
        return xmSysPermissionMapper.updateXmSysPermission(xmSysPermission);
    }

    /**
     * 批量删除系统权限
     * 
     * @param permissionIds 需要删除的系统权限主键
     * @return 结果
     */
    @Override
    public int deleteXmSysPermissionByPermissionIds(String[] permissionIds)
    {
        return xmSysPermissionMapper.deleteXmSysPermissionByPermissionIds(permissionIds);
    }

    /**
     * 删除系统权限信息
     * 
     * @param permissionId 系统权限主键
     * @return 结果
     */
    @Override
    public int deleteXmSysPermissionByPermissionId(String permissionId)
    {
        return xmSysPermissionMapper.deleteXmSysPermissionByPermissionId(permissionId);
    }
}
