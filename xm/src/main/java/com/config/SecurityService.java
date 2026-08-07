package com.config;

import com.domain.XmLoginResponse;
import com.utils.SecurityUtils;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Component;

import java.util.*;

@Component("ss")
public class SecurityService {

    /**
     * Controller权限码 → 数据库perm_*权限码 映射表
     * 用于桥接 Controller 中使用的 module:operation 格式
     * 与数据库中 perm_* 格式的权限点。
     * 
     * Key 支持两种格式：
     * 1. 精确码：如 "salary:payroll:generate" — 仅匹配完全相同的参数
     * 2. 通配码：如 "handover:*" — 匹配以 "handover:" 开头的参数（如 "handover:list"）
     */
    private static final Map<String, String[]> PERM_MAP = new LinkedHashMap<>();

    static {
        // Dashboard
        PERM_MAP.put("dashboard:view", new String[] { "perm_report" });
        // 财务管理
        PERM_MAP.put("finance:ledger:*", new String[] { "perm_finance_entry" });
        PERM_MAP.put("finance:summary:*", new String[] { "perm_finance_entry" });
        PERM_MAP.put("finance:report:*", new String[] { "perm_report" });
        // 薪资（精确码）
        PERM_MAP.put("salary:payroll:generate", new String[] { "perm_salary_calc" });
        PERM_MAP.put("salary:payroll:check", new String[] { "perm_salary_calc" });
        PERM_MAP.put("salary:payroll:reject", new String[] { "perm_salary_calc" });
        PERM_MAP.put("salary:payroll:pay", new String[] { "perm_salary_calc" });
        PERM_MAP.put("salary:payroll:query", new String[] { "perm_salary_view" });
        // 薪资（通配码）
        PERM_MAP.put("salaryconfig:*", new String[] { "perm_salary_calc" });
        PERM_MAP.put("salaryrecord:*", new String[] { "perm_salary_view" });
        PERM_MAP.put("salaryrelation:*", new String[] { "perm_salary_calc" });
        // 商品/库存
        PERM_MAP.put("product:*", new String[] { "perm_inventory" });
        PERM_MAP.put("fruitinventory:*", new String[] { "perm_inventory" });
        PERM_MAP.put("consumable:*", new String[] { "perm_inventory" });
        PERM_MAP.put("usage:*", new String[] { "perm_inventory" });
        PERM_MAP.put("replenish:*", new String[] { "perm_inventory" });
        PERM_MAP.put("lossrecord:*", new String[] { "perm_inventory" });
        // 用户管理
        PERM_MAP.put("xm:user:*", new String[] { "perm_user_manage" });
        PERM_MAP.put("xm:role:*", new String[] { "perm_user_manage" });
        PERM_MAP.put("xm:permission:*", new String[] { "perm_user_manage" });
        PERM_MAP.put("xm:role_permission:*", new String[] { "perm_user_manage" });
        // 操作日志
        PERM_MAP.put("syslog:*", new String[] { "perm_report" });
        // 用户-任务关联
        PERM_MAP.put("usertask:*", new String[] { "perm_task_view" });
        // 合作方
        PERM_MAP.put("partner:settlement:*", new String[] { "perm_finance_settle" });
        PERM_MAP.put("partner:task:*", new String[] { "perm_order_manage" });
        PERM_MAP.put("partner:audit", new String[] { "perm_report" });
        PERM_MAP.put("partner:*", new String[] { "perm_order_manage" });
        // 订单
        PERM_MAP.put("ordermain:*", new String[] { "perm_order_manage" });
        PERM_MAP.put("orderitem:*", new String[] { "perm_order_view" });
        PERM_MAP.put("orderreceive:*", new String[] { "perm_order_view" });
        PERM_MAP.put("logistics:*", new String[] { "perm_order_view" });
        // 规划/任务/分配
        PERM_MAP.put("plan:*", new String[] { "perm_plan_view" });
        PERM_MAP.put("land_plot:*", new String[] { "perm_plan_view" });
        PERM_MAP.put("plan_schedule:*", new String[] { "perm_plan_assign" });
        PERM_MAP.put("allocation:*", new String[] { "perm_task_assign" });
        PERM_MAP.put("schedule:*", new String[] { "perm_task_assign" });
        PERM_MAP.put("task:*", new String[] { "perm_task_view" });
        PERM_MAP.put("progress:*", new String[] { "perm_task_view" });
        // 采摘/运输/打包/搬运执行
        PERM_MAP.put("harvesting:*", new String[] { "perm_task_exec" });
        PERM_MAP.put("transport:*", new String[] { "perm_task_exec" });
        PERM_MAP.put("transport:chain", new String[] { "perm_task_view" });
        PERM_MAP.put("transportnode:*", new String[] { "perm_task_view" });
        PERM_MAP.put("transportpod:*", new String[] { "perm_task_view" });
        PERM_MAP.put("packing:*", new String[] { "perm_pack_exec" });
        PERM_MAP.put("packingbox:*", new String[] { "perm_pack_exec" });
        PERM_MAP.put("handling:*", new String[] { "perm_task_exec" });
        PERM_MAP.put("factory:*", new String[] { "perm_task_view" });
        PERM_MAP.put("plant:*", new String[] { "perm_task_view" });
        // 分果
        PERM_MAP.put("sorting:*", new String[] { "perm_fruit_sort" });
        PERM_MAP.put("sorting:full", new String[] { "perm_fruit_sort" });
        PERM_MAP.put("fruittask:*", new String[] { "perm_fruit_sort" });
        PERM_MAP.put("fruitresult:*", new String[] { "perm_fruit_sort" });
        PERM_MAP.put("fruitsortingrough:*", new String[] { "perm_fruit_sort" });
        PERM_MAP.put("fruitreview:*", new String[] { "perm_fruit_sort" });
        PERM_MAP.put("fruitgrade:*", new String[] { "perm_fruit_sort" });
        // 设备
        PERM_MAP.put("device:*", new String[] { "perm_equip_manage" });
        PERM_MAP.put("vehicle:*", new String[] { "perm_equip_manage" });
        // 异常/考勤/日报
        PERM_MAP.put("exception:*", new String[] { "perm_exception" });
        PERM_MAP.put("lossrecord:audit", new String[] { "perm_exception" });
        PERM_MAP.put("attendance:*", new String[] { "perm_attendance" });
        PERM_MAP.put("dailyreport:*", new String[] { "perm_report" });
        // 交接
        PERM_MAP.put("handover:*", new String[] { "perm_task_exec" });
    }

    /**
     * 检查当前用户是否拥有指定权限。
     * 
     * 匹配规则（按优先级）：
     * 1. Admin 直接放行
     * 2. 精确匹配：permission 是数据库 perm_* 格式且在用户权限列表中
     * 3. 映射表精确匹配：permission 作为 PERM_MAP 的精确 key 查找到目标 DB 权限码
     * 4. 映射表前缀匹配：permission 的前缀匹配 PERM_MAP 中以 ":*" 结尾的 key
     * （例如 "handover:list" 匹配 "handover:*" → 查找 perm_task_exec）
     */
    public boolean hasPermi(String permission) {
        // 未认证用户无任何权限
        if (!isUserAuthenticated()) {
            return false;
        }

        // Admin 拥有所有权限
        if (isAdmin()) {
            return true;
        }

        List<String> authorityNames = new ArrayList<>();
        for (GrantedAuthority auth : SecurityUtils.getAuthentication().getAuthorities()) {
            authorityNames.add(auth.getAuthority());
        }

        // 1. 直接精确匹配（数据库 perm_* 格式）
        if (authorityNames.contains(permission)) {
            return true;
        }

        // 2. 映射表精确 key 匹配
        String[] dbPerms = PERM_MAP.get(permission);
        if (dbPerms != null) {
            for (String dbPerm : dbPerms) {
                if (authorityNames.contains(dbPerm)) {
                    return true;
                }
            }
        }

        // 3. 映射表前缀匹配：Controller 传入 "handover:list"，PERM_MAP 中有 "handover:*"
        for (Map.Entry<String, String[]> entry : PERM_MAP.entrySet()) {
            String mapKey = entry.getKey();
            if (mapKey.endsWith(":*")) {
                String prefix = mapKey.substring(0, mapKey.length() - 2); // 去掉 ":*"
                if (permission.startsWith(prefix + ":")) {
                    for (String dbPerm : entry.getValue()) {
                        if (authorityNames.contains(dbPerm)) {
                            return true;
                        }
                    }
                }
            }
        }

        return false;
    }

    private boolean isUserAuthenticated() {
        Authentication authentication = SecurityUtils.getAuthentication();
        return authentication != null
                && authentication.getPrincipal() != null
                && authentication.getPrincipal() instanceof XmLoginResponse;
    }

    /**
     * 检查指定权限列表是否包含目标权限（同上支持映射表匹配）
     */
    public boolean hasPermi(List<String> permissions, String permission) {
        if (permissions == null || permissions.isEmpty()) {
            return false;
        }
        for (String p : permissions) {
            if ("*".equals(p) || p.equals(permission)) {
                return true;
            }
        }
        // 也查映射表精确key
        String[] dbPerms = PERM_MAP.get(permission);
        if (dbPerms != null) {
            for (String dbPerm : dbPerms) {
                if (permissions.contains(dbPerm)) {
                    return true;
                }
            }
        }
        // 也查映射表通配key
        for (Map.Entry<String, String[]> entry : PERM_MAP.entrySet()) {
            String mapKey = entry.getKey();
            if (mapKey.endsWith(":*")) {
                String prefix = mapKey.substring(0, mapKey.length() - 2);
                if (permission.startsWith(prefix + ":")) {
                    for (String dbPerm : entry.getValue()) {
                        if (permissions.contains(dbPerm)) {
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }

    /**
     * 检查当前用户是否拥有指定角色
     */
    public boolean hasRole(String roleId) {
        if (isAdmin())
            return true;
        String currentRoleId = SecurityUtils.getRoleId();
        return roleId.equals(currentRoleId);
    }

    /**
     * 是否为管理员/厂长（角色ID为 role_admin）
     */
    public boolean isAdmin() {
        return SecurityUtils.isAdmin(SecurityUtils.getUserId());
    }

    /**
     * 是否为财务人员（财务角色或管理员）
     */
    public boolean isFinance() {
        if (isAdmin())
            return true;
        String roleId = SecurityUtils.getRoleId();
        return "role_finance".equals(roleId);
    }
}
