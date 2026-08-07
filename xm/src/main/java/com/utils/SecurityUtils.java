package com.utils;

import com.common.HttpStatus;
import com.common.ServiceException;
import com.domain.XmLoginResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.util.PatternMatchUtils;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/**
 * 安全服务工具类（适配果蔬产销系统权限模型）
 */
public class SecurityUtils {

    /**
     * 获取当前登录用户的ID
     */
    public static String getUserId() {
        try {
            return getLoginUser().getUserId();
        } catch (Exception e) {
            throw new ServiceException("获取用户ID异常", HttpStatus.UNAUTHORIZED);
        }
    }

    /**
     * 获取当前登录用户的账号（account）
     */
    /**
     * 获取当前登录用户的登录账号（account）。
     * 注意：返回的是登录账号而非用户ID，如需用户ID请使用 {@link #getUserId()}。
     */
    public static String getUsername() {
        try {
            return getLoginUser().getAccount();
        } catch (Exception e) {
            throw new ServiceException("获取用户账户异常", HttpStatus.UNAUTHORIZED);
        }
    }

    /**
     * 获取当前登录用户的昵称
     */
    public static String getNickName() {
        try {
            return getLoginUser().getUserName();
        } catch (Exception e) {
            throw new ServiceException("获取用户昵称异常", HttpStatus.UNAUTHORIZED);
        }
    }

    /**
     * 获取当前登录用户的角色ID
     */
    public static String getRoleId() {
        try {
            return getLoginUser().getRoleId();
        } catch (Exception e) {
            throw new ServiceException("获取角色ID异常", HttpStatus.UNAUTHORIZED);
        }
    }

    /**
     * 获取当前登录用户的权限ID列表
     */
    public static List<String> getPermissions() {
        try {
            XmLoginResponse loginUser = getLoginUser();
            if (loginUser == null) {
                return new ArrayList<>();
            }
            List<String> permissions = loginUser.getPermissions();
            return permissions != null ? permissions : new ArrayList<>();
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    /**
     * 获取当前登录用户的完整信息（XmLoginUser）
     */
    public static XmLoginResponse getLoginUser() {
        try {
            Authentication authentication = getAuthentication();
            if (authentication == null || authentication.getPrincipal() == null) {
                return null;
            }
            return (XmLoginResponse) authentication.getPrincipal();
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * 获取 Authentication 对象
     */
    public static Authentication getAuthentication() {
        return SecurityContextHolder.getContext().getAuthentication();
    }

    /**
     * 判断当前用户是否已认证（已登录）
     */
    public static boolean isAuthenticated() {
        try {
            Authentication authentication = getAuthentication();
            return authentication != null
                    && authentication.getPrincipal() != null
                    && authentication.isAuthenticated();
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * 生成 BCrypt 加密密码
     */
    public static String encryptPassword(String password) {
        BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
        return passwordEncoder.encode(password);
    }

    /**
     * 判断密码是否匹配
     */
    public static boolean matchesPassword(String rawPassword, String encodedPassword) {
        BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
        return passwordEncoder.matches(rawPassword, encodedPassword);
    }

    /**
     * 判断是否为超级管理员（根据角色ID判断，管理员角色ID为 role_admin）
     */
    public static boolean isAdmin(String userId) {
        String roleId = getRoleId();
        return "role_admin".equals(roleId);
    }

    /**
     * 判断当前用户是否拥有指定权限（权限ID）
     * 
     * @param permission 权限ID（如 "perm001"）
     */
    public static boolean hasPermi(String permission) {
        return hasPermi(getPermissions(), permission);
    }

    /**
     * 判断权限列表是否包含指定权限（支持通配符匹配，如 "*" 表示所有权限）
     * 
     * @param authorities 权限ID集合
     * @param permission  目标权限ID
     */
    public static boolean hasPermi(Collection<String> authorities, String permission) {
        return authorities.stream()
                .filter(StringUtils::hasText)
                .anyMatch(x -> "*".equals(x) || PatternMatchUtils.simpleMatch(x, permission));
    }

    /**
     * 判断当前用户是否拥有指定角色（按角色ID比较）
     * 
     * @param roleId 角色ID（如 "role_1772696381183_71wfdz46b"）
     */
    public static boolean hasRole(String roleId) {
        String userRoleId = getRoleId();
        return hasRole(userRoleId, roleId);
    }

    /**
     * 判断角色ID是否匹配（支持通配符）
     */
    public static boolean hasRole(String userRoleId, String targetRoleId) {
        return "*".equals(userRoleId) || PatternMatchUtils.simpleMatch(userRoleId, targetRoleId);
    }

    /**
     * 注意：若需要按角色名称（role_name）判断，建议在业务层通过查询实现，
     * 工具类不直接依赖数据库，因此不提供按名称比较的方法。
     */
}