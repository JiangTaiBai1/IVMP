package com.utils;

import org.yaml.snakeyaml.Yaml;

import java.io.InputStream;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * YAML 配置文件加载器（供独立运维脚本使用）
 * <p>
 * 设计原则：<br>
 * 1. 敏感数据只存在于 application.yml 中，Java 代码不硬编码任何密码/URL<br>
 * 2. 环境变量优先覆盖 yml 中的值（生产部署安全）<br>
 * 3. 工具类可通过此加载器获取与 Spring Boot 完全一致的配置
 * </p>
 *
 * <p>用法：
 * <pre>
 *   String url = YamlConfigLoader.get("spring.datasource.url");
 *   String pwd = YamlConfigLoader.get("spring.datasource.password");
 * </pre>
 * </p>
 */
public class YamlConfigLoader {

    private static final Map<String, Object> CONFIG;

    static {
        Map<String, Object> loaded = new LinkedHashMap<>();
        try (InputStream is = YamlConfigLoader.class.getClassLoader()
                .getResourceAsStream("application.yml")) {
            if (is != null) {
                Yaml yaml = new Yaml();
                Object obj = yaml.load(is);
                if (obj instanceof Map) {
                    flattenMap("", (Map<?, ?>) obj, loaded);
                }
            }
        } catch (Exception e) {
            System.err.println("[WARN] 无法加载 application.yml: " + e.getMessage());
        }
        CONFIG = loaded;
    }

    /**
     * 递归展平嵌套 YAML 为 dot-notation 键值对
     * 例如 spring.datasource.url → value
     */
    @SuppressWarnings("unchecked")
    private static void flattenMap(String prefix, Map<?, ?> map, Map<String, Object> result) {
        for (Map.Entry<?, ?> entry : map.entrySet()) {
            String key = prefix.isEmpty()
                    ? String.valueOf(entry.getKey())
                    : prefix + "." + entry.getKey();
            Object value = entry.getValue();
            if (value instanceof Map) {
                flattenMap(key, (Map<?, ?>) value, result);
            } else {
                result.put(key, value);
            }
        }
    }

    /**
     * 获取配置值，优先级：环境变量 > application.yml
     * <p>
     * 例如 key = "spring.datasource.password"：<br>
     * 1. 先查环境变量 SPRING_DATASOURCE_PASSWORD（Spring Boot 标准映射）<br>
     * 2. 再查 yml 中的 spring.datasource.password<br>
     * 3. 都没有则返回 null
     * </p>
     *
     * @param key dot-notation 配置键（如 spring.datasource.url）
     * @return 配置值，未找到返回 null
     */
    public static String get(String key) {
        // 1. 环境变量优先（Spring Boot 约定：点 → 下划线，全大写）
        String envKey = key.replace('.', '_').toUpperCase();
        String envVal = System.getenv(envKey);
        if (envVal != null && !envVal.isEmpty()) {
            return envVal;
        }

        // 2. 从 yml 读取
        Object val = CONFIG.get(key);
        return val != null ? String.valueOf(val) : null;
    }

    /**
     * 获取配置值，支持默认值
     *
     * @param key          dot-notation 配置键
     * @param defaultValue 未找到时的默认值
     * @return 配置值或默认值
     */
    public static String get(String key, String defaultValue) {
        String val = get(key);
        return (val != null && !val.isEmpty()) ? val : defaultValue;
    }

    /**
     * 获取配置值，未找到时抛出异常（用于必须配置的敏感数据）
     *
     * @param key dot-notation 配置键
     * @return 配置值
     * @throws IllegalStateException 配置未找到
     */
    public static String getRequired(String key) {
        String val = get(key);
        if (val == null || val.isEmpty()) {
            throw new IllegalStateException(
                    "[配置缺失] 未找到必需配置 '" + key + "'。\n"
                    + "请在 application.yml 中配置，或设置环境变量 " + key.replace('.', '_').toUpperCase());
        }
        return val;
    }
}
