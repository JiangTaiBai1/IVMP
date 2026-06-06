package com.config;

import com.service.HandoverNotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import javax.websocket.*;
import javax.websocket.server.PathParam;
import javax.websocket.server.ServerEndpoint;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 交接实时同步 WebSocket 端点
 * 供 PC端 / 鸿蒙端 订阅交接状态变更
 *
 * 端点地址: ws://host:port/ws/handover/{userId}
 * 消息格式: JSON { type, handoverId, version, timestamp }
 */
@Component
@ServerEndpoint("/ws/handover/{userId}")
public class HandoverWebSocketServer
{
    private static final Logger logger = LoggerFactory.getLogger(HandoverWebSocketServer.class);

    /** 在线客户端 sessionMap: userId -> Session */
    private static final Map<String, Session> CLIENTS = new ConcurrentHashMap<>();

    @Autowired
    public void setHandoverNotificationService(HandoverNotificationService service) {
        HandoverNotificationService.setWebSocketServer(this);
    }

    @OnOpen
    public void onOpen(Session session, @PathParam("userId") String userId) {
        CLIENTS.put(userId, session);
        logger.info("HandoverWebSocket 客户端连接: userId={}, sessionId={}", userId, session.getId());
    }

    @OnClose
    public void onClose(Session session, @PathParam("userId") String userId) {
        CLIENTS.remove(userId, session);
        logger.info("HandoverWebSocket 客户端断开: userId={}", userId);
    }

    @OnError
    public void onError(Session session, @PathParam("userId") String userId, Throwable error) {
        logger.error("HandoverWebSocket 错误: userId={}", userId, error);
        CLIENTS.remove(userId, session);
    }

    @OnMessage
    public void onMessage(String message, Session session, @PathParam("userId") String userId) {
        logger.info("收到客户端消息: userId={}, message={}", userId, message);
    }

    /**
     * 向指定用户推送消息
     */
    public static void sendToUser(String userId, String message) {
        Session session = CLIENTS.get(userId);
        if (session != null && session.isOpen()) {
            try {
                session.getBasicRemote().sendText(message);
            } catch (Exception e) {
                logger.error("推送消息失败: userId={}", userId, e);
                CLIENTS.remove(userId, session);
            }
        }
    }

    /**
     * 广播交接更新给所有在线客户端
     */
    public static void broadcast(String message) {
        CLIENTS.forEach((userId, session) -> {
            if (session.isOpen()) {
                try {
                    session.getBasicRemote().sendText(message);
                } catch (Exception e) {
                    logger.error("广播消息失败: userId={}", userId, e);
                }
            }
        });
    }
}
