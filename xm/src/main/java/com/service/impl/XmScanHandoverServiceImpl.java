package com.service.impl;

import com.utils.IdUtils;
import com.common.ServiceException;
import com.domain.XmScanHandover;
import com.mapper.XmScanHandoverMapper;
import com.service.HandoverNotificationService;
import com.service.IXmScanHandoverService;
import com.utils.DateUtils;
import com.utils.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 扫码交接记录Service业务层处理
 * 
 * 并发控制：乐观锁(version字段) + 状态机白名单
 */
@Service
public class XmScanHandoverServiceImpl implements IXmScanHandoverService
{
    private static final Logger logger = LoggerFactory.getLogger(XmScanHandoverServiceImpl.class);

    /**
     * 交接状态常量
     */
    private static final String STATUS_PENDING = "0";
    private static final String STATUS_SCANNED = "1";
    private static final String STATUS_RECEIVED = "2";
    private static final String STATUS_EXCEPTION = "8";
    private static final String STATUS_CANCELLED = "9";

    /**
     * 状态流转白名单
     * 0(待接收) → 1(扫码待确认) / 8(异常) / 9(已取消)
     * 1(扫码待确认) → 2(已接收) / 8(异常) / 0(超时退回)
     * 2(已接收) → 终态
     * 8(异常) → 0(待接收) 可重试
     * 9(已取消) → 终态
     */
    private static final Map<String, Set<String>> ALLOWED_TRANSITIONS = Map.of(
        STATUS_PENDING, Set.of(STATUS_SCANNED, STATUS_EXCEPTION, STATUS_CANCELLED),
        STATUS_SCANNED, Set.of(STATUS_RECEIVED, STATUS_EXCEPTION, STATUS_PENDING),
        STATUS_RECEIVED, Set.of(),
        STATUS_EXCEPTION, Set.of(STATUS_PENDING),
        STATUS_CANCELLED, Set.of()
    );

    @Autowired
    private XmScanHandoverMapper xmScanHandoverMapper;

    @Autowired
    private HandoverNotificationService handoverNotificationService;

    @Override
    public XmScanHandover selectXmScanHandoverByHandoverId(String handoverId)
    {
        logger.info("查询扫码交接记录，handoverId: {}", handoverId);
        return xmScanHandoverMapper.selectXmScanHandoverByHandoverId(handoverId);
    }

    @Override
    public List<XmScanHandover> selectXmScanHandoverList(XmScanHandover xmScanHandover)
    {
        logger.info("查询扫码交接记录列表，参数: {}", xmScanHandover);
        return xmScanHandoverMapper.selectXmScanHandoverList(xmScanHandover);
    }

    @Override
    @Transactional
    public int insertXmScanHandover(XmScanHandover xmScanHandover)
    {
        logger.info("新增扫码交接记录，参数: {}", xmScanHandover);

        if (xmScanHandover == null) {
            throw new ServiceException("交接记录不能为空");
        }
        if (StringUtils.isBlank(xmScanHandover.getScanCode())) {
            throw new ServiceException("扫码不能为空");
        }
        if (StringUtils.isBlank(xmScanHandover.getHandoverType())) {
            throw new ServiceException("交接类型不能为空");
        }
        if (StringUtils.isBlank(xmScanHandover.getHandoverNode())) {
            throw new ServiceException("交接节点不能为空");
        }
        if (xmScanHandover.getHandoverWeight() == null || xmScanHandover.getHandoverWeight() <= 0) {
            throw new ServiceException("交接重量必须大于0");
        }

        if (xmScanHandover != null && StringUtils.isBlank(xmScanHandover.getHandoverId()))
        {
            xmScanHandover.setHandoverId(IdUtils.fastUUID());
        }
        xmScanHandover.setHandoverTime(DateUtils.getNowDate());
        xmScanHandover.setHandoverStatus(STATUS_PENDING);
        xmScanHandover.setVersion(0);
        int rows = xmScanHandoverMapper.insertXmScanHandover(xmScanHandover);
        logger.info("新增扫码交接记录结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int updateXmScanHandover(XmScanHandover xmScanHandover)
    {
        logger.info("修改扫码交接记录(乐观锁)，参数: {}", xmScanHandover);

        if (xmScanHandover == null) {
            throw new ServiceException("交接记录不能为空");
        }
        if (StringUtils.isBlank(xmScanHandover.getHandoverId())) {
            throw new ServiceException("交接ID不能为空");
        }

        xmScanHandover.setUpdateTime(DateUtils.getNowDate());
        int rows = xmScanHandoverMapper.updateXmScanHandover(xmScanHandover);
        if (rows == 0) {
            throw new ServiceException("数据已被其他端修改，请刷新后重试");
        }
        logger.info("修改扫码交接记录结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int deleteXmScanHandoverByHandoverIds(String[] handoverIds)
    {
        logger.info("批量删除扫码交接记录，handoverIds: {}", handoverIds);
        return xmScanHandoverMapper.deleteXmScanHandoverByHandoverIds(handoverIds);
    }

    @Override
    @Transactional
    public int deleteXmScanHandoverByHandoverId(String handoverId)
    {
        logger.info("删除扫码交接记录，handoverId: {}", handoverId);
        return xmScanHandoverMapper.deleteXmScanHandoverByHandoverId(handoverId);
    }

    @Override
    public List<XmScanHandover> selectByAllocationId(String allocationId)
    {
        logger.info("根据分配ID查询扫码交接记录，allocationId: {}", allocationId);
        return xmScanHandoverMapper.selectByAllocationId(allocationId);
    }

    @Override
    public XmScanHandover selectByScanCode(String scanCode)
    {
        logger.info("根据扫码查询交接记录，scanCode: {}", scanCode);
        return xmScanHandoverMapper.selectByScanCode(scanCode);
    }

    @Override
    public List<XmScanHandover> selectByTimeRange(Date startTime, Date endTime)
    {
        logger.info("根据时间范围查询扫码交接记录，startTime: {}, endTime: {}", startTime, endTime);
        return xmScanHandoverMapper.selectByTimeRange(startTime, endTime);
    }

    /**
     * 检查状态转换是否合法
     */
    private void checkStateTransition(String currentStatus, String targetStatus) {
        Set<String> allowed = ALLOWED_TRANSITIONS.getOrDefault(currentStatus, Set.of());
        if (!allowed.contains(targetStatus)) {
            String errMsg = String.format("不允许从状态[%s]转换到[%s]", currentStatus, targetStatus);
            logger.warn("状态转换拒绝: {}", errMsg);
            throw new ServiceException(errMsg);
        }
    }

    @Override
    @Transactional
    public int scanHandover(XmScanHandover xmScanHandover)
    {
        logger.info("扫码交接(乐观锁+状态机)，参数: {}", xmScanHandover);

        if (xmScanHandover == null) {
            throw new ServiceException("交接记录不能为空");
        }
        if (StringUtils.isBlank(xmScanHandover.getScanCode())) {
            throw new ServiceException("扫码不能为空");
        }
        if (StringUtils.isBlank(xmScanHandover.getHandoverType())) {
            throw new ServiceException("交接类型不能为空");
        }
        if (StringUtils.isBlank(xmScanHandover.getHandoverNode())) {
            throw new ServiceException("交接节点不能为空");
        }
        if (xmScanHandover.getHandoverWeight() == null || xmScanHandover.getHandoverWeight() <= 0) {
            throw new ServiceException("交接重量必须大于0");
        }

        validateQRCode(xmScanHandover.getScanCode());

        // 检查是否已存在相同的扫码头记录（幂等性）
        XmScanHandover existing = xmScanHandoverMapper.selectByScanCode(xmScanHandover.getScanCode());
        if (existing != null) {
            logger.info("扫码记录已存在(幂等)，handoverId: {}", existing.getHandoverId());

            // 如果已存在且是"待接收"或"扫码待确认"状态，直接返回成功
            if (STATUS_PENDING.equals(existing.getHandoverStatus()) ||
                STATUS_SCANNED.equals(existing.getHandoverStatus())) {
                handoverNotificationService.notifyHandoverUpdated(
                    existing.getHandoverId(), existing.getVersion());
                return 1;
            }
            // 其他状态不允许重复扫码
            throw new ServiceException("该二维码对应的交接已处于状态: " + existing.getHandoverStatus());
        }

        if (xmScanHandover != null && StringUtils.isBlank(xmScanHandover.getHandoverId()))
        {
            xmScanHandover.setHandoverId(IdUtils.fastUUID());
        }
        xmScanHandover.setHandoverTime(DateUtils.getNowDate());
        xmScanHandover.setHandoverStatus(STATUS_SCANNED);
        xmScanHandover.setVersion(0);
        int rows = xmScanHandoverMapper.insertXmScanHandover(xmScanHandover);

        if (rows > 0) {
            handoverNotificationService.notifyHandoverUpdated(
                xmScanHandover.getHandoverId(), 0);
        }

        logger.info("扫码交接结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int confirmReceipt(String handoverId, String receiverId, String receiverName)
    {
        logger.info("确认接收(乐观锁+状态机)，handoverId: {}, receiverId: {}, receiverName: {}",
            handoverId, receiverId, receiverName);

        if (StringUtils.isBlank(handoverId)) {
            throw new ServiceException("交接ID不能为空");
        }
        if (StringUtils.isBlank(receiverId)) {
            throw new ServiceException("接收人ID不能为空");
        }
        if (StringUtils.isBlank(receiverName)) {
            throw new ServiceException("接收人姓名不能为空");
        }

        // 查询当前记录获取状态和版本号
        XmScanHandover current = xmScanHandoverMapper.selectXmScanHandoverByHandoverId(handoverId);
        if (current == null) {
            throw new ServiceException("交接记录不存在");
        }

        // 幂等性：如果已经是"已接收"，直接返回成功
        if (STATUS_RECEIVED.equals(current.getHandoverStatus())) {
            logger.info("交接已处于已接收状态(幂等)，handoverId: {}", handoverId);
            handoverNotificationService.notifyHandoverUpdated(handoverId, current.getVersion());
            return 1;
        }

        // 状态机校验
        checkStateTransition(current.getHandoverStatus(), STATUS_RECEIVED);

        // 构建更新对象，携带乐观锁版本号
        XmScanHandover handover = new XmScanHandover();
        handover.setHandoverId(handoverId);
        handover.setReceiverId(receiverId);
        handover.setReceiverName(receiverName);
        handover.setHandoverStatus(STATUS_RECEIVED);
        handover.setUpdateTime(DateUtils.getNowDate());
        handover.setVersion(current.getVersion());

        int rows = xmScanHandoverMapper.updateXmScanHandover(handover);
        if (rows == 0) {
            // 乐观锁冲突：版本号已被其他端修改
            XmScanHandover latest = xmScanHandoverMapper.selectXmScanHandoverByHandoverId(handoverId);
            String currentStatus = latest != null ? latest.getHandoverStatus() : "unknown";
            String errMsg = String.format("数据已被修改，当前状态: %s，请刷新后重试", currentStatus);

            // WebSocket 通知冲突方
            handoverNotificationService.notifyConflict(receiverId, handoverId, errMsg);
            throw new ServiceException(errMsg);
        }

        // 推送更新通知
        handoverNotificationService.notifyHandoverUpdated(handoverId, current.getVersion() + 1);
        logger.info("确认接收结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int markException(String handoverId, String remark)
    {
        logger.info("标记异常(乐观锁+状态机)，handoverId: {}, remark: {}", handoverId, remark);

        if (StringUtils.isBlank(handoverId)) {
            throw new ServiceException("交接ID不能为空");
        }
        if (StringUtils.isBlank(remark)) {
            throw new ServiceException("异常描述不能为空");
        }

        XmScanHandover current = xmScanHandoverMapper.selectXmScanHandoverByHandoverId(handoverId);
        if (current == null) {
            throw new ServiceException("交接记录不存在");
        }

        // 状态机校验
        checkStateTransition(current.getHandoverStatus(), STATUS_EXCEPTION);

        XmScanHandover handover = new XmScanHandover();
        handover.setHandoverId(handoverId);
        handover.setHandoverStatus(STATUS_EXCEPTION);
        handover.setRemark(remark);
        handover.setUpdateTime(DateUtils.getNowDate());
        handover.setVersion(current.getVersion());

        int rows = xmScanHandoverMapper.updateXmScanHandover(handover);
        if (rows == 0) {
            XmScanHandover latest = xmScanHandoverMapper.selectXmScanHandoverByHandoverId(handoverId);
            String currentStatus = latest != null ? latest.getHandoverStatus() : "unknown";
            throw new ServiceException("数据已被修改，当前状态: " + currentStatus + "，请刷新后重试");
        }

        handoverNotificationService.notifyHandoverUpdated(handoverId, current.getVersion() + 1);
        logger.info("标记异常结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int resetToPending(String handoverId)
    {
        logger.info("重置为待接收(乐观锁+状态机)，handoverId: {}", handoverId);

        XmScanHandover current = xmScanHandoverMapper.selectXmScanHandoverByHandoverId(handoverId);
        if (current == null) {
            throw new ServiceException("交接记录不存在");
        }

        checkStateTransition(current.getHandoverStatus(), STATUS_PENDING);

        XmScanHandover handover = new XmScanHandover();
        handover.setHandoverId(handoverId);
        handover.setHandoverStatus(STATUS_PENDING);
        handover.setUpdateTime(DateUtils.getNowDate());
        handover.setVersion(current.getVersion());

        int rows = xmScanHandoverMapper.updateXmScanHandover(handover);
        if (rows == 0) {
            throw new ServiceException("数据已被修改，请刷新后重试");
        }

        handoverNotificationService.notifyHandoverUpdated(handoverId, current.getVersion() + 1);
        return rows;
    }

    @Override
    public List<XmScanHandover> statisticsHandoverData(Date startDate, Date endDate)
    {
        logger.info("统计交接数据，startDate: {}, endDate: {}", startDate, endDate);
        return xmScanHandoverMapper.selectByTimeRange(startDate, endDate);
    }

    /**
     * 验证二维码内容
     */
    private void validateQRCode(String qrCode) {
        String pattern = "^taskId:.+,harvesterId:.+,time:.+$";
        Pattern r = Pattern.compile(pattern);
        Matcher m = r.matcher(qrCode);
        if (!m.matches()) {
            throw new ServiceException("二维码格式不正确");
        }

        String[] parts = qrCode.split(",");
        String taskId = null;
        String harvesterId = null;
        long time = 0;

        for (String part : parts) {
            if (part.startsWith("taskId:")) {
                taskId = part.substring(7);
            } else if (part.startsWith("harvesterId:")) {
                harvesterId = part.substring(12);
            } else if (part.startsWith("time:")) {
                time = Long.parseLong(part.substring(5));
            }
        }

        if (StringUtils.isBlank(taskId)) {
            throw new ServiceException("二维码中任务ID为空");
        }
        if (StringUtils.isBlank(harvesterId)) {
            throw new ServiceException("二维码中采摘工ID为空");
        }

        long now = System.currentTimeMillis();
        if (now - time > 30 * 60 * 1000) {
            throw new ServiceException("二维码已过期");
        }

        logger.info("二维码验证通过，taskId: {}, harvesterId: {}", taskId, harvesterId);
    }
}
