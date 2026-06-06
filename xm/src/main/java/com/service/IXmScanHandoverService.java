package com.service;

import com.domain.XmScanHandover;

import java.util.Date;
import java.util.List;

/**
 * 扫码交接记录Service接口
 */
public interface IXmScanHandoverService
{
    /**
     * 查询扫码交接记录
     */
    public XmScanHandover selectXmScanHandoverByHandoverId(String handoverId);

    /**
     * 查询扫码交接记录列表
     */
    public List<XmScanHandover> selectXmScanHandoverList(XmScanHandover xmScanHandover);

    /**
     * 新增扫码交接记录
     */
    public int insertXmScanHandover(XmScanHandover xmScanHandover);

    /**
     * 修改扫码交接记录
     */
    public int updateXmScanHandover(XmScanHandover xmScanHandover);

    /**
     * 批量删除扫码交接记录
     */
    public int deleteXmScanHandoverByHandoverIds(String[] handoverIds);

    /**
     * 删除扫码交接记录
     */
    public int deleteXmScanHandoverByHandoverId(String handoverId);

    /**
     * 根据任务分配ID查询交接记录
     */
    public List<XmScanHandover> selectByAllocationId(String allocationId);

    /**
     * 根据扫码码值查询交接记录
     */
    public XmScanHandover selectByScanCode(String scanCode);

    /**
     * 根据时间范围查询交接记录
     */
    public List<XmScanHandover> selectByTimeRange(Date startTime, Date endTime);

    /**
     * 扫码交接
     */
    public int scanHandover(XmScanHandover xmScanHandover);

    /**
     * 确认接收
     */
    public int confirmReceipt(String handoverId, String receiverId, String receiverName);

    /**
     * 标记异常
     */
    public int markException(String handoverId, String remark);

    /**
     * 重置为待接收状态（异常/超时退回）
     */
    public int resetToPending(String handoverId);

    /**
     * 统计交接数据
     */
    public List<XmScanHandover> statisticsHandoverData(Date startDate, Date endDate);
}