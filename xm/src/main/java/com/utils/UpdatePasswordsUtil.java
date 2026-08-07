package com.utils;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * 用户密码初始化工具（一次性运维脚本）
 * <p>
 * 安全设计：
 * 1. 数据库凭据统一从 application.yml 读取，不硬编码任何密码/URL
 * 2. 生产部署时可通过环境变量覆盖（SPRING_DATASOURCE_*）
 * 3. 不再使用固定默认密码，改为每人独立随机安全密码
 * 4. 随机密码通过控制台输出，请运维人员妥善记录并分发给用户
 * </p>
 *
 * <p>用法：在 application.yml 中确保 spring.datasource 配置正确，然后直接运行</p>
 */
public class UpdatePasswordsUtil {

    private static final SecureRandom RANDOM = new SecureRandom();

    /**
     * 生成随机安全密码（12位，含大小写字母+数字）
     */
    private static String generateSecurePassword() {
        byte[] bytes = new byte[9]; // 9 bytes → 12 Base64 chars (no padding)
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static void main(String[] args) {
        String dbUrl = YamlConfigLoader.getRequired("spring.datasource.url");
        String dbUser = YamlConfigLoader.getRequired("spring.datasource.username");
        String dbPassword = YamlConfigLoader.getRequired("spring.datasource.password");

        try (Connection conn = DriverManager.getConnection(dbUrl, dbUser, dbPassword)) {
            System.out.println("========== 开始更新用户密码（随机安全密码） ==========");
            System.out.println();

            // 管理员账号：生成独立随机密码
            String adminPwd = generateSecurePassword();
            updatePassword(conn, "admin", adminPwd);

            String harvestPwd = generateSecurePassword();
            updatePassword(conn, "harvest", harvestPwd);

            String financePwd = generateSecurePassword();
            updatePassword(conn, "finance", financePwd);

            // 一线员工：每人独立随机密码
            String[] accounts = {
                "h101", "h102", "h103", "h104",  // 采摘工
                "d101", "d102",                    // 无人机操作员
                "s101", "s102",                    // 分果员
                "p101", "p102",                    // 打包工
                "t101", "t102",                    // 搬运工
                "v101", "v102"                     // 司机
            };
            java.util.Map<String, String> pwdMap = new java.util.LinkedHashMap<>();
            for (String account : accounts) {
                String pwd = generateSecurePassword();
                updatePassword(conn, account, pwd);
                pwdMap.put(account, pwd);
            }

            System.out.println();
            System.out.println("========== 密码更新完成 ==========");
            System.out.println();
            System.out.println("⚠ 请妥善保管以下密码（密码区分大小写）：");
            System.out.println();
            System.out.printf("  %-10s : %s%n", "admin", adminPwd);
            System.out.printf("  %-10s : %s%n", "harvest", harvestPwd);
            System.out.printf("  %-10s : %s%n", "finance", financePwd);
            for (java.util.Map.Entry<String, String> entry : pwdMap.entrySet()) {
                System.out.printf("  %-10s : %s%n", entry.getKey(), entry.getValue());
            }
            System.out.println();
            System.out.println("⚠ 用户首次登录后建议立即修改密码。");

        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private static void updatePassword(Connection conn, String account, String password) throws Exception {
        String hash = SecurityUtils.encryptPassword(password);
        String sql = "UPDATE xm_sys_user SET password = ? WHERE account = ?";

        try (PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, hash);
            stmt.setString(2, account);
            int affected = stmt.executeUpdate();
            System.out.printf("账号: %-10s  密码: %-12s  →  更新 %d 条记录%n", account, password, affected);
        }
    }
}
