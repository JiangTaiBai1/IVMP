package com.utils;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

public class QueryUsersUtil {

    private static final String DB_URL = "jdbc:mysql://localhost:3308/mydb2?useSSL=false&serverTimezone=Asia/Shanghai&characterEncoding=utf8";
    private static final String DB_USER = "root";
    private static final String DB_PASSWORD = "123456";

    public static void main(String[] args) {
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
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