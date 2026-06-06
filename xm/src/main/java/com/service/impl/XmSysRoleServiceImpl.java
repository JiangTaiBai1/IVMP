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
 * 系统角色Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmSysRoleServiceImpl implements IXmSysRoleService 
{
    @Autowired
    private XmSysRoleMapper xmSysRoleMapper;

    /**
     * 查询系统角色
     * 
     * @param roleId 系统角色主键
     * @return 系统角色
     */
    @Override
    public XmSysRole selectXmSysRoleByRoleId(String roleId)
    {
        return xmSysRoleMapper.selectXmSysRoleByRoleId(roleId);
    }

    /**
     * 查询系统角色列表
     * 
     * @param xmSysRole 系统角色
     * @return 系统角色
     */
    @Override
    public List<XmSysRole> selectXmSysRoleList(XmSysRole xmSysRole)
    {
        return xmSysRoleMapper.selectXmSysRoleList(xmSysRole);
    }

    /**
     * 新增系统角色
     * 
     * @param xmSysRole 系统角色
     * @return 结果
     */
    @Override
    public int insertXmSysRole(XmSysRole xmSysRole)
    {
        xmSysRole.setCreateTime(DateUtils.getNowDate());
        return xmSysRoleMapper.insertXmSysRole(xmSysRole);
    }

    /**
     * 修改系统角色
     * 
     * @param xmSysRole 系统角色
     * @return 结果
     */
    @Override
    public int updateXmSysRole(XmSysRole xmSysRole)
    {
        xmSysRole.setUpdateTime(DateUtils.getNowDate());
        return xmSysRoleMapper.updateXmSysRole(xmSysRole);
    }

    /**
     * 批量删除系统角色
     * 
     * @param roleIds 需要删除的系统角色主键
     * @return 结果
     */
    @Override
    public int deleteXmSysRoleByRoleIds(String[] roleIds)
    {
        return xmSysRoleMapper.deleteXmSysRoleByRoleIds(roleIds);
    }

    /**
     * 删除系统角色信息
     * 
     * @param roleId 系统角色主键
     * @return 结果
     */
    @Override
    public int deleteXmSysRoleByRoleId(String roleId)
    {
        return xmSysRoleMapper.deleteXmSysRoleByRoleId(roleId);
    }
}
