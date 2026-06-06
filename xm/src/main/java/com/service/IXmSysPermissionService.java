package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 系统权限Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmSysPermissionService 
{
    /**
     * 查询系统权限
     * 
     * @param permissionId 系统权限主键
     * @return 系统权限
     */
    public XmSysPermission selectXmSysPermissionByPermissionId(String permissionId);

    /**
     * 查询系统权限列表
     * 
     * @param xmSysPermission 系统权限
     * @return 系统权限集合
     */
    public List<XmSysPermission> selectXmSysPermissionList(XmSysPermission xmSysPermission);

    /**
     * 新增系统权限
     * 
     * @param xmSysPermission 系统权限
     * @return 结果
     */
    public int insertXmSysPermission(XmSysPermission xmSysPermission);

    /**
     * 修改系统权限
     * 
     * @param xmSysPermission 系统权限
     * @return 结果
     */
    public int updateXmSysPermission(XmSysPermission xmSysPermission);

    /**
     * 批量删除系统权限
     * 
     * @param permissionIds 需要删除的系统权限主键集合
     * @return 结果
     */
    public int deleteXmSysPermissionByPermissionIds(String[] permissionIds);

    /**
     * 删除系统权限信息
     * 
     * @param permissionId 系统权限主键
     * @return 结果
     */
    public int deleteXmSysPermissionByPermissionId(String permissionId);
}
