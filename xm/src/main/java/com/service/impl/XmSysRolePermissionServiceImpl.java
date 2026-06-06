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
 * 角色-权限关联Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmSysRolePermissionServiceImpl implements IXmSysRolePermissionService 
{
    @Autowired
    private XmSysRolePermissionMapper xmSysRolePermissionMapper;

    /**
     * 查询角色-权限关联
     * 
     * @param id 角色-权限关联主键
     * @return 角色-权限关联
     */
    @Override
    public XmSysRolePermission selectXmSysRolePermissionById(Long id)
    {
        return xmSysRolePermissionMapper.selectXmSysRolePermissionById(id);
    }

    /**
     * 查询角色-权限关联列表
     * 
     * @param xmSysRolePermission 角色-权限关联
     * @return 角色-权限关联
     */
    @Override
    public List<XmSysRolePermission> selectXmSysRolePermissionList(XmSysRolePermission xmSysRolePermission)
    {
        return xmSysRolePermissionMapper.selectXmSysRolePermissionList(xmSysRolePermission);
    }

    /**
     * 新增角色-权限关联
     * 
     * @param xmSysRolePermission 角色-权限关联
     * @return 结果
     */
    @Override
    public int insertXmSysRolePermission(XmSysRolePermission xmSysRolePermission)
    {
        xmSysRolePermission.setCreateTime(DateUtils.getNowDate());
        return xmSysRolePermissionMapper.insertXmSysRolePermission(xmSysRolePermission);
    }

    /**
     * 修改角色-权限关联
     * 
     * @param xmSysRolePermission 角色-权限关联
     * @return 结果
     */
    @Override
    public int updateXmSysRolePermission(XmSysRolePermission xmSysRolePermission)
    {
        return xmSysRolePermissionMapper.updateXmSysRolePermission(xmSysRolePermission);
    }

    /**
     * 批量删除角色-权限关联
     * 
     * @param ids 需要删除的角色-权限关联主键
     * @return 结果
     */
    @Override
    public int deleteXmSysRolePermissionByIds(Long[] ids)
    {
        return xmSysRolePermissionMapper.deleteXmSysRolePermissionByIds(ids);
    }

    /**
     * 删除角色-权限关联信息
     * 
     * @param id 角色-权限关联主键
     * @return 结果
     */
    @Override
    public int deleteXmSysRolePermissionById(Long id)
    {
        return xmSysRolePermissionMapper.deleteXmSysRolePermissionById(id);
    }


    @Override
    public List<String> selectPermissionsByRoleId(String roleId) {
        return xmSysRolePermissionMapper.selectPermissionIdsByRoleId(roleId);
    }
}
