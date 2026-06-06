package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.math.BigDecimal;
import java.util.Date;
import java.util.List;
import java.util.Map;
/**
 * 分果任务Service接口
 */
public interface IXmFruitSortingTaskService
{
    public XmFruitSortingTask selectXmFruitSortingTaskByTaskId(String taskId);

    public List<XmFruitSortingTask> selectXmFruitSortingTaskList(XmFruitSortingTask xmFruitSortingTask);

    public int insertXmFruitSortingTask(XmFruitSortingTask xmFruitSortingTask);

    public int updateXmFruitSortingTask(XmFruitSortingTask xmFruitSortingTask);

    public int deleteXmFruitSortingTaskByTaskIds(String[] taskIds);

    public int deleteXmFruitSortingTaskByTaskId(String taskId);

    /**
     * 分配分果任务负责人：更新分果任务表的 assignUserId，并同步更新 xm_task.principal_id。
     */
    public int assignSortingTask(String taskId, String assignUserId);
    
    List<XmFruitSortingTask> selectMyTasks(String userId);
    
    List<XmFruitSortingTask> selectPendingTasks(String userId);
    
    int acceptTask(String taskId, String userId);
    
    int rejectTask(String taskId, String userId, String rejectReason);
    
    int startTask(String taskId);
    
    int reportGradeResult(String taskId, String sortPhase, String sizeCategory, String grade, BigDecimal weight, BigDecimal badWeight);
    
    Map<String, Object> validatePhaseWeight(String taskId, BigDecimal reportedWeight, String sortPhase);
    
    int batchReportPhase1(String taskId, List<Map<String, Object>> sizeData);
    
    int batchReportPhase2(String taskId, String sizeCategory, List<Map<String, Object>> gradeData);
    
    Map<String, Object> getPhaseSummary(String taskId, String sortPhase);
    
    Map<String, Object> getAllPhaseSummary(String taskId);
    
    int completeTask(String taskId);

    int confirmComplete(String taskId);

    int reportException(String taskId, String exceptionType, String exceptionDescription);
    
    int escalateToDirector(String taskId, String reason);
}