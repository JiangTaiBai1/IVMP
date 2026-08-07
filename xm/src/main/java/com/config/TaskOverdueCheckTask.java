package com.config;

import com.domain.XmFruitInventory;
import com.domain.XmFruitSortingTask;
import com.domain.XmSysUser;
import com.domain.XmTask;
import com.domain.vo.TaskNotificationVo;
import com.mapper.XmFruitInventoryMapper;
import com.mapper.XmFruitSortingTaskMapper;
import com.mapper.XmSysUserMapper;
import com.mapper.XmTaskMapper;
import com.service.TaskNotificationService;
import com.service.impl.XmFruitSortingTaskServiceImpl;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.Date;
import java.util.List;

/**
 * 任务逾期检查定时任务
 */
@Component
public class TaskOverdueCheckTask {

    private static final Logger log = LoggerFactory.getLogger(TaskOverdueCheckTask.class);

    @Autowired
    private XmFruitSortingTaskServiceImpl xmFruitSortingTaskService;

    @Autowired
    private XmFruitInventoryMapper xmFruitInventoryMapper;
    
    @Autowired
    private XmFruitSortingTaskMapper xmFruitSortingTaskMapper;
    
    @Autowired
    private XmTaskMapper xmTaskMapper;
    
    @Autowired
    private XmSysUserMapper xmSysUserMapper;

    @Autowired
    private TaskNotificationService taskNotificationService;

    /**
     * 每小时检查一次任务逾期
     */
    @Scheduled(cron = "0 0 * * * ?")
    public void checkTaskOverdue() {
        try {
            xmFruitSortingTaskService.checkTaskOverdue();
        } catch (Exception e) {
            log.error("检查任务逾期失败", e);
        }
    }

    @Scheduled(cron = "0 0/5 * * * ?")
    public void checkInventoryWarning() {
        try {
            List<XmFruitInventory> inventoryList = xmFruitInventoryMapper.selectXmFruitInventoryList(new XmFruitInventory());
            
            for (XmFruitInventory inventory : inventoryList) {
                if (inventory.getFruitQuantity() != null && inventory.getSafeStock() != null &&
                    inventory.getFruitQuantity().compareTo(inventory.getSafeStock()) < 0) {
                    
                    TaskNotificationVo notification = new TaskNotificationVo();
                    notification.setNotificationType("inventory_warning");
                    notification.setInventoryId(inventory.getInventoryId());
                    notification.setFruitName(inventory.getFruitGrade());
                    notification.setCurrentQuantity(inventory.getFruitQuantity().intValue());
                    notification.setSafeStock(inventory.getSafeStock().intValue());
                    notification.setSafeStock(inventory.getSafeStock());
                    notification.setWarehouseName(inventory.getStorageLocation());
                    notification.setMessage("⚠️ 库存预警: " + inventory.getFruitGrade() + " 当前库存" + 
                        inventory.getFruitQuantity() + "低于安全库存" + inventory.getSafeStock());
                    notification.setAssignTime(new Date());
                    
                    taskNotificationService.notifyInventoryWarningToAllUsers(notification);
                }
            }
        } catch (Exception e) {
            log.error("检查任务超时提醒失败", e);
        }
    }
    
    @Scheduled(cron = "0 0/10 * * * ?")
    public void checkTaskTimeoutReminder() {
        try {
            XmFruitSortingTask query = new XmFruitSortingTask();
            List<XmFruitSortingTask> tasks = xmFruitSortingTaskMapper.selectXmFruitSortingTaskList(query);
            Date now = new Date();
            
            for (XmFruitSortingTask task : tasks) {
                // 只处理进行中状态的任务
                if ("1".equals(task.getSortStatus()) && task.getEstimatedCompletionTime() != null) {
                    long diff = now.getTime() - task.getEstimatedCompletionTime().getTime();
                    long oneHour = 60 * 60 * 1000;
                    long twentyFourHours = 24 * 60 * 60 * 1000;
                    
                    // 超时1小时以上但不足24小时，发送超时提醒
                    if (diff > oneHour && diff < twentyFourHours) {
                        XmTask mainTask = xmTaskMapper.selectXmTaskByTaskId(task.getTaskId());
                        
                        TaskNotificationVo notification = new TaskNotificationVo();
                        notification.setNotificationType("timeout_reminder");
                        notification.setTaskId(task.getTaskId());
                        notification.setTaskType("fruit_sorting");
                        notification.setTaskName(mainTask != null ? mainTask.getTaskName() : "分果任务");
                        notification.setTaskContent("任务预计完成时间已到，请尽快完成");
                        notification.setAssignUserId(task.getAssignUserId());
                        notification.setEstimatedCompletionTime(task.getEstimatedCompletionTime());
                        notification.setAssignTime(now);
                        notification.setMessage("⏰ 任务超时提醒: 您的分果任务已超过预计完成时间，请尽快处理！");
                        notification.setDirectorId(getDirectorId());
                        notification.setDirectorName(getDirectorName());
                        
                        taskNotificationService.notifyTaskTimeoutReminder(notification);
                    }
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
    
    private String getDirectorId() {
        try {
            XmSysUser query = new XmSysUser();
            query.setRoleId("director");
            List<XmSysUser> users = xmSysUserMapper.selectXmSysUserList(query);
            return users.isEmpty() ? null : users.get(0).getUserId();
        } catch (Exception e) {
            return null;
        }
    }
    
    private String getDirectorName() {
        try {
            XmSysUser query = new XmSysUser();
            query.setRoleId("director");
            List<XmSysUser> users = xmSysUserMapper.selectXmSysUserList(query);
            return users.isEmpty() ? null : users.get(0).getUserName();
        } catch (Exception e) {
            return null;
        }
    }
}