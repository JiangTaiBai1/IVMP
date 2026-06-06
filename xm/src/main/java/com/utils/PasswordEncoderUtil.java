package com.utils;

import com.utils.SecurityUtils;

/**
 * BCrypt 密码哈希生成工具
 * 运行 main 方法，复制输出结果到数据库或种子SQL中
 */
public class PasswordEncoderUtil {

    public static void main(String[] args) {
        // 按需修改下面的密码列表
        String[][] accounts = {
                { "admin", "admin123" },
                { "harvest", "harvest123" },
                { "finance", "finance123" },
                { "h101", "123456" },
                { "h102", "123456" },
                { "h103", "123456" },
                { "h104", "123456" },
                { "d101", "123456" },
                { "d102", "123456" },
                { "s101", "123456" },
                { "s102", "123456" },
                { "p101", "123456" },
                { "p102", "123456" },
                { "t101", "123456" },
                { "t102", "123456" },
                { "v101", "123456" },
                { "v102", "123456" },
        };

        System.out.println("========== BCrypt 密码哈希 ==========");
        System.out.println();
        for (String[] acc : accounts) {
            String hash = SecurityUtils.encryptPassword(acc[1]);
            System.out.printf("账号: %-10s  密码: %-12s  →  BCrypt: %s%n",
                    acc[0], acc[1], hash);
        }
        System.out.println();
        System.out.println("======================================");
        System.out.println();
        System.out.println("SQL UPDATE 示例（替换 admin 的密码）：");
        String adminHash = SecurityUtils.encryptPassword("admin123");
        System.out.printf("UPDATE xm_sys_user SET password = '%s' WHERE account = 'admin';%n", adminHash);
    }
}
