package com.mapper;

import java.util.List;
import com.domain.*;
import com.domain.vo.XmSysUserVo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 系统用户Mapper接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Mapper

public interface XmSysUserMapper 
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
     * 通过登录账号查询 XM 用户（用于将当前登录人映射为 XM 负责人/员工）。
     */
    public XmSysUser selectXmSysUserByAccount(@Param("account") String account);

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
     * 删除系统用户
     * 
     * @param userId 系统用户主键
     * @return 结果
     */
    public int deleteXmSysUserByUserId(String userId);

    /**
     * 批量删除系统用户
     * 
     * @param userIds 需要删除的数据主键集合
     * @return 结果
     */
    public int deleteXmSysUserByUserIds(String[] userIds);
}
