package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 系统角色Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmSysRoleService 
{
    /**
     * 查询系统角色
     * 
     * @param roleId 系统角色主键
     * @return 系统角色
     */
    public XmSysRole selectXmSysRoleByRoleId(String roleId);

    /**
     * 查询系统角色列表
     * 
     * @param xmSysRole 系统角色
     * @return 系统角色集合
     */
    public List<XmSysRole> selectXmSysRoleList(XmSysRole xmSysRole);

    /**
     * 新增系统角色
     * 
     * @param xmSysRole 系统角色
     * @return 结果
     */
    public int insertXmSysRole(XmSysRole xmSysRole);

    /**
     * 修改系统角色
     * 
     * @param xmSysRole 系统角色
     * @return 结果
     */
    public int updateXmSysRole(XmSysRole xmSysRole);

    /**
     * 批量删除系统角色
     * 
     * @param roleIds 需要删除的系统角色主键集合
     * @return 结果
     */
    public int deleteXmSysRoleByRoleIds(String[] roleIds);

    /**
     * 删除系统角色信息
     * 
     * @param roleId 系统角色主键
     * @return 结果
     */
    public int deleteXmSysRoleByRoleId(String roleId);
}
