package com.mapper;

import java.util.List;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
/**
 * 角色-权限关联Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmSysRolePermissionMapper 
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
     * 删除角色-权限关联
     * 
     * @param id 角色-权限关联主键
     * @return 结果
     */
    public int deleteXmSysRolePermissionById(Long id);

    /**
     * 批量删除角色-权限关联
     * 
     * @param ids 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmSysRolePermissionByIds(Long[] ids);

    /**
     * 根据角色ID查询所有关联的权限ID
     *
     * @param roleId 角色ID
     * @return 权限ID列表
     */
    public List<String> selectPermissionIdsByRoleId(String roleId);
}
