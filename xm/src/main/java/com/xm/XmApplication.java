package com.xm;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = {"com.xm", "com.controller", "com.service", "com.config", "com.utils", "com.aspect", "com.common"}) // 指定需要扫描的包
@MapperScan("com.mapper")
public class XmApplication {
    public static void main(String[] args) {
        SpringApplication.run(XmApplication.class, args);
    }
}