package com.controller;

import com.common.AjaxResult;
import com.service.SyncService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * 弱网同步控制器
 * 接收鸿蒙端 / PC端 的离线操作队列，批量处理并返回每一条结果
 */
@RestController
@RequestMapping("/xm/sync")
public class SyncController
{
    private static final Logger logger = LoggerFactory.getLogger(SyncController.class);

    @Autowired
    private SyncService syncService;

    /**
     * 批量同步操作
     * 
     * 请求体格式:
     * {
     *   "operations": [
     *     {
     *       "clientOpId": "uuid",
     *       "type": "handover_scan",
     *       "payload": { "boxCode": "...", ... },
     *       "clientTimestamp": 1234567890,
     *       "retryCount": 0
     *     }
     *   ]
     * }
     */
    @PreAuthorize("isAuthenticated()")
    @PostMapping("/operations")
    public AjaxResult syncOperations(@RequestBody Map<String, Object> request)
    {
        logger.info("收到批量同步请求，操作数: {}",
            request.get("operations") instanceof List ? ((List<?>) request.get("operations")).size() : 0);

        try {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> operations = (List<Map<String, Object>>) request.get("operations");
            if (operations == null || operations.isEmpty()) {
                return AjaxResult.success(List.of());
            }

            List<Map<String, Object>> results = syncService.processBatch(operations);
            logger.info("批量同步完成: 总数={}, 成功={}, 冲突={}, 重复={}",
                operations.size(),
                results.stream().filter(r -> "ok".equals(r.get("status"))).count(),
                results.stream().filter(r -> "conflict".equals(r.get("status"))).count(),
                results.stream().filter(r -> "duplicate".equals(r.get("status"))).count());

            return AjaxResult.success(results);
        } catch (Exception e) {
            logger.error("批量同步异常", e);
            return AjaxResult.error("批量同步失败: " + e.getMessage());
        }
    }
}
