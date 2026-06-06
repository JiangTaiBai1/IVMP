package com.config;

import com.domain.XmLoginResponse;
import com.service.IXmSysRolePermissionService;
import com.utils.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private com.utils.JwtUtils jwtUtils;

    @Autowired
    private IXmSysRolePermissionService rolePermissionService;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String uri = request.getRequestURI();
        
        // 排除 WebSocket 相关的请求
        if (uri.contains("/ws") || uri.contains("/websocket") || uri.contains("/sockjs")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = getTokenFromRequest(request);

        if (token != null && jwtUtils.validateToken(token)) {
            String userId = jwtUtils.getUserId(token);
            String account = jwtUtils.getAccount(token);
            String roleId = jwtUtils.getRoleId(token);

            List<String> permissions = rolePermissionService.selectPermissionsByRoleId(roleId);

            List<SimpleGrantedAuthority> authorities = new ArrayList<>();
            authorities.add(new SimpleGrantedAuthority("ROLE_" + roleId));
            for (String perm : permissions) {
                authorities.add(new SimpleGrantedAuthority(perm));
            }

            XmLoginResponse loginUser = new XmLoginResponse();
            loginUser.setUserId(userId);
            loginUser.setAccount(account);
            loginUser.setRoleId(roleId);
            loginUser.setPermissions(permissions);

            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            loginUser,
                            null,
                            authorities
                    );

            SecurityContextHolder.getContext().setAuthentication(authentication);
        }

        filterChain.doFilter(request, response);
    }

    private String getTokenFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}