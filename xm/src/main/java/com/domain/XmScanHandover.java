package com.domain;

import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 扫码交接记录对象 xm_scan_handover
 */
public class XmScanHandover extends BaseEntity {
    private static final long serialVersionUID = 1L;

    /** 交接ID */
    private String handoverId;

    /** 任务分配ID */
    @Excel(name = "任务分配ID")
    private String allocationId;

    /** 交接类型（1-采摘工→搬运工，2-搬运工→司机，3-司机→仓库） */
    @Excel(name = "交接类型")
    private String handoverType;

    /** 交接节点（1-采摘区，2-中转区，3-仓库） */
    @Excel(name = "交接节点")
    private String handoverNode;

    /** 交接人ID */
    @Excel(name = "交接人ID")
    private String handoverPersonId;

    /** 交接人姓名 */
    @Excel(name = "交接人姓名")
    private String handoverPersonName;

    /** 接收人ID */
    @Excel(name = "接收人ID")
    private String receiverId;

    /** 接收人姓名 */
    @Excel(name = "接收人姓名")
    private String receiverName;

    /** 交接时间 */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Excel(name = "交接时间", width = 30, dateFormat = "yyyy-MM-dd HH:mm:ss")
    private Date handoverTime;

    /** 交接重量（斤） */
    @Excel(name = "交接重量")
    private Double handoverWeight;

    /** 交接数量 */
    @Excel(name = "交接数量")
    private Integer handoverQuantity;

    /** 扫码码值 */
    @Excel(name = "扫码码值")
    private String scanCode;

    /** 交接状态（0-待接收，1-已接收，2-异常） */
    @Excel(name = "交接状态")
    private String handoverStatus;

    /** 工作区域 */
    @Excel(name = "工作区域")
    private String workArea;

    /** 备注 */
    @Excel(name = "备注")
    private String remark;

    /** 采摘工任务ID */
    private String taskId;

    /** 地块编号 */
    private String plotCode;

    /** 乐观锁版本号 */
    private Integer version;

    public String getHandoverId() {
        return handoverId;
    }

    public void setHandoverId(String handoverId) {
        this.handoverId = handoverId;
    }

    public String getAllocationId() {
        return allocationId;
    }

    public void setAllocationId(String allocationId) {
        this.allocationId = allocationId;
    }

    public String getHandoverType() {
        return handoverType;
    }

    public void setHandoverType(String handoverType) {
        this.handoverType = handoverType;
    }

    public String getHandoverNode() {
        return handoverNode;
    }

    public void setHandoverNode(String handoverNode) {
        this.handoverNode = handoverNode;
    }

    public String getHandoverPersonId() {
        return handoverPersonId;
    }

    public void setHandoverPersonId(String handoverPersonId) {
        this.handoverPersonId = handoverPersonId;
    }

    public String getHandoverPersonName() {
        return handoverPersonName;
    }

    public void setHandoverPersonName(String handoverPersonName) {
        this.handoverPersonName = handoverPersonName;
    }

    public String getReceiverId() {
        return receiverId;
    }

    public void setReceiverId(String receiverId) {
        this.receiverId = receiverId;
    }

    public String getReceiverName() {
        return receiverName;
    }

    public void setReceiverName(String receiverName) {
        this.receiverName = receiverName;
    }

    public Date getHandoverTime() {
        return handoverTime;
    }

    public void setHandoverTime(Date handoverTime) {
        this.handoverTime = handoverTime;
    }

    public Double getHandoverWeight() {
        return handoverWeight;
    }

    public void setHandoverWeight(Double handoverWeight) {
        this.handoverWeight = handoverWeight;
    }

    public Integer getHandoverQuantity() {
        return handoverQuantity;
    }

    public void setHandoverQuantity(Integer handoverQuantity) {
        this.handoverQuantity = handoverQuantity;
    }

    public String getScanCode() {
        return scanCode;
    }

    public void setScanCode(String scanCode) {
        this.scanCode = scanCode;
    }

    public String getHandoverStatus() {
        return handoverStatus;
    }

    public void setHandoverStatus(String handoverStatus) {
        this.handoverStatus = handoverStatus;
    }

    public String getWorkArea() {
        return workArea;
    }

    public void setWorkArea(String workArea) {
        this.workArea = workArea;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }

    public String getTaskId() {
        return taskId;
    }

    public void setTaskId(String taskId) {
        this.taskId = taskId;
    }

    public String getPlotCode() {
        return plotCode;
    }

    public void setPlotCode(String plotCode) {
        this.plotCode = plotCode;
    }

    public Integer getVersion() {
        return version;
    }

    public void setVersion(Integer version) {
        this.version = version;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this, ToStringStyle.MULTI_LINE_STYLE)
                .append("handoverId", getHandoverId())
                .append("allocationId", getAllocationId())
                .append("handoverType", getHandoverType())
                .append("handoverNode", getHandoverNode())
                .append("handoverPersonId", getHandoverPersonId())
                .append("handoverPersonName", getHandoverPersonName())
                .append("receiverId", getReceiverId())
                .append("receiverName", getReceiverName())
                .append("handoverTime", getHandoverTime())
                .append("handoverWeight", getHandoverWeight())
                .append("handoverQuantity", getHandoverQuantity())
                .append("scanCode", getScanCode())
                .append("handoverStatus", getHandoverStatus())
                .append("workArea", getWorkArea())
                .append("remark", getRemark())
                .append("taskId", getTaskId())
                .append("plotCode", getPlotCode())
                .append("createTime", getCreateTime())
                .append("updateTime", getUpdateTime())
                .toString();
    }
}