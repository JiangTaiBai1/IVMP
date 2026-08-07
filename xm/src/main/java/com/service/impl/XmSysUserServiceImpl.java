package com.service.impl;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Date;
import java.util.List;
import com.utils.JwtUtils;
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
 * 系统用户Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmSysUserServiceImpl implements IXmSysUserService {
    @Autowired
    private XmSysUserMapper xmSysUserMapper;
    @Autowired
    private IXmSysRolePermissionService xmSysRolePermissionService;
    @Autowired
    private com.utils.JwtUtils jwtUtils;

    /**
     * 查询系统用户
     * 
     * @param userId 系统用户主键
     * @return 系统用户
     */
    @Override
    public XmSysUser selectXmSysUserByUserId(String userId) {
        return xmSysUserMapper.selectXmSysUserByUserId(userId);
    }

    /**
     * 查询系统用户列表
     * 
     * @param xmSysUser 系统用户
     * @return 系统用户
     */
    @Override
    public List<XmSysUser> selectXmSysUserList(XmSysUser xmSysUser) {
        return xmSysUserMapper.selectXmSysUserList(xmSysUser);
    }

    /**
     * 用户-角色-权限 联合查询列表
     */
    @Override
    public List<XmSysUserVo> selectXmSysUserDetailList(XmSysUserVo query) {
        return xmSysUserMapper.selectXmSysUserDetailList(query);
    }

    /**
     * 用户-角色-权限 联合查询详情
     */
    @Override
    public XmSysUserVo selectXmSysUserDetailByUserId(String userId) {
        return xmSysUserMapper.selectXmSysUserDetailByUserId(userId);
    }

    @Override
    public XmSysUser selectXmSysUserByAccount(String account) {
        return xmSysUserMapper.selectXmSysUserByAccount(account);
    }

    /**
     * 新增系统用户
     * 
     * @param xmSysUser 系统用户
     * @return 结果
     */
    @Override
    public int insertXmSysUser(XmSysUser xmSysUser) {
        xmSysUser.setCreateTime(DateUtils.getNowDate());
        return xmSysUserMapper.insertXmSysUser(xmSysUser);
    }

    /**
     * 修改系统用户
     * 
     * @param xmSysUser 系统用户
     * @return 结果
     */
    @Override
    public int updateXmSysUser(XmSysUser xmSysUser) {
        xmSysUser.setUpdateTime(DateUtils.getNowDate());
        return xmSysUserMapper.updateXmSysUser(xmSysUser);
    }

    /**
     * 批量删除系统用户
     * 
     * @param userIds 需要删除的系统用户主键
     * @return 结果
     */
    @Override
    @Transactional
    public int deleteXmSysUserByUserIds(String[] userIds) {
        return xmSysUserMapper.deleteXmSysUserByUserIds(userIds);
    }

    /**
     * 删除系统用户信息
     * 
     * @param userId 系统用户主键
     * @return 结果
     */
    @Override
    @Transactional
    public int deleteXmSysUserByUserId(String userId) {
        return xmSysUserMapper.deleteXmSysUserByUserId(userId);
    }

    @Override
    public XmLoginResponse login(String account, String password) {
        // 1. 根据账号查询用户
        XmSysUser user = xmSysUserMapper.selectXmSysUserByAccount(account);
        if (user == null) {
            throw new ServiceException("用户不存在", HttpStatus.UNAUTHORIZED);
        }

        // 2. 验证密码（BCrypt）
        if (!SecurityUtils.matchesPassword(password, user.getPassword())) {
            throw new ServiceException("密码错误", HttpStatus.UNAUTHORIZED);
        }

        // 3. 检查账号状态
        if (user.getUserStatus() == null || user.getUserStatus() != 1) {
            throw new ServiceException("账号已被禁用", HttpStatus.FORBIDDEN);
        }

        // 4. 生成自定义 JWT token（这里仍保留原有逻辑，建议后续替换为真实JWT）
        String token = jwtUtils.createToken(user.getUserId(), user.getAccount(), user.getRoleId());
        // 5. 查询该角色拥有的权限列表
        List<String> permissions = xmSysRolePermissionService.selectPermissionsByRoleId(user.getRoleId());

        // 6. 返回登录信息（包含权限）
        return XmLoginResponse.builder()
                .token(token)
                .userId(user.getUserId())
                .userName(user.getUserName())
                .roleId(user.getRoleId())
                .account(user.getAccount())
                .permissions(permissions) // 设置权限列表
                .build();
    }

    private static final SecureRandom RANDOM = new SecureRandom();

    @Override
    @Transactional
    public String resetPassword(String userId) {
        XmSysUser user = xmSysUserMapper.selectXmSysUserByUserId(userId);
        if (user == null) {
            throw new ServiceException("用户不存在");
        }

        // 生成 12 位随机安全密码
        byte[] bytes = new byte[9];
        RANDOM.nextBytes(bytes);
        String newPassword = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        // BCrypt 加密后更新
        XmSysUser updateRecord = new XmSysUser();
        updateRecord.setUserId(userId);
        updateRecord.setPassword(SecurityUtils.encryptPassword(newPassword));
        updateRecord.setUpdateTime(DateUtils.getNowDate());
        xmSysUserMapper.updateXmSysUser(updateRecord);

        return newPassword;
    }

}
