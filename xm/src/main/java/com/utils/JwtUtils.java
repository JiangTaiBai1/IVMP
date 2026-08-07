package com.utils;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import javax.annotation.PostConstruct;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
@ConfigurationProperties(prefix = "jwt")
public class JwtUtils {

    private String secret;
    private long expire = 604800;

    /**
     * 启动时校验 JWT 密钥必须已配置，防止运行时才发现缺失
     */
    @PostConstruct
    public void validateConfig() {
        if (secret == null || secret.trim().isEmpty()) {
            throw new IllegalStateException(
                "[配置缺失] jwt.secret 未配置！请在 application.yml 中设置，"
                + "或通过环境变量 JWT_SECRET 提供。\n"
                + "示例：export JWT_SECRET=$(openssl rand -hex 32)");
        }
        if (secret.length() < 32) {
            throw new IllegalStateException(
                "[安全风险] jwt.secret 长度不足 32 字符，不满足 HS256 最佳实践。"
                + "建议使用 64 字符的随机十六进制字符串（openssl rand -hex 32）。");
        }
    }

    public String createToken(String userId, String account, String roleId) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", userId);
        claims.put("account", account);
        claims.put("roleId", roleId);
        return createToken(claims);
    }

    public String createToken(Map<String, Object> claims) {
        return Jwts.builder()
                .setClaims(claims)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expire * 1000))
                .signWith(SignatureAlgorithm.HS256, secret)
                .compact();
    }

    public Claims parseToken(String token) {
        return Jwts.parser()
                .setSigningKey(secret)
                .parseClaimsJws(token)
                .getBody();
    }

    public String getUserId(String token) { return parseToken(token).get("userId", String.class); }
    public String getAccount(String token) { return parseToken(token).get("account", String.class); }
    public String getRoleId(String token) { return parseToken(token).get("roleId", String.class); }

    public boolean isTokenExpired(String token) {
        try {
            Date expiration = parseToken(token).getExpiration();
            return expiration.before(new Date());
        } catch (Exception e) { return true; }
    }

    public boolean validateToken(String token) {
        try { parseToken(token); return !isTokenExpired(token); }
        catch (Exception e) { return false; }
    }

    public String getSecret() { return secret; }
    public void setSecret(String secret) { this.secret = secret; }
    public long getExpire() { return expire; }
    public void setExpire(long expire) { this.expire = expire; }
}