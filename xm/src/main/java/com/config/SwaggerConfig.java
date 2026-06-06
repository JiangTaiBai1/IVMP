package com.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("果蔬产销系统 API")
                        .version("1.0")
                        .description("果蔬产销系统后端API接口文档")
                        .contact(new Contact()
                                .name("XM Team")
                                .email("xm@example.com")));
    }
}