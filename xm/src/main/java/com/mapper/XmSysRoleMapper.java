package com.mapper;

import java.util.List;
import com.domain.*;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
/**
 * 系统角色Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmSysRoleMapper 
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
     * 删除系统角色
     * 
     * @param roleId 系统角色主键
     * @return 结果
     */
    public int deleteXmSysRoleByRoleId(String roleId);

    /**
     * 批量删除系统角色
     * 
     * @param roleIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmSysRoleByRoleIds(String[] roleIds);
}
