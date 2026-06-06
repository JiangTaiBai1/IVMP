package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 角色-权限关联Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmSysRolePermissionService 
{
    /**
     * 查询角色-权限关联
     * 
     * @param id 角色-权限关联主键
     * @return 角色-权限关联
     */
    public XmSysRolePermission selectXmSysRolePermissionById(Long id);

    /**
     * 查询角色-权限关联列表
     * 
     * @param xmSysRolePermission 角色-权限关联
     * @return 角色-权限关联集合
     */
    public List<XmSysRolePermission> selectXmSysRolePermissionList(XmSysRolePermission xmSysRolePermission);

    /**
     * 新增角色-权限关联
     * 
     * @param xmSysRolePermission 角色-权限关联
     * @return 结果
     */
    public int insertXmSysRolePermission(XmSysRolePermission xmSysRolePermission);

    /**
     * 修改角色-权限关联
     * 
     * @param xmSysRolePermission 角色-权限关联
     * @return 结果
     */
    public int updateXmSysRolePermission(XmSysRolePermission xmSysRolePermission);

    /**
     * 批量删除角色-权限关联
     * 
     * @param ids 需要删除的角色-权限关联主键集合
     * @return 结果
     */
    public int deleteXmSysRolePermissionByIds(Long[] ids);

    /**
     * 删除角色-权限关联信息
     * 
     * @param id 角色-权限关联主键
     * @return 结果
     */
    public int deleteXmSysRolePermissionById(Long id);

    /**
     * 根据角色ID查询所有权限标识（permission_id）
     *
     * @param roleId 角色ID
     * @return 权限标识列表
     */
    public List<String> selectPermissionsByRoleId(String roleId);


}
