package com.controller;

import com.common.AjaxResult;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import org.springframework.security.access.prepost.PreAuthorize;

/**
 * 语音助手控制器
 * 提供语音指令解析和执行接口
 */
@RestController
@RequestMapping("/api/voice")
@CrossOrigin
public class VoiceCommandController {

    /**
     * 解析语音指令
     * 前端传入识别的文本，后端解析为结构化指令
     */
    @PreAuthorize("isAuthenticated()")
    @PostMapping("/parse")
    public AjaxResult parseCommand(@RequestBody VoiceParseRequest request) {
        try {
            String text = request.getText();
            
            // TODO: 可以接入自然语言处理服务（如DeepSeek、ChatGPT等）
            // 这里提供简单的关键词匹配示例
            
            VoiceCommandResponse response = new VoiceCommandResponse();
            
            // 意图识别
            if (text.contains("查看") || text.contains("看看") || text.contains("显示")) {
                response.setIntent("query");
                
                if (text.contains("任务")) {
                    response.setAction("listTasks");
                    Map<String, Object> params = new HashMap<>();
                    params.put("status", "进行中");
                    response.setParams(params);
                } else if (text.contains("订单")) {
                    response.setAction("listOrders");
                    response.setParams(new HashMap<>());
                } else if (text.contains("设备")) {
                    response.setAction("listEquipment");
                    response.setParams(new HashMap<>());
                }
                
            } else if (text.contains("创建") || text.contains("新建") || text.contains("添加")) {
                response.setIntent("create");
                response.setNeedConfirm(true);
                response.setConfirmText("确定要创建吗？");
                
                if (text.contains("订单")) {
                    response.setAction("createOrder");
                } else if (text.contains("任务")) {
                    response.setAction("createTask");
                }
                
            } else if (text.contains("修改") || text.contains("更新")) {
                response.setIntent("update");
                response.setNeedConfirm(true);
                response.setConfirmText("确定要修改吗？");
                
                if (text.contains("任务")) {
                    response.setAction("updateTaskStatus");
                } else if (text.contains("订单")) {
                    response.setAction("updateOrder");
                }
                
            } else if (text.contains("删除")) {
                response.setIntent("delete");
                response.setNeedConfirm(true);
                response.setConfirmText("删除操作不可恢复，确定要删除吗？");
                
                if (text.contains("订单")) {
                    response.setAction("deleteOrder");
                } else if (text.contains("任务")) {
                    response.setAction("deleteTask");
                }
                
            } else if (text.contains("打开") || text.contains("进入") || text.contains("跳转")) {
                response.setIntent("navigate");
                
                if (text.contains("订单")) {
                    response.setAction("navigateToOrders");
                } else if (text.contains("任务")) {
                    response.setAction("navigateToTasks");
                } else if (text.contains("首页")) {
                    response.setAction("navigateToHome");
                }
                
            } else {
                response.setIntent("unknown");
                response.setAction("unknown");
            }
            
            return AjaxResult.success(response);
            
        } catch (Exception e) {
            return AjaxResult.error("指令解析失败: " + e.getMessage());
        }
    }

    /**
     * 执行语音指令
     * 前端传入解析后的指令，后端执行并返回结果
     */
    @PreAuthorize("isAuthenticated()")
    @PostMapping("/execute")
    public AjaxResult executeCommand(@RequestBody VoiceExecuteRequest request) {
        try {
            String action = request.getAction();
            Map<String, Object> params = request.getParams();
            String userId = request.getUserId();
            
            // 权限检查
            // TODO: 实现权限验证逻辑
            
            // 根据action执行对应操作
            Object result = null;
            String message = "";
            
            switch (action) {
                case "listTasks":
                    // TODO: 调用任务服务查询
                    message = "已查询到任务列表";
                    break;
                    
                case "listOrders":
                    // TODO: 调用订单服务查询
                    message = "已查询到订单列表";
                    break;
                    
                case "listEquipment":
                    // TODO: 调用设备服务查询
                    message = "已查询到设备列表";
                    break;
                    
                case "createOrder":
                    // TODO: 调用订单服务创建
                    message = "订单创建成功";
                    break;
                    
                case "createTask":
                    // TODO: 调用任务服务创建
                    message = "任务创建成功";
                    break;
                    
                case "updateTaskStatus":
                    // TODO: 调用任务服务更新
                    message = "任务状态更新成功";
                    break;
                    
                case "updateOrder":
                    // TODO: 调用订单服务更新
                    message = "订单更新成功";
                    break;
                    
                case "deleteOrder":
                    // TODO: 调用订单服务删除
                    message = "订单删除成功";
                    break;
                    
                case "deleteTask":
                    // TODO: 调用任务服务删除
                    message = "任务删除成功";
                    break;
                    
                default:
                    return AjaxResult.error("不支持的操作: " + action);
            }
            
            return AjaxResult.success(message, result);
            
        } catch (Exception e) {
            return AjaxResult.error("指令执行失败: " + e.getMessage());
        }
    }
    
    /**
     * 语音解析请求
     */
    public static class VoiceParseRequest {
        private String text;
        private Map<String, Object> context;
        
        // Getters and Setters
        public String getText() {
            return text;
        }
        
        public void setText(String text) {
            this.text = text;
        }
        
        public Map<String, Object> getContext() {
            return context;
        }
        
        public void setContext(Map<String, Object> context) {
            this.context = context;
        }
    }
    
    /**
     * 语音指令响应
     */
    public static class VoiceCommandResponse {
        private String intent;
        private String action;
        private Map<String, Object> params;
        private List<Entity> entities;
        private boolean needConfirm;
        private String confirmText;
        
        public VoiceCommandResponse() {
            this.params = new HashMap<>();
            this.entities = new ArrayList<>();
            this.needConfirm = false;
        }
        
        // Getters and Setters
        public String getIntent() {
            return intent;
        }
        
        public void setIntent(String intent) {
            this.intent = intent;
        }
        
        public String getAction() {
            return action;
        }
        
        public void setAction(String action) {
            this.action = action;
        }
        
        public Map<String, Object> getParams() {
            return params;
        }
        
        public void setParams(Map<String, Object> params) {
            this.params = params;
        }
        
        public List<Entity> getEntities() {
            return entities;
        }
        
        public void setEntities(List<Entity> entities) {
            this.entities = entities;
        }
        
        public boolean isNeedConfirm() {
            return needConfirm;
        }
        
        public void setNeedConfirm(boolean needConfirm) {
            this.needConfirm = needConfirm;
        }
        
        public String getConfirmText() {
            return confirmText;
        }
        
        public void setConfirmText(String confirmText) {
            this.confirmText = confirmText;
        }
    }
    
    /**
     * 实体
     */
    public static class Entity {
        private String type;
        private Object value;
        private double confidence;
        
        // Getters and Setters
        public String getType() {
            return type;
        }
        
        public void setType(String type) {
            this.type = type;
        }
        
        public Object getValue() {
            return value;
        }
        
        public void setValue(Object value) {
            this.value = value;
        }
        
        public double getConfidence() {
            return confidence;
        }
        
        public void setConfidence(double confidence) {
            this.confidence = confidence;
        }
    }
    
    /**
     * 语音执行请求
     */
    public static class VoiceExecuteRequest {
        private String action;
        private Map<String, Object> params;
        private String userId;
        private String sessionId;
        private boolean confirmed;
        
        // Getters and Setters
        public String getAction() {
            return action;
        }
        
        public void setAction(String action) {
            this.action = action;
        }
        
        public Map<String, Object> getParams() {
            return params;
        }
        
        public void setParams(Map<String, Object> params) {
            this.params = params;
        }
        
        public String getUserId() {
            return userId;
        }
        
        public void setUserId(String userId) {
            this.userId = userId;
        }
        
        public String getSessionId() {
            return sessionId;
        }
        
        public void setSessionId(String sessionId) {
            this.sessionId = sessionId;
        }
        
        public boolean isConfirmed() {
            return confirmed;
        }
        
        public void setConfirmed(boolean confirmed) {
            this.confirmed = confirmed;
        }
    }
}

