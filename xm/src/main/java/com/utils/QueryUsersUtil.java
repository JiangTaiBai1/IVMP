package com.utils;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

/**
 * 用户密码格式巡检工具（一次性运维脚本）
 * <p>
 * 数据库凭据统一从 application.yml 读取（Spring Boot 标准配置）。
 * 生产部署时可通过环境变量覆盖：
 *   SPRING_DATASOURCE_URL / SPRING_DATASOURCE_USERNAME / SPRING_DATASOURCE_PASSWORD
 * </p>
 */
public class QueryUsersUtil {

    public static void main(String[] args) {
        String dbUrl = YamlConfigLoader.getRequired("spring.datasource.url");
        String dbUser = YamlConfigLoader.getRequired("spring.datasource.username");
        String dbPassword = YamlConfigLoader.getRequired("spring.datasource.password");

        try (Connection conn = DriverManager.getConnection(dbUrl, dbUser, dbPassword)) {
            System.out.println("========== 数据库中的用户列表 ==========");
            System.out.println();

            String sql = "SELECT account, user_name, role_id, user_status, password FROM xm_sys_user ORDER BY role_id, account";
            Statement stmt = conn.createStatement();
            ResultSet rs = stmt.executeQuery(sql);

            System.out.printf("%-12s %-20s %-15s %-10s%n", "账号", "用户名", "角色", "状态");
            System.out.println("------------------------------------------------------------------------");

            while (rs.next()) {
                String account = rs.getString("account");
                String userName = rs.getString("user_name");
                String roleId = rs.getString("role_id");
                String status = rs.getString("user_status");
                String password = rs.getString("password");

                System.out.printf("%-12s %-20s %-15s %-10s%n", account, userName, roleId, status);

                // 检查密码格式
                if (password != null && password.startsWith("$2a$")) {
                    System.out.println("    密码格式: BCrypt (正确)");
                } else if (password != null && password.startsWith("$10$")) {
                    System.out.println("    密码格式: 错误 (缺少 $2a 前缀)");
                } else {
                    System.out.println("    密码格式: 未知");
                }
            }

            System.out.println();
            System.out.println("========== 查询完成 ==========");

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}