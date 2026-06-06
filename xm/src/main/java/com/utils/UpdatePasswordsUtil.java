package com.utils;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;

public class UpdatePasswordsUtil {

    private static final String DB_URL = "jdbc:mysql://localhost:3308/mydb2?useSSL=false&serverTimezone=Asia/Shanghai&characterEncoding=utf8";
    private static final String DB_USER = "root";
    private static final String DB_PASSWORD = "123456";

    public static void main(String[] args) {
        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD)) {
            System.out.println("========== 开始更新用户密码 ==========");

            updatePassword(conn, "admin", "admin123");
            updatePassword(conn, "harvest", "harvest123");
            updatePassword(conn, "finance", "finance123");

            updatePassword(conn, "h101", "123456");
            updatePassword(conn, "h102", "123456");
            updatePassword(conn, "h103", "123456");
            updatePassword(conn, "h104", "123456");

            updatePassword(conn, "d101", "123456");
            updatePassword(conn, "d102", "123456");

            updatePassword(conn, "s101", "123456");
            updatePassword(conn, "s102", "123456");

            updatePassword(conn, "p101", "123456");
            updatePassword(conn, "p102", "123456");

            updatePassword(conn, "t101", "123456");
            updatePassword(conn, "t102", "123456");

            updatePassword(conn, "v101", "123456");
            updatePassword(conn, "v102", "123456");

            System.out.println("========== 密码更新完成 ==========");
            System.out.println();
            System.out.println("可用账号:");
            System.out.println("  admin / admin123");
            System.out.println("  harvest / harvest123");
            System.out.println("  finance / finance123");
            System.out.println("  h101/h102/h103/h104 / 123456");
            System.out.println("  d101/d102 / 123456");
            System.out.println("  s101/s102 / 123456");
            System.out.println("  p101/p102 / 123456");
            System.out.println("  t101/t102 / 123456");
            System.out.println("  v101/v102 / 123456");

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
