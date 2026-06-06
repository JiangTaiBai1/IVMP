package com.common;

import java.lang.annotation.*;

/**
 * 自定义操作日志注解（XM 系统）
 *
 * @author HanderHuo
 */
@Target({ ElementType.PARAMETER, ElementType.METHOD })
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface XmLog {
    /**
     * 模块名称
     */
    String moduleName() default "";

    /**
     * 操作类型（INSERT, UPDATE, DELETE, EXPORT, OTHER 等）
     */
    BusinessType businessType() default BusinessType.OTHER;

    /**
     * 操作内容描述（支持占位符，例如 "删除用户 {0}"）
     */
    String content() default "";

    /**
     * 是否记录请求参数
     */
    boolean isSaveRequestData() default true;

    /**
     * 是否记录响应数据
     */
    boolean isSaveResponseData() default true;
}