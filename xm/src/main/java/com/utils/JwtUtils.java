package com.utils;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
@ConfigurationProperties(prefix = "jwt")
public class JwtUtils {

    private String secret;
    private long expire = 604800;

    public JwtUtils() {
        String envSecret = System.getenv("JWT_SECRET");
        this.secret = (envSecret != null && !envSecret.isEmpty())
                ? envSecret
                : System.getProperty("jwt.secret", "CHANGE_ME_BEFORE_PRODUCTION");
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