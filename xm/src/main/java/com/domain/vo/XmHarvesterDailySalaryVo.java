package com.domain.vo;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.Date;
import java.util.List;

public class XmHarvesterDailySalaryVo implements Serializable {

    private static final long serialVersionUID = 1L;

    private String userId;
    private String userName;
    private String roleId;
    private String roleName;
    private Date workDate;

    private Integer totalReportCount;
    private BigDecimal totalHarvestedWeight;

    private BigDecimal pieceRateSalary;
    private BigDecimal pieceRateUnit;

    private BigDecimal workHoursSalary;
    private BigDecimal workHours;
    private BigDecimal hourlyRate;

    private BigDecimal badFruitRate;
    private BigDecimal badFruitRateStandard;
    private BigDecimal badFruitReward;

    private BigDecimal totalSalary;

    private List<HarvesterTaskDetail> taskDetails;

    public static class HarvesterTaskDetail implements Serializable {
        private static final long serialVersionUID = 1L;

        private String taskId;
        private String workArea;
        private Integer reportCount;
        private BigDecimal harvestedWeight;
        private BigDecimal badFruitWeight;
        private BigDecimal badFruitRate;
        private Date startTime;
        private Date endTime;

        public String getTaskId() { return taskId; }
        public void setTaskId(String taskId) { this.taskId = taskId; }
        public String getWorkArea() { return workArea; }
        public void setWorkArea(String workArea) { this.workArea = workArea; }
        public Integer getReportCount() { return reportCount; }
        public void setReportCount(Integer reportCount) { this.reportCount = reportCount; }
        public BigDecimal getHarvestedWeight() { return harvestedWeight; }
        public void setHarvestedWeight(BigDecimal harvestedWeight) { this.harvestedWeight = harvestedWeight; }
        public BigDecimal getBadFruitWeight() { return badFruitWeight; }
        public void setBadFruitWeight(BigDecimal badFruitWeight) { this.badFruitWeight = badFruitWeight; }
        public BigDecimal getBadFruitRate() { return badFruitRate; }
        public void setBadFruitRate(BigDecimal badFruitRate) { this.badFruitRate = badFruitRate; }
        public Date getStartTime() { return startTime; }
        public void setStartTime(Date startTime) { this.startTime = startTime; }
        public Date getEndTime() { return endTime; }
        public void setEndTime(Date endTime) { this.endTime = endTime; }
    }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public String getRoleId() { return roleId; }
    public void setRoleId(String roleId) { this.roleId = roleId; }
    public String getRoleName() { return roleName; }
    public void setRoleName(String roleName) { this.roleName = roleName; }
    public Date getWorkDate() { return workDate; }
    public void setWorkDate(Date workDate) { this.workDate = workDate; }
    public Integer getTotalReportCount() { return totalReportCount; }
    public void setTotalReportCount(Integer totalReportCount) { this.totalReportCount = totalReportCount; }
    public BigDecimal getTotalHarvestedWeight() { return totalHarvestedWeight; }
    public void setTotalHarvestedWeight(BigDecimal totalHarvestedWeight) { this.totalHarvestedWeight = totalHarvestedWeight; }
    public BigDecimal getPieceRateSalary() { return pieceRateSalary; }
    public void setPieceRateSalary(BigDecimal pieceRateSalary) { this.pieceRateSalary = pieceRateSalary; }
    public BigDecimal getPieceRateUnit() { return pieceRateUnit; }
    public void setPieceRateUnit(BigDecimal pieceRateUnit) { this.pieceRateUnit = pieceRateUnit; }
    public BigDecimal getWorkHoursSalary() { return workHoursSalary; }
    public void setWorkHoursSalary(BigDecimal workHoursSalary) { this.workHoursSalary = workHoursSalary; }
    public BigDecimal getWorkHours() { return workHours; }
    public void setWorkHours(BigDecimal workHours) { this.workHours = workHours; }
    public BigDecimal getHourlyRate() { return hourlyRate; }
    public void setHourlyRate(BigDecimal hourlyRate) { this.hourlyRate = hourlyRate; }
    public BigDecimal getBadFruitRate() { return badFruitRate; }
    public void setBadFruitRate(BigDecimal badFruitRate) { this.badFruitRate = badFruitRate; }
    public BigDecimal getBadFruitRateStandard() { return badFruitRateStandard; }
    public void setBadFruitRateStandard(BigDecimal badFruitRateStandard) { this.badFruitRateStandard = badFruitRateStandard; }
    public BigDecimal getBadFruitReward() { return badFruitReward; }
    public void setBadFruitReward(BigDecimal badFruitReward) { this.badFruitReward = badFruitReward; }
    public BigDecimal getTotalSalary() { return totalSalary; }
    public void setTotalSalary(BigDecimal totalSalary) { this.totalSalary = totalSalary; }
    public List<HarvesterTaskDetail> getTaskDetails() { return taskDetails; }
    public void setTaskDetails(List<HarvesterTaskDetail> taskDetails) { this.taskDetails = taskDetails; }
}