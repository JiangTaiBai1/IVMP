package com.service;

import com.common.ServiceException;
import com.domain.XmBoxHandoverScan;
import com.domain.XmScanHandover;
import com.mapper.XmBoxHandoverScanMapper;
import com.mapper.XmScanHandoverMapper;
import com.utils.DateUtils;
import com.utils.IdUtils;
import com.utils.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.concurrent.TimeUnit;

/**
 * 离线操作批量同步服务
 * 
 * 核心功能:
 * 1. 客户端UUID去重 (Redis, TTL 24h)
 * 2. 乐观锁执行 (version字段)
 * 3. 逐条返回处理结果
 */
@Service
public class SyncService
{
    private static final Logger logger = LoggerFactory.getLogger(SyncService.class);

    private static final String REDIS_PREFIX = "sync:op:";
    private static final long REDIS_TTL_HOURS = 24;

    @Autowired
    private RedisTemplate<String, String> redisTemplate;

    @Autowired
    private XmScanHandoverMapper scanHandoverMapper;

    @Autowired
    private XmBoxHandoverScanMapper boxHandoverScanMapper;

    @Autowired
    private HandoverNotificationService handoverNotificationService;

    /**
     * 批量处理离线同步操作
     * 逐条执行，互不影响
     */
    @Transactional
    public List<Map<String, Object>> processBatch(List<Map<String, Object>> operations)
    {
        List<Map<String, Object>> results = new ArrayList<>();

        for (Map<String, Object> op : operations) {
            Map<String, Object> result = processSingle(op);
            results.add(result);
        }

        return results;
    }

    private Map<String, Object> processSingle(Map<String, Object> op)
    {
        String clientOpId = (String) op.get("clientOpId");
        String type = (String) op.get("type");
        @SuppressWarnings("unchecked")
        Map<String, Object> payload = (Map<String, Object>) op.get("payload");

        if (StringUtils.isBlank(clientOpId)) {
            return errorResult("", "clientOpId不能为空");
        }

        // 去重检查
        String redisKey = REDIS_PREFIX + clientOpId;
        if (Boolean.TRUE.equals(redisTemplate.hasKey(redisKey))) {
            String existingAckId = redisTemplate.opsForValue().get(redisKey);
            logger.info("操作去重(幂等): clientOpId={}", clientOpId);
            return duplicateResult(clientOpId, existingAckId);
        }

        try {
            switch (type) {
                case "handover_scan":
                    return handleHandoverScan(clientOpId, payload);
                case "confirm_receipt":
                    return handleConfirmReceipt(clientOpId, payload);
                case "box_handover_scan":
                    return handleBoxHandoverScan(clientOpId, payload);
                default:
                    logger.warn("未知操作类型: {}", type);
                    return errorResult(clientOpId, "未知操作类型: " + type);
            }
        } catch (ServiceException e) {
            return conflictResult(clientOpId, e.getMessage());
        } catch (Exception e) {
            logger.error("处理同步操作异常: clientOpId={}", clientOpId, e);
            return errorResult(clientOpId, e.getMessage());
        }
    }

    /**
     * 处理扫码交接操作
     */
    private Map<String, Object> handleHandoverScan(String clientOpId, Map<String, Object> payload)
    {
        String scanCode = (String) payload.get("scanCode");
        String boxCode = (String) payload.get("boxCode");
        String handoverType = (String) payload.get("handoverType");
        String handoverNode = (String) payload.get("handoverNode");
        Object weightObj = payload.get("handoverWeight");

        // 如果包含 boxCode，按箱码扫码处理
        if (!StringUtils.isBlank(boxCode)) {
            return handleBoxHandoverScan(clientOpId, payload);
        }

        if (StringUtils.isBlank(scanCode)) {
            // boxCode作为scanCode回退
            scanCode = boxCode;
        }
        if (StringUtils.isBlank(scanCode)) {
            return errorResult(clientOpId, "扫描码不能为空");
        }

        // 去重检查：相同 scanCode 是否已存在
        XmScanHandover existing = scanHandoverMapper.selectByScanCode(scanCode);
        if (existing != null) {
            markProcessed(clientOpId);
            return okResult(clientOpId, existing.getHandoverId());
        }

        XmScanHandover handover = new XmScanHandover();
        handover.setHandoverId(IdUtils.fastUUID());
        handover.setScanCode(scanCode);
        handover.setHandoverType(StringUtils.isBlank(handoverType) ? "1" : handoverType);
        handover.setHandoverNode(StringUtils.isBlank(handoverNode) ? "1" : handoverNode);
        if (weightObj != null) {
            handover.setHandoverWeight(Double.valueOf(weightObj.toString()));
        }

        String personId = (String) payload.get("handoverPersonId");
        String personName = (String) payload.get("handoverPersonName");
        handover.setHandoverPersonId(personId);
        handover.setHandoverPersonName(personName);
        handover.setHandoverTime(DateUtils.getNowDate());
        handover.setHandoverStatus("1");
        handover.setVersion(0);

        scanHandoverMapper.insertXmScanHandover(handover);
        markProcessed(clientOpId);

        handoverNotificationService.notifyHandoverUpdated(handover.getHandoverId(), 0);
        return okResult(clientOpId, handover.getHandoverId());
    }

    /**
     * 处理确认接收操作
     */
    private Map<String, Object> handleConfirmReceipt(String clientOpId, Map<String, Object> payload)
    {
        String handoverId = (String) payload.get("handoverId");
        String receiverId = (String) payload.get("receiverId");
        String receiverName = (String) payload.get("receiverName");
        Object versionObj = payload.get("version");

        if (StringUtils.isBlank(handoverId)) {
            return errorResult(clientOpId, "交接ID不能为空");
        }

        XmScanHandover current = scanHandoverMapper.selectXmScanHandoverByHandoverId(handoverId);
        if (current == null) {
            return errorResult(clientOpId, "交接记录不存在");
        }

        // 幂等：已经是"已接收"
        if ("2".equals(current.getHandoverStatus())) {
            markProcessed(clientOpId);
            return okResult(clientOpId, handoverId);
        }

        XmScanHandover update = new XmScanHandover();
        update.setHandoverId(handoverId);
        update.setReceiverId(receiverId);
        update.setReceiverName(receiverName);
        update.setHandoverStatus("2");
        update.setUpdateTime(DateUtils.getNowDate());

        if (versionObj != null) {
            update.setVersion(Integer.valueOf(versionObj.toString()));
        } else {
            update.setVersion(current.getVersion());
        }

        int rows = scanHandoverMapper.updateXmScanHandover(update);
        if (rows == 0) {
            XmScanHandover latest = scanHandoverMapper.selectXmScanHandoverByHandoverId(handoverId);
            String curStatus = latest != null ? latest.getHandoverStatus() : "unknown";
            return conflictResult(clientOpId, "数据已被修改，当前状态: " + curStatus);
        }

        markProcessed(clientOpId);
        int newVersion = current.getVersion() + 1;
        handoverNotificationService.notifyHandoverUpdated(handoverId, newVersion);
        return okResult(clientOpId, handoverId);
    }

    /**
     * 处理箱码扫码交接
     */
    private Map<String, Object> handleBoxHandoverScan(String clientOpId, Map<String, Object> payload)
    {
        String boxCode = (String) payload.get("boxCode");
        String transportTaskId = (String) payload.get("transportTaskId");
        String toUserId = (String) payload.get("toUserId");
        String fromUserId = (String) payload.get("fromUserId");
        String scanType = (String) payload.get("scanType");
        String scanUserId = (String) payload.get("scanUserId");
        String scanTimeStr = (String) payload.get("scanTime");

        if (StringUtils.isBlank(boxCode)) {
            return errorResult(clientOpId, "箱码不能为空");
        }

        XmBoxHandoverScan scan = new XmBoxHandoverScan();
        scan.setScanId(IdUtils.fastUUID());
        scan.setBoxCode(boxCode);
        scan.setTransportTaskId(transportTaskId);
        scan.setToUserId(toUserId);
        scan.setFromUserId(fromUserId);
        scan.setScanType(scanType);
        scan.setScanUserId(scanUserId);
        scan.setScanTime(DateUtils.getNowDate());
        scan.setVersion(0);

        boxHandoverScanMapper.insertXmBoxHandoverScan(scan);
        markProcessed(clientOpId);

        return okResult(clientOpId, scan.getScanId());
    }

    private void markProcessed(String clientOpId) {
        redisTemplate.opsForValue().set(
            REDIS_PREFIX + clientOpId,
            UUID.randomUUID().toString(),
            REDIS_TTL_HOURS,
            TimeUnit.HOURS
        );
    }

    private Map<String, Object> okResult(String clientOpId, String serverAckId) {
        Map<String, Object> result = new HashMap<>();
        result.put("clientOpId", clientOpId);
        result.put("status", "ok");
        result.put("serverAckId", serverAckId);
        return result;
    }

    private Map<String, Object> conflictResult(String clientOpId, String reason) {
        Map<String, Object> result = new HashMap<>();
        result.put("clientOpId", clientOpId);
        result.put("status", "conflict");
        result.put("reason", reason);
        return result;
    }

    private Map<String, Object> duplicateResult(String clientOpId, String serverAckId) {
        Map<String, Object> result = new HashMap<>();
        result.put("clientOpId", clientOpId);
        result.put("status", "duplicate");
        result.put("serverAckId", serverAckId != null ? serverAckId : "");
        return result;
    }

    private Map<String, Object> errorResult(String clientOpId, String reason) {
        Map<String, Object> result = new HashMap<>();
        result.put("clientOpId", clientOpId);
        result.put("status", "error");
        result.put("reason", reason);
        return result;
    }
}
