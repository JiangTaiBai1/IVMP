package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 无人机运输任务Service接口
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
public interface IXmTaskDroneTransportService 
{
    /**
     * 查询无人机运输任务
     * 
     * @param taskId 无人机运输任务主键
     * @return 无人机运输任务
     */
    public XmTaskDroneTransport selectXmTaskDroneTransportByTaskId(String taskId);

    /**
     * 查询无人机运输任务列表
     * 
     * @param xmTaskDroneTransport 无人机运输任务
     * @return 无人机运输任务集合
     */
    public List<XmTaskDroneTransport> selectXmTaskDroneTransportList(XmTaskDroneTransport xmTaskDroneTransport);
    
    List<XmTaskDroneTransport> selectByOperatorId(String operatorId);
    
    List<XmTaskDroneTransport> selectPendingTasksByOperatorId(String operatorId);
    
    int acceptTask(String taskId, String operatorId);
    
    int rejectTask(String taskId, String operatorId, String rejectReason);
    
    /**
     * 起飞前检查（验证8项检查清单全部通过后才允许起飞）
     * 
     * @param taskId 任务ID
     * @param checklistJson 检查清单JSON（8项必检项）
     * @return 结果
     */
    int preflightCheck(String taskId, String checklistJson);
    
    int startFlight(String taskId);
    
    int completeFlight(String taskId, String flightLog);
    
    int reportException(String taskId, String exceptionType, String exceptionDescription);
    
    Map<String, Object> getTaskDetailWithDrone(String taskId);
    
    int updateDroneStatusOnTaskStart(String taskId, String droneId);
    
    int updateDroneStatusOnTaskComplete(String taskId, String droneId);
    
    List<XmDroneDevice> getAvailableDronesForTask(String taskType, Integer loadRequirement);
    
    /**
     * 记录飞行关键节点
     * 
     * @param taskId 任务ID
     * @param checkpointType 节点类型（arrival_collection/departure_transport/arrival_factory/takeoff/landing）
     * @param location 当前位置坐标（可选，格式："经度,纬度"）
     * @return 结果
     */
    int recordFlightCheckpoint(String taskId, String checkpointType, String location);
    
    int submitChecklist(String taskId, String checklistJson);
    
    int updateFlightTrajectory(String taskId, String trajectoryJson);
    
    int updateFlightLogData(String taskId, String batteryLog, String signalLog);
    
    int completeTaskWithConfirmation(String taskId, String completionChecklistJson, Integer actualLoad);
    
    int reportExceptionWithDetail(String taskId, String exceptionType, String exceptionDescription, String exceptionMeasure, String exceptionLocation, String exceptionPhotoUrl);
    
    int handleException(String taskId, String handlerId, String handleRemark, String handleStatus);

    /**
     * 新增无人机运输任务
     * 
     * @param xmTaskDroneTransport 无人机运输任务
     * @return 结果
     */
    public int insertXmTaskDroneTransport(XmTaskDroneTransport xmTaskDroneTransport);

    /**
     * 修改无人机运输任务
     * 
     * @param xmTaskDroneTransport 无人机运输任务
     * @return 结果
     */
    public int updateXmTaskDroneTransport(XmTaskDroneTransport xmTaskDroneTransport);

    /**
     * 批量删除无人机运输任务
     * 
     * @param taskIds 需要删除的无人机运输任务主键集合
     * @return 结果
     */
    public int deleteXmTaskDroneTransportByTaskIds(String[] taskIds);

    /**
     * 删除无人机运输任务信息
     * 
     * @param taskId 无人机运输任务主键
     * @return 结果
     */
    public int deleteXmTaskDroneTransportByTaskId(String taskId);
}