package com.utils;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

/**
 * 角色-权限查询工具（一次性运维脚本）
 * <p>
 * 数据库凭据统一从 application.yml 读取（Spring Boot 标准配置）。
 * 生产部署时可通过环境变量覆盖：
 *   SPRING_DATASOURCE_URL / SPRING_DATASOURCE_USERNAME / SPRING_DATASOURCE_PASSWORD
 * </p>
 */
public class QueryPermissionsUtil {

    public static void main(String[] args) {
        String dbUrl = YamlConfigLoader.getRequired("spring.datasource.url");
        String dbUser = YamlConfigLoader.getRequired("spring.datasource.username");
        String dbPassword = YamlConfigLoader.getRequired("spring.datasource.password");

        try (Connection conn = DriverManager.getConnection(dbUrl, dbUser, dbPassword)) {
            System.out.println("========== 角色-权限映射表 ==========");
            Statement stmt = conn.createStatement();
            ResultSet rs = stmt.executeQuery(
                "SELECT rp.role_id, rp.perm_id, p.perm_code, p.perm_name " +
                "FROM xm_sys_role_permission rp " +
                "LEFT JOIN xm_sys_permission p ON rp.perm_id = p.perm_id " +
                "ORDER BY rp.role_id, rp.perm_id"
            );
            
            System.out.printf("%-15s %-20s %-25s %s%n", "角色ID", "权限ID", "权限码", "权限名称");
            System.out.println("=" .repeat(100));
            while (rs.next()) {
                System.out.printf("%-15s %-20s %-25s %s%n", 
                    rs.getString("role_id"), 
                    rs.getString("perm_id"),
                    rs.getString("perm_code"),
                    rs.getString("perm_name"));
            }
            System.out.println();
            
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}