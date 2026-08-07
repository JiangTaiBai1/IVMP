package com.utils;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/**
 * ⚠ 已废弃：SHA-256 无盐哈希不安全，请使用 {@link SecurityUtils#encryptPassword(String)} (BCrypt)。
 * 当前项目中已无任何地方调用此类，保留仅为编译兼容，将在后续版本删除。
 *
 * @deprecated 使用 {@link SecurityUtils#encryptPassword(String)} 替代
 */
@Deprecated
public class Sha256Utils {

    /**
     * @deprecated 不安全，请使用 {@link SecurityUtils#encryptPassword(String)} (BCrypt)
     */
    @Deprecated
    public static String encrypt(String password) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(password.getBytes(StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA256 algorithm not found", e);
        }
    }
}
