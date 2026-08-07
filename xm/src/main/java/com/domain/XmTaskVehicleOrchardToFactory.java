package com.domain;

import java.math.BigDecimal;
import java.util.Date;
import com.common.BaseEntity;
import com.common.Excel;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;

/**
 * 车辆运输（园→厂）对象 xm_task_vehicle_orchard_to_factory
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public class XmTaskVehicleOrchardToFactory extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** 任务ID（同主表） */
    private String taskId;

    /** 关联规划ID */
    @Excel(name = "关联规划ID")
    private String planId;

    /** 开始时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "开始时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date startTime;

    /** 结束时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "结束时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date endTime;

    /** 运输路线 */
    @Excel(name = "运输路线")
    private String transportRoute;

    /** 车牌号 */
    @Excel(name = "车牌号")
    private String carLicense;

    /** 司机ID */
    @Excel(name = "司机ID")
    private String driverId;

    /**
     * 创建时的薪资标准快照（元/趟）。
     * 记录任务创建时适用的计费标准，用于历史追溯。
     * 实时薪资计算请查 xm_salary_config 表。
     */
    @Excel(name = "薪资标准")
    private BigDecimal salaryStandard;

    /** 劳务费 */
    @Excel(name = "劳务费")
    private BigDecimal laborFee;

    /** 任务状态 */
    @Excel(name = "任务状态")
    private String taskStatus;

    /** 上报人ID */
    @Excel(name = "上报人ID")
    private String reportUserId;

    /** 上报时间 */
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "上报时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date reportTime;

    /** 预计装载量(kg) */
    private BigDecimal expectedLoad;

    /** 实际装载量(kg) */
    private BigDecimal actualLoad;

    /** 取货时间窗口 */
    private String pickupTimeWindow;

    /** 送达截止时间 */
    private Date deliveryDeadline;

    /** 取货地点 */
    private String pickupLocation;

    /** 送货地点 */
    private String deliveryLocation;

    /** 到达取货点时间 */
    private Date arrivalPickupTime;

    /** 到达目的地时间 */
    private Date arrivalDeliveryTime;

    /** 出发时间 */
    private Date departureTime;

    /** 交接人员ID */
    private String handoverUserId;

    /** 回单图片URL */
    private String podImageUrl;

    /** 签收状态 */
    private String signStatus;

    /** 水果品种 */
    private String fruitType;

    public void setExpectedLoad(BigDecimal expectedLoad) {
        this.expectedLoad = expectedLoad;
    }

    public BigDecimal getExpectedLoad() {
        return expectedLoad;
    }

    public void setActualLoad(BigDecimal actualLoad) {
        this.actualLoad = actualLoad;
    }

    public BigDecimal getActualLoad() {
        return actualLoad;
    }

    public void setPickupTimeWindow(String pickupTimeWindow) {
        this.pickupTimeWindow = pickupTimeWindow;
    }

    public String getPickupTimeWindow() {
        return pickupTimeWindow;
    }

    public void setDeliveryDeadline(Date deliveryDeadline) {
        this.deliveryDeadline = deliveryDeadline;
    }

    public Date getDeliveryDeadline() {
        return deliveryDeadline;
    }

    public void setPickupLocation(String pickupLocation) {
        this.pickupLocation = pickupLocation;
    }

    public String getPickupLocation() {
        return pickupLocation;
    }

    public void setDeliveryLocation(String deliveryLocation) {
        this.deliveryLocation = deliveryLocation;
    }

    public String getDeliveryLocation() {
        return deliveryLocation;
    }

    public void setArrivalPickupTime(Date arrivalPickupTime) {
        this.arrivalPickupTime = arrivalPickupTime;
    }

    public Date getArrivalPickupTime() {
        return arrivalPickupTime;
    }

    public void setArrivalDeliveryTime(Date arrivalDeliveryTime) {
        this.arrivalDeliveryTime = arrivalDeliveryTime;
    }

    public Date getArrivalDeliveryTime() {
        return arrivalDeliveryTime;
    }

    public void setDepartureTime(Date departureTime) {
        this.departureTime = departureTime;
    }

    public Date getDepartureTime() {
        return departureTime;
    }

    public void setHandoverUserId(String handoverUserId) {
        this.handoverUserId = handoverUserId;
    }

    public String getHandoverUserId() {
        return handoverUserId;
    }

    public void setPodImageUrl(String podImageUrl) {
        this.podImageUrl = podImageUrl;
    }

    public String getPodImageUrl() {
        return podImageUrl;
    }

    public void setSignStatus(String signStatus) {
        this.signStatus = signStatus;
    }

    public String getSignStatus() {
        return signStatus;
    }

    public void setFruitType(String fruitType) {
        this.fruitType = fruitType;
    }

    public String getFruitType() {
        return fruitType;
    }

     public void setTaskId(String taskId)
    {
        this.taskId = taskId;
    }

    public String getTaskId() 
    {
        return taskId;
    }

    public void setPlanId(String planId) 
    {
        this.planId = planId;
    }

    public String getPlanId() 
    {
        return planId;
    }

    public void setStartTime(Date startTime) 
    {
        this.startTime = startTime;
    }

    public Date getStartTime() 
    {
        return startTime;
    }

    public void setEndTime(Date endTime) 
    {
        this.endTime = endTime;
    }

    public Date getEndTime() 
    {
        return endTime;
    }

    public void setTransportRoute(String transportRoute) 
    {
        this.transportRoute = transportRoute;
    }

    public String getTransportRoute() 
    {
        return transportRoute;
    }

    public void setCarLicense(String carLicense) 
    {
        this.carLicense = carLicense;
    }

    public String getCarLicense() 
    {
        return carLicense;
    }

    public void setDriverId(String driverId) 
    {
        this.driverId = driverId;
    }

    public String getDriverId() 
    {
        return driverId;
    }

    public void setSalaryStandard(BigDecimal salaryStandard) 
    {
        this.salaryStandard = salaryStandard;
    }

    public BigDecimal getSalaryStandard() 
    {
        return salaryStandard;
    }

    public void setLaborFee(BigDecimal laborFee) 
    {
        this.laborFee = laborFee;
    }

    public BigDecimal getLaborFee() 
    {
        return laborFee;
    }

    public void setTaskStatus(String taskStatus) 
    {
        this.taskStatus = taskStatus;
    }

    public String getTaskStatus() 
    {
        return taskStatus;
    }

    public void setReportUserId(String reportUserId) 
    {
        this.reportUserId = reportUserId;
    }

    public String getReportUserId() 
    {
        return reportUserId;
    }

    public void setReportTime(Date reportTime) 
    {
        this.reportTime = reportTime;
    }

    public Date getReportTime() 
    {
        return reportTime;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("taskId", getTaskId())
            .append("planId", getPlanId())
            .append("startTime", getStartTime())
            .append("endTime", getEndTime())
            .append("transportRoute", getTransportRoute())
            .append("carLicense", getCarLicense())
            .append("driverId", getDriverId())
            .append("salaryStandard", getSalaryStandard())
            .append("laborFee", getLaborFee())
            .append("taskStatus", getTaskStatus())
            .append("reportUserId", getReportUserId())
            .append("reportTime", getReportTime())
            .append("remark", getRemark())
            .toString();
    }
}