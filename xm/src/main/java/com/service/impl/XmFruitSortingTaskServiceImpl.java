package com.service.impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.common.*;
import com.domain.*;
import com.domain.vo.*;
import com.mapper.*;
import com.service.*;

import org.springframework.transaction.annotation.Transactional;

import com.utils.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

/**
 * 分果任务Service业务层处理
 */
@Service
public class XmFruitSortingTaskServiceImpl implements IXmFruitSortingTaskService
{
    @Autowired
    private XmFruitSortingTaskMapper xmFruitSortingTaskMapper;
    
    @Autowired
    private XmFruitSortingResultMapper xmFruitSortingResultMapper;

    @Autowired
    private XmTaskMapper xmTaskMapper;

    @Autowired
    private XmSysUserMapper xmSysUserMapper;

    @Autowired
    private IFinishedProductInventoryService finishedProductInventoryService;

    @Override
    public XmFruitSortingTask selectXmFruitSortingTaskByTaskId(String taskId)
    {
        return xmFruitSortingTaskMapper.selectXmFruitSortingTaskByTaskId(taskId);
    }

    @Override
    public List<XmFruitSortingTask> selectXmFruitSortingTaskList(XmFruitSortingTask xmFruitSortingTask)
    {
        return xmFruitSortingTaskMapper.selectXmFruitSortingTaskList(xmFruitSortingTask);
    }

    @Override
    public int insertXmFruitSortingTask(XmFruitSortingTask xmFruitSortingTask)
    {
        if (xmFruitSortingTask.getCreateTime() == null)
        {
            xmFruitSortingTask.setCreateTime(DateUtils.getNowDate());
        }
        if (xmFruitSortingTask.getUpdateTime() == null)
        {
            xmFruitSortingTask.setUpdateTime(DateUtils.getNowDate());
        }
        // 初始状态为待分配
        if (StringUtils.isBlank(xmFruitSortingTask.getSortStatus())) {
            xmFruitSortingTask.setSortStatus("0");
        }
        return xmFruitSortingTaskMapper.insertXmFruitSortingTask(xmFruitSortingTask);
    }

    @Override
    public int updateXmFruitSortingTask(XmFruitSortingTask xmFruitSortingTask)
    {
        xmFruitSortingTask.setUpdateTime(DateUtils.getNowDate());
        return xmFruitSortingTaskMapper.updateXmFruitSortingTask(xmFruitSortingTask);
    }

    @Override
    public int deleteXmFruitSortingTaskByTaskIds(String[] taskIds)
    {
        return xmFruitSortingTaskMapper.deleteXmFruitSortingTaskByTaskIds(taskIds);
    }

    @Override
    public int deleteXmFruitSortingTaskByTaskId(String taskId)
    {
        return xmFruitSortingTaskMapper.deleteXmFruitSortingTaskByTaskId(taskId);
    }

    @Autowired
    private TaskNotificationService taskNotificationService;
    
    @Autowired
    private com.service.IXmFruitInventoryService xmFruitInventoryService;

    @Override
    @Transactional
    public int assignSortingTask(String taskId, String assignUserId)
    {
        // 守卫：只允许对待分配状态的任务分配负责人
        XmFruitSortingTask existing = xmFruitSortingTaskMapper.selectXmFruitSortingTaskByTaskId(taskId);
        if (existing != null && !"0".equals(existing.getSortStatus())) {
            throw new ServiceException("只能对待分配状态的任务分配负责人，当前状态：" + existing.getSortStatus());
        }

        XmFruitSortingTask update = new XmFruitSortingTask();
        update.setTaskId(taskId);
        update.setAssignUserId(assignUserId);
        update.setUpdateTime(DateUtils.getNowDate());
        int rows = xmFruitSortingTaskMapper.updateXmFruitSortingTask(update);

        XmTask taskUpdate = new XmTask();
        taskUpdate.setTaskId(taskId);
        taskUpdate.setPrincipalId(assignUserId);
        taskUpdate.setUpdateTime(DateUtils.getNowDate());
        xmTaskMapper.updateXmTask(taskUpdate);

        // 添加：推送任务分配通知
        XmTask task = xmTaskMapper.selectXmTaskByTaskId(taskId);
        XmSysUser user = xmSysUserMapper.selectXmSysUserByUserId(assignUserId);

        TaskNotificationVo notification = new TaskNotificationVo();
        notification.setTaskId(taskId);
        notification.setTaskType("fruit_sorting");
        notification.setTaskName(task != null ? task.getTaskName() : "");
        notification.setTaskContent(task != null ? task.getTaskType() : "");
        notification.setAssignUserId(assignUserId);
        notification.setAssignUserName(user != null ? user.getUserName() : null);
        notification.setAssignTime(new Date());
        notification.setMessage("您有一个新的分果任务待处理");
        taskNotificationService.notifyTaskAssigned(notification);

        return rows;
    }

    /**
     * 开始分果任务（从待分配到进行中）
     */
    @Override
    @Transactional
    public int startTask(String taskId) {
        XmFruitSortingTask task = xmFruitSortingTaskMapper.selectXmFruitSortingTaskByTaskId(taskId);
        if (task == null) {
            throw new ServiceException("任务不存在");
        }

        if (!"0".equals(task.getSortStatus())) {
            throw new ServiceException("任务状态不正确，无法开始");
        }

        XmFruitSortingTask update = new XmFruitSortingTask();
        update.setTaskId(taskId);
        update.setSortStatus("1"); // 进行中
        update.setStartTime(new Date());
        update.setUpdateTime(new Date());

        int rows = xmFruitSortingTaskMapper.updateXmFruitSortingTask(update);

        // 更新主任务表状态
        XmTask taskUpdate = new XmTask();
        taskUpdate.setTaskId(taskId);
        taskUpdate.setTaskStatus("1"); // 进行中
        taskUpdate.setUpdateTime(new Date());
        xmTaskMapper.updateXmTask(taskUpdate);

        return rows;
    }

    /**
     * 上报分果结果（从进行中到待确认）
     * @deprecated 请使用 {@link #completeTask(String)}，功能等价且有完整的状态守卫和主表同步
     */
    @Deprecated
    @Transactional
    public int reportResult(String taskId) {
        XmFruitSortingTask task = xmFruitSortingTaskMapper.selectXmFruitSortingTaskByTaskId(taskId);
        if (task == null) {
            throw new ServiceException("任务不存在");
        }

        if (!"1".equals(task.getSortStatus())) {
            throw new ServiceException("任务状态不正确，无法上报结果");
        }

        XmFruitSortingTask update = new XmFruitSortingTask();
        update.setTaskId(taskId);
        update.setSortStatus("2"); // 待确认
        update.setEndTime(new Date());
        update.setUpdateTime(new Date());

        int rows = xmFruitSortingTaskMapper.updateXmFruitSortingTask(update);

        // 更新主任务表状态
        XmTask taskUpdate = new XmTask();
        taskUpdate.setTaskId(taskId);
        taskUpdate.setTaskStatus("2"); // 待确认
        taskUpdate.setUpdateTime(new Date());
        xmTaskMapper.updateXmTask(taskUpdate);

        return rows;
    }

    /**
     * 确认完成（从待确认到已完成，同时创建成品库存）
     */
    @Transactional
    public int confirmComplete(String taskId) {
        XmFruitSortingTask task = xmFruitSortingTaskMapper.selectXmFruitSortingTaskByTaskId(taskId);
        if (task == null) {
            throw new ServiceException("任务不存在");
        }

        if (!"2".equals(task.getSortStatus())) {
            throw new ServiceException("任务状态不正确，无法确认完成");
        }

        // ① 扣减原材料库存：先验证原材料充足，再创建成品
        if (task.getFruitType() != null && !task.getFruitType().isEmpty()) {
            XmFruitSortingResult resultQuery = new XmFruitSortingResult();
            resultQuery.setTaskId(taskId);
            List<XmFruitSortingResult> sortingResults = xmFruitSortingResultMapper.selectXmFruitSortingResultList(resultQuery);
            BigDecimal totalSortedWeight = BigDecimal.ZERO;
            for (XmFruitSortingResult r : sortingResults) {
                if (r.getWeight() != null) {
                    totalSortedWeight = totalSortedWeight.add(r.getWeight());
                }
            }
            // 先扣减原材料（不足则整个事务回滚，成品也不会入库）
            if (totalSortedWeight.compareTo(BigDecimal.ZERO) > 0) {
                int deducted = xmFruitInventoryService.deductByFruitType(task.getFruitType(), totalSortedWeight);
                if (deducted == 0) {
                    throw new ServiceException("原材料库存不足，无法完成确认。水果类型："
                        + task.getFruitType() + "，需扣减" + totalSortedWeight
                        + "kg，但无可用库存批次。请先补录库存或走损耗审批后重试。");
                }
            }
        }

        // ② 创建成品库存（原材料已扣减成功后才创建）
        finishedProductInventoryService.createFromSortingResult(taskId);

        // ③ 更新分果任务状态
        XmFruitSortingTask update = new XmFruitSortingTask();
        update.setTaskId(taskId);
        update.setSortStatus("3"); // 已完成
        update.setUpdateTime(new Date());
        int rows = xmFruitSortingTaskMapper.updateXmFruitSortingTask(update);

        // ④ 更新主任务表状态
        XmTask taskUpdate = new XmTask();
        taskUpdate.setTaskId(taskId);
        taskUpdate.setTaskStatus("3"); // 已完成
        taskUpdate.setUpdateTime(new Date());
        xmTaskMapper.updateXmTask(taskUpdate);
        return rows;
    }

    /**
     * 检查任务是否逾期
     */
    public void checkTaskOverdue() {
        // 只查询未完成的任务（待分配/进行中），避免全表扫描
        XmFruitSortingTask query = new XmFruitSortingTask();
        List<XmFruitSortingTask> tasks = xmFruitSortingTaskMapper.selectXmFruitSortingTaskList(query);
        Date now = new Date();
        long twentyFourHours = 24 * 60 * 60 * 1000;

        for (XmFruitSortingTask task : tasks) {
            // 只处理进行中和待分配状态的任务，跳过已完成/已逾期
            if (!"0".equals(task.getSortStatus()) && !"1".equals(task.getSortStatus())) {
                continue;
            }
            if (task.getEstimatedCompletionTime() != null) {
                long diff = now.getTime() - task.getEstimatedCompletionTime().getTime();
                if (diff > twentyFourHours) {
                    // 标记为逾期
                    XmFruitSortingTask update = new XmFruitSortingTask();
                    update.setTaskId(task.getTaskId());
                    update.setSortStatus("4"); // 逾期
                    update.setUpdateTime(new Date());
                    xmFruitSortingTaskMapper.updateXmFruitSortingTask(update);

                    // 更新主任务表状态
                    XmTask taskUpdate = new XmTask();
                    taskUpdate.setTaskId(task.getTaskId());
                    taskUpdate.setTaskStatus("4"); // 逾期
                    taskUpdate.setUpdateTime(new Date());
                    xmTaskMapper.updateXmTask(taskUpdate);

                    // 发送逾期通知
                    sendOverdueNotification(task);
                }
            }
        }
    }

    /**
     * 发送逾期通知
     */
    private void sendOverdueNotification(XmFruitSortingTask task) {
        XmTask mainTask = xmTaskMapper.selectXmTaskByTaskId(task.getTaskId());
        
        // 获取厂长ID
        String directorId = getDirectorId();
        String directorName = getDirectorName();
        
        TaskNotificationVo notification = new TaskNotificationVo();
        notification.setTaskId(task.getTaskId());
        notification.setTaskType("fruit_sorting");
        notification.setTaskName(mainTask != null ? mainTask.getTaskName() : "");
        notification.setTaskContent("任务已逾期，请及时处理");
        notification.setAssignUserId(task.getAssignUserId());
        notification.setAssignTime(new Date());
        notification.setMessage("⚠️ 分果任务已逾期超过24小时，需要人工介入处理！");
        notification.setDirectorId(directorId);
        notification.setDirectorName(directorName);
        notification.setEstimatedCompletionTime(task.getEstimatedCompletionTime());
        
        taskNotificationService.notifyTaskOverdue(notification);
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
    
    @Override
    public List<XmFruitSortingTask> selectMyTasks(String userId) {
        return xmFruitSortingTaskMapper.selectByAssignUserId(userId);
    }
    
    @Override
    public List<XmFruitSortingTask> selectPendingTasks(String userId) {
        return xmFruitSortingTaskMapper.selectPendingByAssignUserId(userId);
    }
    
    @Override
    @Transactional
    public int acceptTask(String taskId, String userId) {
        XmFruitSortingTask existing = xmFruitSortingTaskMapper.selectXmFruitSortingTaskByTaskId(taskId);
        if (existing == null) {
            throw new ServiceException("任务不存在");
        }
        // 守卫：只有待分配(0)才能接单
        if (!"0".equals(existing.getSortStatus())) {
            throw new ServiceException("任务状态不正确，无法接单。当前状态：" + existing.getSortStatus());
        }
        // 守卫：只能接分配给自己的单
        if (existing.getAssignUserId() != null && !existing.getAssignUserId().equals(userId)) {
            throw new ServiceException("只能接受分配给自己的任务");
        }

        // 仅设 assignStatus，不改变 sortStatus（接单 ≠ 开始作业）
        // sortStatus 由 startTask() 从 "0" 推进到 "1"
        XmFruitSortingTask task = new XmFruitSortingTask();
        task.setTaskId(taskId);
        task.setAssignStatus("1");
        task.setUpdateTime(DateUtils.getNowDate());
        return xmFruitSortingTaskMapper.updateXmFruitSortingTask(task);
    }
    
    @Override
    @Transactional
    public int rejectTask(String taskId, String userId, String rejectReason) {
        // 守卫：只允许对待分配状态的任务拒单
        XmFruitSortingTask existing = xmFruitSortingTaskMapper.selectXmFruitSortingTaskByTaskId(taskId);
        if (existing == null) {
            throw new ServiceException("任务不存在");
        }
        if (!"0".equals(existing.getSortStatus())) {
            throw new ServiceException("任务状态不正确，无法拒单。当前状态：" + existing.getSortStatus());
        }

        XmFruitSortingTask task = new XmFruitSortingTask();
        task.setTaskId(taskId);
        task.setAssignStatus("2");
        task.setRejectReason(rejectReason);
        task.setUpdateTime(DateUtils.getNowDate());
        return xmFruitSortingTaskMapper.updateXmFruitSortingTask(task);
    }
    
    @Override
    @Transactional
    public int reportGradeResult(String taskId, String sortPhase, String sizeCategory, String grade, BigDecimal weight, BigDecimal badWeight) {
        XmFruitSortingResult result = new XmFruitSortingResult();
        result.setResultId(IdUtils.fastUUID());
        result.setTaskId(taskId);
        result.setSortPhase(sortPhase);
        result.setSizeCategory(sizeCategory);
        result.setGrade(grade);
        result.setWeight(weight);
        result.setBadWeight(badWeight);
        result.setRecordTime(DateUtils.getNowDate());
        result.setRecordUserId(SecurityUtils.getUserId());
        return xmFruitSortingResultMapper.insertXmFruitSortingResult(result);
    }
    
    @Override
    public Map<String, Object> validatePhaseWeight(String taskId, BigDecimal reportedWeight, String sortPhase) {
        XmFruitSortingResult query = new XmFruitSortingResult();
        query.setTaskId(taskId);
        List<XmFruitSortingResult> existingResults = xmFruitSortingResultMapper.selectXmFruitSortingResultList(query);
        
        BigDecimal phase1Total = BigDecimal.ZERO;
        BigDecimal phase2Total = BigDecimal.ZERO;
        BigDecimal phase1BadTotal = BigDecimal.ZERO;
        BigDecimal phase2BadTotal = BigDecimal.ZERO;
        
        for (XmFruitSortingResult r : existingResults) {
            if ("1".equals(r.getSortPhase())) {
                phase1Total = phase1Total.add(r.getWeight() != null ? r.getWeight() : BigDecimal.ZERO);
                phase1BadTotal = phase1BadTotal.add(r.getBadWeight() != null ? r.getBadWeight() : BigDecimal.ZERO);
            } else if ("2".equals(r.getSortPhase())) {
                phase2Total = phase2Total.add(r.getWeight() != null ? r.getWeight() : BigDecimal.ZERO);
                phase2BadTotal = phase2BadTotal.add(r.getBadWeight() != null ? r.getBadWeight() : BigDecimal.ZERO);
            }
        }
        
        Map<String, Object> result = new java.util.HashMap<>();
        result.put("phase1Total", phase1Total);
        result.put("phase2Total", phase2Total);
        result.put("phase1BadTotal", phase1BadTotal);
        result.put("phase2BadTotal", phase2BadTotal);
        
        if ("1".equals(sortPhase)) {
            result.put("currentPhaseTotal", phase1Total);
            result.put("currentPhaseBadTotal", phase1BadTotal);
        } else {
            result.put("currentPhaseTotal", phase2Total);
            result.put("currentPhaseBadTotal", phase2BadTotal);
        }
        
        BigDecimal diff = phase1Total.subtract(phase2Total).abs();
        BigDecimal diffPercent = BigDecimal.ZERO;
        if (phase1Total.compareTo(BigDecimal.ZERO) > 0) {
            diffPercent = diff.divide(phase1Total, 4, BigDecimal.ROUND_HALF_UP).multiply(new BigDecimal("100"));
        }
        
        result.put("diff", diff);
        result.put("diffPercent", diffPercent);
        result.put("isValid", diffPercent.compareTo(new BigDecimal("5")) <= 0);
        result.put("warning", diffPercent.compareTo(new BigDecimal("5")) > 0 ? "阶段一与阶段二重量差异超过5%，请复核！" : null);
        
        return result;
    }
    
    @Override
    @Transactional
    public int batchReportPhase1(String taskId, List<Map<String, Object>> sizeData) {
        // 获取任务信息以填充fruitType和batchNo
        XmFruitSortingTask sortingTask = xmFruitSortingTaskMapper.selectXmFruitSortingTaskByTaskId(taskId);
        String fruitType = sortingTask != null ? sortingTask.getFruitType() : null;
        String batchNo = sortingTask != null ? sortingTask.getBatchNo() : null;
        
        int totalRows = 0;
        for (Map<String, Object> data : sizeData) {
            XmFruitSortingResult result = new XmFruitSortingResult();
            result.setResultId(IdUtils.fastUUID());
            result.setTaskId(taskId);
            result.setSortPhase("1");
            result.setSizeCategory((String) data.get("sizeCategory"));
            result.setGrade((String) data.get("sizeCategory"));
            result.setWeight(new BigDecimal(data.get("weight").toString()));
            Object badWeightObj = data.get("badWeight");
            result.setBadWeight(badWeightObj != null ? new BigDecimal(badWeightObj.toString()) : BigDecimal.ZERO);
            result.setFruitType(fruitType);
            result.setBatchNo(batchNo);
            result.setRecordTime(DateUtils.getNowDate());
            result.setRecordUserId(SecurityUtils.getUserId());
            totalRows += xmFruitSortingResultMapper.insertXmFruitSortingResult(result);
        }
        return totalRows;
    }
    
    @Override
    @Transactional
    public int batchReportPhase2(String taskId, String sizeCategory, List<Map<String, Object>> gradeData) {
        // 获取任务信息以填充fruitType和batchNo
        XmFruitSortingTask sortingTask = xmFruitSortingTaskMapper.selectXmFruitSortingTaskByTaskId(taskId);
        String fruitType = sortingTask != null ? sortingTask.getFruitType() : null;
        String batchNo = sortingTask != null ? sortingTask.getBatchNo() : null;
        
        int totalRows = 0;
        for (Map<String, Object> data : gradeData) {
            XmFruitSortingResult result = new XmFruitSortingResult();
            result.setResultId(IdUtils.fastUUID());
            result.setTaskId(taskId);
            result.setSortPhase("2");
            result.setSizeCategory(sizeCategory);
            result.setGrade((String) data.get("grade"));
            result.setWeight(new BigDecimal(data.get("weight").toString()));
            Object badWeightObj = data.get("badWeight");
            result.setBadWeight(badWeightObj != null ? new BigDecimal(badWeightObj.toString()) : BigDecimal.ZERO);
            result.setFruitType(fruitType);
            result.setBatchNo(batchNo);
            result.setRecordTime(DateUtils.getNowDate());
            result.setRecordUserId(SecurityUtils.getUserId());
            totalRows += xmFruitSortingResultMapper.insertXmFruitSortingResult(result);
        }
        return totalRows;
    }
    
    @Override
    public Map<String, Object> getPhaseSummary(String taskId, String sortPhase) {
        XmFruitSortingResult query = new XmFruitSortingResult();
        query.setTaskId(taskId);
        List<XmFruitSortingResult> results = xmFruitSortingResultMapper.selectXmFruitSortingResultList(query);
        
        BigDecimal totalWeight = BigDecimal.ZERO;
        BigDecimal totalBadWeight = BigDecimal.ZERO;
        Map<String, BigDecimal> categoryWeight = new java.util.LinkedHashMap<>();
        
        for (XmFruitSortingResult r : results) {
            if (sortPhase.equals(r.getSortPhase())) {
                BigDecimal weight = r.getWeight() != null ? r.getWeight() : BigDecimal.ZERO;
                BigDecimal badWeight = r.getBadWeight() != null ? r.getBadWeight() : BigDecimal.ZERO;
                totalWeight = totalWeight.add(weight);
                totalBadWeight = totalBadWeight.add(badWeight);
                
                String key = "1".equals(sortPhase) ? 
                    (r.getSizeCategory() != null ? r.getSizeCategory() : "other") : 
                    (r.getGrade() != null ? r.getGrade() : "other");
                categoryWeight.put(key, categoryWeight.getOrDefault(key, BigDecimal.ZERO).add(weight));
            }
        }
        
        Map<String, Object> summary = new java.util.HashMap<>();
        summary.put("sortPhase", sortPhase);
        summary.put("totalWeight", totalWeight);
        summary.put("totalBadWeight", totalBadWeight);
        summary.put("detail", categoryWeight);
        summary.put("recordCount", results.size());
        
        return summary;
    }
    
    @Override
    public Map<String, Object> getAllPhaseSummary(String taskId) {
        Map<String, Object> allSummary = new java.util.LinkedHashMap<>();
        
        Map<String, Object> phase1 = getPhaseSummary(taskId, "1");
        Map<String, Object> phase2 = getPhaseSummary(taskId, "2");
        
        allSummary.put("phase1", phase1);
        allSummary.put("phase2", phase2);
        
        BigDecimal phase1Total = (BigDecimal) phase1.get("totalWeight");
        BigDecimal phase2Total = (BigDecimal) phase2.get("totalWeight");
        
        BigDecimal diff = phase1Total.subtract(phase2Total).abs();
        BigDecimal diffPercent = BigDecimal.ZERO;
        if (phase1Total.compareTo(BigDecimal.ZERO) > 0) {
            diffPercent = diff.divide(phase1Total, 4, BigDecimal.ROUND_HALF_UP).multiply(new BigDecimal("100"));
        }
        
        allSummary.put("phase1Total", phase1Total);
        allSummary.put("phase2Total", phase2Total);
        allSummary.put("diff", diff);
        allSummary.put("diffPercent", diffPercent);
        allSummary.put("isConsistent", diffPercent.compareTo(new BigDecimal("5")) <= 0);
        
        BigDecimal phase1Bad = (BigDecimal) phase1.get("totalBadWeight");
        BigDecimal phase2Bad = (BigDecimal) phase2.get("totalBadWeight");
        allSummary.put("totalBadWeight", phase1Bad.add(phase2Bad));
        
        return allSummary;
    }
    
    @Override
    @Transactional
    public int completeTask(String taskId) {
        XmFruitSortingTask existing = xmFruitSortingTaskMapper.selectXmFruitSortingTaskByTaskId(taskId);
        if (existing == null) {
            throw new ServiceException("任务不存在");
        }
        // 只允许从"进行中"(1)转为"待确认"(2)，防止跳过阶段或回退
        if (!"1".equals(existing.getSortStatus())) {
            throw new ServiceException("任务状态不正确，无法标记完成。当前状态：" + existing.getSortStatus());
        }

        XmFruitSortingTask task = new XmFruitSortingTask();
        task.setTaskId(taskId);
        task.setSortStatus("2");
        task.setEndTime(DateUtils.getNowDate());
        task.setActualEndTime(DateUtils.getNowDate());
        task.setUpdateTime(DateUtils.getNowDate());
        int rows = xmFruitSortingTaskMapper.updateXmFruitSortingTask(task);

        // 同步主任务表状态
        XmTask taskUpdate = new XmTask();
        taskUpdate.setTaskId(taskId);
        taskUpdate.setTaskStatus("2");
        taskUpdate.setUpdateTime(DateUtils.getNowDate());
        xmTaskMapper.updateXmTask(taskUpdate);

        // 通知厂长：分果已完成，等待确认
        sendCompletionNotification(taskId);

        return rows;
    }

    /**
     * 分果完成通知：通知厂长去确认
     */
    private void sendCompletionNotification(String taskId) {
        XmTask mainTask = xmTaskMapper.selectXmTaskByTaskId(taskId);
        String directorId = getDirectorId();
        if (directorId == null) {
            return;
        }
        TaskNotificationVo notification = new TaskNotificationVo();
        notification.setTaskId(taskId);
        notification.setTaskType("fruit_sorting");
        notification.setTaskName(mainTask != null ? mainTask.getTaskName() : "");
        notification.setTaskContent("分果已完成，请确认验收并入库");
        notification.setAssignUserId(directorId);
        notification.setAssignUserName(getDirectorName());
        notification.setAssignTime(new Date());
        notification.setMessage("分果任务已完成，请前往确认验收");
        taskNotificationService.notifyTaskAssigned(notification);
    }
    
    @Override
    @Transactional
    public int reportException(String taskId, String exceptionType, String exceptionDescription) {
        XmFruitSortingTask task = new XmFruitSortingTask();
        task.setTaskId(taskId);
        task.setExceptionType(exceptionType);
        task.setExceptionDescription(exceptionDescription);
        task.setExceptionStatus("1");
        task.setUpdateTime(DateUtils.getNowDate());
        return xmFruitSortingTaskMapper.updateXmFruitSortingTask(task);
    }
    
    @Override
    @Transactional
    public int escalateToDirector(String taskId, String reason) {
        XmFruitSortingTask task = new XmFruitSortingTask();
        task.setTaskId(taskId);
        task.setEscalateStatus("1");
        task.setExceptionDescription(reason);
        task.setUpdateTime(DateUtils.getNowDate());
        int rows = xmFruitSortingTaskMapper.updateXmFruitSortingTask(task);
        
        if (rows > 0) {
            XmSysUser query = new XmSysUser();
            query.setRoleId("director");
            List<XmSysUser> directors = xmSysUserMapper.selectXmSysUserList(query);
            if (directors != null && !directors.isEmpty()) {
                TaskNotificationVo notification = new TaskNotificationVo();
                notification.setTaskId(taskId);
                notification.setTaskType("fruit_sorting_exception");
                notification.setMessage("分果任务【" + taskId + "】异常升级：" + reason);
                notification.setAssignUserId(directors.get(0).getUserId());
                taskNotificationService.notifyTaskAssigned(notification);
            }
        }
        return rows;
    }
}