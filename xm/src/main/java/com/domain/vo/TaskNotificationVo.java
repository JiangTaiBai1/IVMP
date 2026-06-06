package com.domain.vo;

import java.io.Serializable;
import java.util.Date;

public class TaskNotificationVo implements Serializable {

    private static final long serialVersionUID = 1L;

    private String notificationType;
    private String taskId;
    private String taskType;
    private String taskName;
    private String taskContent;
    private String assignUserId;
    private String assignUserName;
    private Date assignTime;
    private String message;
    
    private String title;
    private String content;
    private String receiverId;
    private String priority;
    private Date createTime;

    public String getNotificationType() { return notificationType; }
    public void setNotificationType(String notificationType) { this.notificationType = notificationType; }
    public String getTaskId() { return taskId; }
    public void setTaskId(String taskId) { this.taskId = taskId; }
    public String getTaskType() { return taskType; }
    public void setTaskType(String taskType) { this.taskType = taskType; }
    public String getTaskName() { return taskName; }
    public void setTaskName(String taskName) { this.taskName = taskName; }
    public String getTaskContent() { return taskContent; }
    public void setTaskContent(String taskContent) { this.taskContent = taskContent; }
    public String getAssignUserId() { return assignUserId; }
    public void setAssignUserId(String assignUserId) { this.assignUserId = assignUserId; }
    public String getAssignUserName() { return assignUserName; }
    public void setAssignUserName(String assignUserName) { this.assignUserName = assignUserName; }
    public Date getAssignTime() { return assignTime; }
    public void setAssignTime(Date assignTime) { this.assignTime = assignTime; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getReceiverId() { return receiverId; }
    public void setReceiverId(String receiverId) { this.receiverId = receiverId; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public Date getCreateTime() { return createTime; }
    public void setCreateTime(Date createTime) { this.createTime = createTime; }
    
    // 库存预警专用字段
    private String inventoryId;
    private String fruitName;
    private Integer currentQuantity;
    private Integer safeStock;
    private String warehouseName;
    
    public String getInventoryId() { return inventoryId; }
    public void setInventoryId(String inventoryId) { this.inventoryId = inventoryId; }
    public String getFruitName() { return fruitName; }
    public void setFruitName(String fruitName) { this.fruitName = fruitName; }
    public Integer getCurrentQuantity() { return currentQuantity; }
    public void setCurrentQuantity(Integer currentQuantity) { this.currentQuantity = currentQuantity; }
    public Integer getSafeStock() { return safeStock; }
    public void setSafeStock(Integer safeStock) { this.safeStock = safeStock; }
    public String getWarehouseName() { return warehouseName; }
    public void setWarehouseName(String warehouseName) { this.warehouseName = warehouseName; }
    
    // 任务超时/逾期专用字段
    private Date estimatedCompletionTime;
    private String directorId;
    private String directorName;
    private String notifyType; // reminder: 超时提醒, overdue: 逾期
    
    public Date getEstimatedCompletionTime() { return estimatedCompletionTime; }
    public void setEstimatedCompletionTime(Date estimatedCompletionTime) { this.estimatedCompletionTime = estimatedCompletionTime; }
    public String getDirectorId() { return directorId; }
    public void setDirectorId(String directorId) { this.directorId = directorId; }
    public String getDirectorName() { return directorName; }
    public void setDirectorName(String directorName) { this.directorName = directorName; }
    public String getNotifyType() { return notifyType; }
    public void setNotifyType(String notifyType) { this.notifyType = notifyType; }
}