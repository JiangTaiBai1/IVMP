package com.domain;

import java.util.List;  // 导入 List

public class XmLoginResponse {
    private String token;
    private String userId;
    private String userName;
    private String roleId;
    private String account;
    private List<String> permissions;  // 新增权限列表

    // 无参构造器
    public XmLoginResponse() {
    }

    // 全参构造器（需添加 permissions）
    public XmLoginResponse(String token, String userId, String userName, String roleId, String account, List<String> permissions) {
        this.token = token;
        this.userId = userId;
        this.userName = userName;
        this.roleId = roleId;
        this.account = account;
        this.permissions = permissions;
    }

    // Getter 和 Setter
    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getRoleId() {
        return roleId;
    }

    public void setRoleId(String roleId) {
        this.roleId = roleId;
    }

    public String getAccount() {
        return account;
    }

    public void setAccount(String account) {
        this.account = account;
    }

    public List<String> getPermissions() {
        return permissions;
    }

    public void setPermissions(List<String> permissions) {
        this.permissions = permissions;
    }

    // Builder 模式
    public static class Builder {
        private String token;
        private String userId;
        private String userName;
        private String roleId;
        private String account;
        private List<String> permissions;  // 新增

        public Builder token(String token) {
            this.token = token;
            return this;
        }

        public Builder userId(String userId) {
            this.userId = userId;
            return this;
        }

        public Builder userName(String userName) {
            this.userName = userName;
            return this;
        }

        public Builder roleId(String roleId) {
            this.roleId = roleId;
            return this;
        }

        public Builder account(String account) {
            this.account = account;
            return this;
        }

        public Builder permissions(List<String> permissions) {  // 新增
            this.permissions = permissions;
            return this;
        }

        public XmLoginResponse build() {
            return new XmLoginResponse(token, userId, userName, roleId, account, permissions);
        }
    }

    public static Builder builder() {
        return new Builder();
    }
}