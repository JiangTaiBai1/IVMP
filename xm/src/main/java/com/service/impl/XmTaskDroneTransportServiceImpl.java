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
import com.mapper.XmDroneDeviceMapper;
import com.service.*;
import com.service.TaskNotificationService;
import com.service.*;

import org.springframework.transaction.annotation.Transactional;
import com.service.IXmConsumableUsageService;
import com.service.IXmSysUserService;
import com.utils.DateUtils;
import com.utils.*;
import com.utils.IdUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.utils.SecurityUtils;


/**
 * 无人机运输任务Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmTaskDroneTransportServiceImpl implements IXmTaskDroneTransportService 
{
    @Autowired
    private XmTaskDroneTransportMapper xmTaskDroneTransportMapper;
    
    @Autowired
    private XmDroneDeviceMapper xmDroneDeviceMapper;
    
    @Autowired
    private TaskNotificationService taskNotificationService;

    /**
     * 查询无人机运输任务
     * 
     * @param taskId 无人机运输任务主键
     * @return 无人机运输任务
     */
    @Override
    public XmTaskDroneTransport selectXmTaskDroneTransportByTaskId(String taskId)
    {
        return xmTaskDroneTransportMapper.selectXmTaskDroneTransportByTaskId(taskId);
    }

    /**
     * 查询无人机运输任务列表
     * 
     * @param xmTaskDroneTransport 无人机运输任务
     * @return 无人机运输任务
     */
    @Override
    public List<XmTaskDroneTransport> selectXmTaskDroneTransportList(XmTaskDroneTransport xmTaskDroneTransport)
    {
        return xmTaskDroneTransportMapper.selectXmTaskDroneTransportList(xmTaskDroneTransport);
    }

    /**
     * 新增无人机运输任务
     * 
     * @param xmTaskDroneTransport 无人机运输任务
     * @return 结果
     */
    @Override
    public int insertXmTaskDroneTransport(XmTaskDroneTransport xmTaskDroneTransport)
    {
        if (xmTaskDroneTransport.getTaskId() == null || xmTaskDroneTransport.getTaskId().isEmpty()) {
            xmTaskDroneTransport.setTaskId(IdUtils.fastSimpleUUID());
        }
        if (xmTaskDroneTransport.getPlanId() == null || xmTaskDroneTransport.getPlanId().isEmpty()) {
            xmTaskDroneTransport.setPlanId(xmTaskDroneTransport.getTaskId());
        }
        if (xmTaskDroneTransport.getTakeoffLandAddr() == null || xmTaskDroneTransport.getTakeoffLandAddr().isEmpty()) {
            xmTaskDroneTransport.setTakeoffLandAddr(xmTaskDroneTransport.getStartPoint());
        }
        if (xmTaskDroneTransport.getFlightRoute() == null || xmTaskDroneTransport.getFlightRoute().isEmpty()) {
            xmTaskDroneTransport.setFlightRoute(xmTaskDroneTransport.getStartPoint() + " → " + xmTaskDroneTransport.getEndPoint());
        }
        if (xmTaskDroneTransport.getCreateTime() == null) {
            xmTaskDroneTransport.setCreateTime(new Date());
        }
        if (xmTaskDroneTransport.getTaskStatus() == null) {
            xmTaskDroneTransport.setTaskStatus("0");
        }
        if (xmTaskDroneTransport.getTakeoffLandAddr() == null || xmTaskDroneTransport.getTakeoffLandAddr().isEmpty()) {
            xmTaskDroneTransport.setTakeoffLandAddr(xmTaskDroneTransport.getStartPoint());
        }
        if (xmTaskDroneTransport.getFlightRoute() == null || xmTaskDroneTransport.getFlightRoute().isEmpty()) {
            String route = xmTaskDroneTransport.getStartPoint();
            if (xmTaskDroneTransport.getEndPoint() != null && !xmTaskDroneTransport.getEndPoint().isEmpty()) {
                route += " → " + xmTaskDroneTransport.getEndPoint();
            }
            xmTaskDroneTransport.setFlightRoute(route);
        }
        if (xmTaskDroneTransport.getTakeoffLandAddr() == null) {
            xmTaskDroneTransport.setTakeoffLandAddr("");
        }
        return xmTaskDroneTransportMapper.insertXmTaskDroneTransport(xmTaskDroneTransport);
    }

    /**
     * 修改无人机运输任务
     * 
     * @param xmTaskDroneTransport 无人机运输任务
     * @return 结果
     */
    @Override
    public int updateXmTaskDroneTransport(XmTaskDroneTransport xmTaskDroneTransport)
    {
        return xmTaskDroneTransportMapper.updateXmTaskDroneTransport(xmTaskDroneTransport);
    }

    /**
     * 批量删除无人机运输任务
     * 
     * @param taskIds 需要删除的无人机运输任务主键
     * @return 结果
     */
    @Override
    public int deleteXmTaskDroneTransportByTaskIds(String[] taskIds)
    {
        return xmTaskDroneTransportMapper.deleteXmTaskDroneTransportByTaskIds(taskIds);
    }

    /**
     * 删除无人机运输任务信息
     * 
     * @param taskId 无人机运输任务主键
     * @return 结果
     */
    @Override
    public int deleteXmTaskDroneTransportByTaskId(String taskId)
    {
        return xmTaskDroneTransportMapper.deleteXmTaskDroneTransportByTaskId(taskId);
    }
    
    @Override
    public List<XmTaskDroneTransport> selectByOperatorId(String operatorId) {
        return xmTaskDroneTransportMapper.selectByOperatorId(operatorId);
    }
    
    @Override
    public List<XmTaskDroneTransport> selectPendingTasksByOperatorId(String operatorId) {
        return xmTaskDroneTransportMapper.selectPendingTasksByOperatorId(operatorId);
    }
    
    @Override
    public int acceptTask(String taskId, String operatorId) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setOperatorId(operatorId);
        task.setAssignStatus("1");
        task.setTaskStatus("1");
        task.setUpdateTime(new Date());
        return xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
    }
    
    @Override
    public int rejectTask(String taskId, String operatorId, String rejectReason) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setOperatorId(operatorId);
        task.setAssignStatus("2");
        task.setRejectReason(rejectReason);
        task.setUpdateTime(new Date());
        return xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
    }
    
    @Override
    public int preflightCheck(String taskId) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setPreflightStatus("1");
        task.setUpdateTime(new Date());
        return xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
    }
    
    @Override
    public int startFlight(String taskId) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setTaskStatus("2");
        task.setStartTime(new Date());
        task.setUpdateTime(new Date());
        return xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
    }
    
    @Override
    public int completeFlight(String taskId, String flightLog) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setTaskStatus("3");
        task.setEndTime(new Date());
        task.setCompleteTime(new Date());
        task.setFlightLog(flightLog);
        task.setUpdateTime(new Date());
        return xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
    }
    
    @Override
    public int reportException(String taskId, String exceptionType, String exceptionDescription) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setExceptionType(exceptionType);
        task.setExceptionDescription(exceptionDescription);
        task.setTaskStatus("4");
        task.setUpdateTime(new Date());
        return xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
    }
    
    @Override
    public Map<String, Object> getTaskDetailWithDrone(String taskId) {
        Map<String, Object> result = new java.util.HashMap<>();
        XmTaskDroneTransport task = xmTaskDroneTransportMapper.selectXmTaskDroneTransportByTaskId(taskId);
        if (task != null && task.getDroneId() != null) {
            XmDroneDevice drone = xmDroneDeviceMapper.selectXmDroneDeviceByDroneId(task.getDroneId());
            result.put("task", task);
            result.put("drone", drone);
        } else {
            result.put("task", task);
            result.put("drone", null);
        }
        return result;
    }
    
    @Override
    public int updateDroneStatusOnTaskStart(String taskId, String droneId) {
        XmDroneDevice drone = new XmDroneDevice();
        drone.setDroneId(droneId);
        drone.setStatus("1");
        drone.setLastOutTime(new Date());
        return xmDroneDeviceMapper.updateXmDroneDevice(drone);
    }
    
    @Override
    public int updateDroneStatusOnTaskComplete(String taskId, String droneId) {
        XmDroneDevice drone = new XmDroneDevice();
        drone.setDroneId(droneId);
        drone.setStatus("0");
        drone.setLastInTime(new Date());
        return xmDroneDeviceMapper.updateXmDroneDevice(drone);
    }
    
    @Override
    public List<XmDroneDevice> getAvailableDronesForTask(String taskType, Integer loadRequirement) {
        XmDroneDevice query = new XmDroneDevice();
        query.setStatus("0");
        List<XmDroneDevice> drones = xmDroneDeviceMapper.selectXmDroneDeviceList(query);
        if (loadRequirement != null) {
            drones.removeIf(d -> d.getLoadCapacity() != null && d.getLoadCapacity() < loadRequirement);
        }
        return drones;
    }
    
    @Override
    public int recordFlightCheckpoint(String taskId, String checkpointType) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setUpdateTime(new Date());
        
        switch (checkpointType) {
            case "arrival_collection":
                task.setArrivalCollectionTime(new Date());
                break;
            case "departure_transport":
                task.setDepartureTransportTime(new Date());
                break;
            case "arrival_factory":
                task.setArrivalFactoryTime(new Date());
                break;
            case "takeoff":
                task.setActualTakeoffTime(new Date());
                break;
            case "landing":
                task.setActualLandingTime(new Date());
                break;
            default:
                return 0;
        }
        return xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
    }
    
    @Override
    public int submitChecklist(String taskId, String checklistJson) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setChecklistJson(checklistJson);
        task.setCheckTime(new Date());
        task.setCheckOperatorId(SecurityUtils.getUsername());
        task.setUpdateTime(new Date());
        return xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
    }
    
    @Override
    public int updateFlightTrajectory(String taskId, String trajectoryJson) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setFlightTrajectoryJson(trajectoryJson);
        task.setUpdateTime(new Date());
        return xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
    }
    
    @Override
    public int updateFlightLogData(String taskId, String batteryLog, String signalLog) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setBatteryLogJson(batteryLog);
        task.setSignalLogJson(signalLog);
        task.setUpdateTime(new Date());
        return xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
    }
    
    @Override
    public int completeTaskWithConfirmation(String taskId, String completionChecklistJson, Integer actualLoad) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setTaskStatus("3");
        task.setFinishStatus("1");
        task.setCompletionChecklistJson(completionChecklistJson);
        task.setActualLoad(actualLoad);
        task.setCompleteTime(new Date());
        task.setUpdateTime(new Date());
        
        int rows = xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
        
        if (rows > 0) {
            XmTaskDroneTransport currentTask = xmTaskDroneTransportMapper.selectXmTaskDroneTransportByTaskId(taskId);
            if (currentTask != null && currentTask.getDroneId() != null) {
                updateDroneStatusOnTaskComplete(taskId, currentTask.getDroneId());
            }
        }
        return rows;
    }
    
    @Override
    public int reportExceptionWithDetail(String taskId, String exceptionType, String exceptionDescription, 
            String exceptionMeasure, String exceptionLocation, String exceptionPhotoUrl) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setTaskStatus("4");
        task.setExceptionType(exceptionType);
        task.setExceptionDescription(exceptionDescription);
        task.setExceptionMeasure(exceptionMeasure);
        task.setExceptionLocation(exceptionLocation);
        task.setExceptionPhotoUrl(exceptionPhotoUrl);
        task.setExceptionStatus("0");
        task.setUpdateTime(new Date());
        
        int rows = xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
        
        if (rows > 0) {
            TaskNotificationVo notification = new TaskNotificationVo();
            notification.setTaskId(taskId);
            notification.setTaskType("drone");
            notification.setTitle("无人机任务异常");
            notification.setContent("任务【" + taskId + "】发生异常：" + exceptionDescription);
            notification.setCreateTime(new Date());
            
            if ("2".equals(exceptionType)) {
                notification.setAssignUserId("operator");
                notification.setPriority("1");
                taskNotificationService.notifyDroneException(notification);
                
                TaskNotificationVo directorNotification = new TaskNotificationVo();
                directorNotification.setTaskId(taskId);
                directorNotification.setTaskType("drone");
                directorNotification.setTitle("【严重】无人机飞行事故");
                directorNotification.setContent("任务【" + taskId + "】发生飞行事故，需要立即处理！位置：" + exceptionLocation);
                directorNotification.setCreateTime(new Date());
                directorNotification.setPriority("2");
                
                List<String> directors = new ArrayList<>();
                directors.add("director");
                taskNotificationService.notifyDroneExceptionToAllDirectors(directorNotification, directors);
            } else {
                notification.setAssignUserId("harvest_director");
                notification.setPriority("0");
                taskNotificationService.notifyDroneException(notification);
            }
        }
        return rows;
    }
    
    @Override
    public int handleException(String taskId, String handlerId, String handleRemark, String handleStatus) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setExceptionHandlerId(handlerId);
        task.setExceptionHandleRemark(handleRemark);
        task.setExceptionStatus(handleStatus);
        task.setExceptionHandleTime(new Date());
        task.setUpdateTime(new Date());
        return xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
    }
}