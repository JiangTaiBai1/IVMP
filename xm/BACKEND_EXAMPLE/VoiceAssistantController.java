package com.controller;

import com.common.BaseController;
import com.common.Result;
import com.service.VoiceAssistantService;
import com.domain.voice.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * 语音助手控制器
 * 提供语音指令解析和执行接口
 */
@RestController
@RequestMapping("/api/voice")
@CrossOrigin(origins = "*")
public class VoiceAssistantController extends BaseController {

    @Autowired
    private VoiceAssistantService voiceAssistantService;

    /**
     * 解析语音指令
     * 
     * @param request 包含语音识别文本和上下文的请求
     * @return 解析后的指令信息
     */
    @PostMapping("/parse")
    public Result<?> parseCommand(@RequestBody VoiceParseRequest request) {
        try {
            logger.info("[VoiceAssistant] 解析指令: {}", request.getText());
            
            // 调用服务层解析指令
            VoiceParseResponse response = voiceAssistantService.parseCommand(
                request.getText(),
                request.getContext()
            );
            
            return success(response);
        } catch (Exception e) {
            logger.error("[VoiceAssistant] 解析指令失败", e);
            return error("指令解析失败: " + e.getMessage());
        }
    }

    /**
     * 执行语音指令
     * 
     * @param request 包含指令和参数的执行请求
     * @return 执行结果
     */
    @PostMapping("/execute")
    public Result<?> executeCommand(@RequestBody VoiceExecuteRequest request) {
        try {
            logger.info("[VoiceAssistant] 执行指令: {}, 参数: {}", 
                request.getAction(), request.getParams());
            
            // 权限检查
            String userId = request.getUserId();
            if (userId == null || userId.isEmpty()) {
                return error("未登录用户无法执行指令");
            }
            
            // 调用服务层执行指令
            Object result = voiceAssistantService.executeCommand(
                request.getAction(),
                request.getParams(),
                userId,
                request.getConfirmed()
            );
            
            return success(result, "指令执行成功");
        } catch (SecurityException e) {
            logger.error("[VoiceAssistant] 权限不足", e);
            return error("权限不足: " + e.getMessage());
        } catch (IllegalArgumentException e) {
            logger.error("[VoiceAssistant] 参数错误", e);
            return error("参数错误: " + e.getMessage());
        } catch (Exception e) {
            logger.error("[VoiceAssistant] 执行指令失败", e);
            return error("指令执行失败: " + e.getMessage());
        }
    }

    /**
     * 获取指令帮助信息
     * 
     * @return 所有可用指令列表
     */
    @GetMapping("/help")
    public Result<?> getHelp() {
        try {
            Map<String, Object> help = voiceAssistantService.getCommandHelp();
            return success(help);
        } catch (Exception e) {
            logger.error("[VoiceAssistant] 获取帮助信息失败", e);
            return error("获取帮助信息失败");
        }
    }

    /**
     * 获取指令历史记录
     * 
     * @param userId 用户ID
     * @param limit 返回数量限制
     * @return 历史记录列表
     */
    @GetMapping("/history")
    public Result<?> getHistory(
            @RequestParam String userId,
            @RequestParam(defaultValue = "20") Integer limit
    ) {
        try {
            logger.info("[VoiceAssistant] 查询历史记录: userId={}, limit={}", userId, limit);
            
            var history = voiceAssistantService.getCommandHistory(userId, limit);
            return success(history);
        } catch (Exception e) {
            logger.error("[VoiceAssistant] 查询历史记录失败", e);
            return error("查询历史记录失败");
        }
    }

    /**
     * 清空指令历史
     * 
     * @param userId 用户ID
     * @return 操作结果
     */
    @DeleteMapping("/history")
    public Result<?> clearHistory(@RequestParam String userId) {
        try {
            voiceAssistantService.clearHistory(userId);
            return success("历史记录已清空");
        } catch (Exception e) {
            logger.error("[VoiceAssistant] 清空历史记录失败", e);
            return error("清空历史记录失败");
        }
    }

    /**
     * 获取语音助手统计信息
     * 
     * @param userId 用户ID
     * @return 统计数据
     */
    @GetMapping("/stats")
    public Result<?> getStats(@RequestParam String userId) {
        try {
            Map<String, Object> stats = voiceAssistantService.getStats(userId);
            return success(stats);
        } catch (Exception e) {
            logger.error("[VoiceAssistant] 获取统计信息失败", e);
            return error("获取统计信息失败");
        }
    }

    /**
     * 测试接口 - 检查语音助手可用性
     * 
     * @return 可用性状态
     */
    @GetMapping("/ping")
    public Result<?> ping() {
        Map<String, Object> status = new HashMap<>();
        status.put("status", "ok");
        status.put("timestamp", System.currentTimeMillis());
        status.put("service", "voice-assistant");
        status.put("version", "1.0.0");
        return success(status);
    }
}
