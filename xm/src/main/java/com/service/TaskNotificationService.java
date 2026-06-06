package com.service;

import com.domain.vo.TaskNotificationVo;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;

@Service
public class TaskNotificationService {

    private static final Logger log = LoggerFactory.getLogger(TaskNotificationService.class);

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private ObjectMapper objectMapper;

    public void notifyTaskAssigned(TaskNotificationVo notification) {
        try {
            String topic = "/topic/task/" + notification.getAssignUserId();
            messagingTemplate.convertAndSend(topic, notification);
            log.info("任务分配通知已推送: 用户={}, 任务ID={}", notification.getAssignUserId(), notification.getTaskId());
        } catch (Exception e) {
            log.error("推送任务通知失败: {}", e.getMessage(), e);
        }
    }
    
    public void notifyInventoryWarning(TaskNotificationVo notification) {
        try {
            notification.setNotificationType("inventory_warning");
            String topic = "/topic/inventory/" + notification.getAssignUserId();
            messagingTemplate.convertAndSend(topic, notification);
            log.info("库存预警通知已推送: 用户={}, 水果={}, 当前库存={}, 安全库存={}", 
                notification.getAssignUserId(), 
                notification.getFruitName(),
                notification.getCurrentQuantity(),
                notification.getSafeStock());
        } catch (Exception e) {
            log.error("推送库存预警失败: {}", e.getMessage(), e);
        }
    }
    
    public void notifyInventoryWarningToAllUsers(TaskNotificationVo notification) {
        try {
            notification.setNotificationType("inventory_warning");
            String topic = "/topic/inventory/all";
            messagingTemplate.convertAndSend(topic, notification);
            log.info("库存预警通知已推送到全员主题: 水果={}, 当前库存={}, 安全库存={}", 
                notification.getFruitName(),
                notification.getCurrentQuantity(),
                notification.getSafeStock());
        } catch (Exception e) {
            log.error("推送库存预警失败: {}", e.getMessage(), e);
        }
    }
    
    public void notifyTaskTimeoutReminder(TaskNotificationVo notification) {
        try {
            notification.setNotificationType("timeout_reminder");
            notification.setNotifyType("reminder");
            
            // 发送给任务负责人
            if (notification.getAssignUserId() != null) {
                String topic = "/topic/task/" + notification.getAssignUserId();
                messagingTemplate.convertAndSend(topic, notification);
                log.info("任务超时提醒已推送: 用户={}, 任务ID={}", notification.getAssignUserId(), notification.getTaskId());
            }
            
            // 抄送给厂长
            if (notification.getDirectorId() != null) {
                String directorTopic = "/topic/task/" + notification.getDirectorId();
                messagingTemplate.convertAndSend(directorTopic, notification);
                log.info("任务超时提醒已抄送厂长: 厂长ID={}, 任务ID={}", notification.getDirectorId(), notification.getTaskId());
            }
        } catch (Exception e) {
            log.error("推送任务超时提醒失败: {}", e.getMessage(), e);
        }
    }
    
    public void notifyTaskOverdue(TaskNotificationVo notification) {
        try {
            notification.setNotificationType("task_overdue");
            notification.setNotifyType("overdue");
            
            // 升级通知到厂长（强制闭环）
            if (notification.getDirectorId() != null) {
                String directorTopic = "/topic/task/" + notification.getDirectorId();
                messagingTemplate.convertAndSend(directorTopic, notification);
                log.info("任务逾期已通知厂长: 厂长ID={}, 任务ID={}", notification.getDirectorId(), notification.getTaskId());
            }
            
            // 同时通知任务负责人
            if (notification.getAssignUserId() != null) {
                String userTopic = "/topic/task/" + notification.getAssignUserId();
                messagingTemplate.convertAndSend(userTopic, notification);
            }
        } catch (Exception e) {
            log.error("推送任务逾期通知失败: {}", e.getMessage(), e);
        }
    }
    
    public void notifyDroneException(TaskNotificationVo notification) {
        try {
            notification.setNotificationType("drone_exception");
            notification.setNotifyType("exception");
            
            // 发送给指定用户
            if (notification.getAssignUserId() != null) {
                String topic = "/topic/task/" + notification.getAssignUserId();
                messagingTemplate.convertAndSend(topic, notification);
                log.info("无人机异常通知已推送: 用户={}, 任务ID={}", notification.getAssignUserId(), notification.getTaskId());
            }
            
            // 抄送给厂长
            if (notification.getDirectorId() != null) {
                String directorTopic = "/topic/task/" + notification.getDirectorId();
                messagingTemplate.convertAndSend(directorTopic, notification);
                log.info("无人机异常通知已抄送厂长: 厂长ID={}, 任务ID={}", notification.getDirectorId(), notification.getTaskId());
            }
        } catch (Exception e) {
            log.error("推送无人机异常通知失败: {}", e.getMessage(), e);
        }
    }
    
    public void notifyDroneExceptionToAllDirectors(TaskNotificationVo notification, List<String> directorUserIds) {
        try {
            notification.setNotificationType("drone_exception");
            notification.setNotifyType("exception");
            
            String topic = "/topic/drone/exception";
            messagingTemplate.convertAndSend(topic, notification);
            log.info("无人机异常通知已推送到所有厂长: 任务ID={}", notification.getTaskId());
        } catch (Exception e) {
            log.error("推送无人机异常通知失败: {}", e.getMessage(), e);
        }
    }
}