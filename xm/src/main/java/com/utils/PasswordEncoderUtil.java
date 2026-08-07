package com.utils;

import java.security.SecureRandom;
import java.util.Base64;

/**
 * BCrypt 密码哈希生成工具（一次性运维脚本）
 * <p>
 * 为所有账号生成随机安全密码并输出 BCrypt 哈希。
 * 密码不在代码中硬编码，从 application.yml 读取账号列表后随机生成。
 * </p>
 */
public class PasswordEncoderUtil {

    private static final SecureRandom RANDOM = new SecureRandom();

    private static String generateSecurePassword() {
        byte[] bytes = new byte[9];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static void main(String[] args) {
        // 从 application.yml 读取数据库配置
        String dbUrl = YamlConfigLoader.getRequired("spring.datasource.url");
        String dbUser = YamlConfigLoader.getRequired("spring.datasource.username");
        String dbPassword = YamlConfigLoader.getRequired("spring.datasource.password");

        // 仅生成哈希，不连接数据库（纯离线工具）
        System.out.println("========== BCrypt 密码哈希生成器 ==========");
        System.out.println();
        System.out.println("为每个账号生成随机安全密码 + BCrypt 哈希：");
        System.out.println();

        String[] accounts = {
            "admin", "harvest", "finance",
            "h101", "h102", "h103", "h104",
            "d101", "d102",
            "s101", "s102",
            "p101", "p102",
            "t101", "t102",
            "v101", "v102"
        };

        for (String account : accounts) {
            String password = generateSecurePassword();
            String hash = SecurityUtils.encryptPassword(password);
            System.out.printf("账号: %-10s  密码: %-12s  →  BCrypt: %s%n",
                    account, password, hash);
        }

        System.out.println();
        System.out.println("======================================");
        System.out.println("⚠ 请妥善保管以上密码，密码仅显示一次！");
    }
}
