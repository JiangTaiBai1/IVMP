package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 系统用户Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmSysUserService 
{
    /**
     * 查询系统用户
     * 
     * @param userId 系统用户主键
     * @return 系统用户
     */
    public XmSysUser selectXmSysUserByUserId(String userId);

    /**
     * 查询系统用户列表
     * 
     * @param xmSysUser 系统用户
     * @return 系统用户集合
     */
    public List<XmSysUser> selectXmSysUserList(XmSysUser xmSysUser);

    /**
     * 用户-角色-权限 联合查询列表（支持分页）
     *
     * @param query 查询条件
     * @return 结果集合
     */
    public List<XmSysUserVo> selectXmSysUserDetailList(XmSysUserVo query);

    /**
     * 用户-角色-权限 联合查询详情
     *
     * @param userId 用户ID
     * @return 详情
     */
    public XmSysUserVo selectXmSysUserDetailByUserId(String userId);

    /**
     * 通过登录账号查询 XM 用户。
     */
    public XmSysUser selectXmSysUserByAccount(String account);

    /**
     * 新增系统用户
     * 
     * @param xmSysUser 系统用户
     * @return 结果
     */
    public int insertXmSysUser(XmSysUser xmSysUser);

    /**
     * 修改系统用户
     * 
     * @param xmSysUser 系统用户
     * @return 结果
     */
    public int updateXmSysUser(XmSysUser xmSysUser);

    /**
     * 批量删除系统用户
     * 
     * @param userIds 需要删除的系统用户主键集合
     * @return 结果
     */
    public int deleteXmSysUserByUserIds(String[] userIds);

    /**
     * 删除系统用户信息
     * 
     * @param userId 系统用户主键
     * @return 结果
     */
    public int deleteXmSysUserByUserId(String userId);


    public XmLoginResponse login(String account, String password);

    /**
     * 重置用户密码
     * 生成随机安全密码，BCrypt 加密后更新数据库，返回明文密码（仅此一次）
     * 
     * @param userId 系统用户主键
     * @return 新的明文密码
     */
    public String resetPassword(String userId);
}
