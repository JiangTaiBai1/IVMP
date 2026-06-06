package com.utils;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

public class QueryPermissionsUtil {

    private static final String DB_URL = "jdbc:mysql://localhost:3308/mydb2?useSSL=false&serverTimezone=Asia/Shanghai&characterEncoding=utf8";
    private static final String DB_USER = "root";
    private static final String DB_PASSWORD = "123456";

    public static void main(String[] args) {
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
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