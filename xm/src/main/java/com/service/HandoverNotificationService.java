package com.service;

import com.config.HandoverWebSocketServer;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/**
 * 交接通知推送服务
 * 通过 STOMP WebSocket 和 原生 WebSocket 向 PC端 / 鸿蒙端 实时推送交接状态变更和冲突通知
 */
@Service
public class HandoverNotificationService
{
    private static final Logger logger = LoggerFactory.getLogger(HandoverNotificationService.class);
    private static final ObjectMapper objectMapper = new ObjectMapper();

    private static HandoverWebSocketServer webSocketServer;

    public static void setWebSocketServer(HandoverWebSocketServer server) {
        webSocketServer = server;
    }

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    /**
     * 交接单更新广播
     * 同时通过 STOMP 和 原生 WebSocket 推送
     */
    public void notifyHandoverUpdated(String handoverId, int newVersion)
    {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("type", "handover_updated");
            payload.put("handoverId", handoverId);
            payload.put("version", newVersion);
            payload.put("timestamp", System.currentTimeMillis());
            payload.put("source", "server");

            // STOMP 广播
            messagingTemplate.convertAndSend("/topic/handover/" + handoverId, payload);

            // 原生 WebSocket 广播
            if (webSocketServer != null) {
                webSocketServer.broadcast(objectMapper.writeValueAsString(payload));
            }

            logger.info("推送交接更新: handoverId={}, version={}", handoverId, newVersion);
        } catch (Exception e) {
            logger.error("推送交接更新失败: handoverId={}", handoverId, e);
        }
    }

    /**
     * 冲突通知
     */
    public void notifyConflict(String userId, String handoverId, String reason)
    {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("type", "conflict_detected");
            payload.put("handoverId", handoverId);
            payload.put("reason", reason);
            payload.put("timestamp", System.currentTimeMillis());

            // STOMP 推送
            messagingTemplate.convertAndSend("/topic/handover/conflict/" + userId, payload);

            // 原生 WebSocket 推送
            if (webSocketServer != null) {
                webSocketServer.sendToUser(userId, objectMapper.writeValueAsString(payload));
            }

            logger.info("推送冲突通知: userId={}, handoverId={}, reason={}", userId, handoverId, reason);
        } catch (Exception e) {
            logger.error("推送冲突通知失败: userId={}, handoverId={}", userId, handoverId, e);
        }
    }
}
