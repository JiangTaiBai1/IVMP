package com.domain;

import javax.validation.constraints.NotBlank;

public class XmLoginRequest {
    @NotBlank(message = "账号不能为空")
    private String account;
    @NotBlank(message = "密码不能为空")
    private String password;

    public @NotBlank(message = "账号不能为空") String getAccount() {
        return account;
    }

    public @NotBlank(message = "密码不能为空") String getPassword() {
        return password;
    }

    public void setAccount(@NotBlank(message = "账号不能为空") String account) {
        this.account = account;
    }

    public void setPassword(@NotBlank(message = "密码不能为空") String password) {
        this.password = password;
    }
}

