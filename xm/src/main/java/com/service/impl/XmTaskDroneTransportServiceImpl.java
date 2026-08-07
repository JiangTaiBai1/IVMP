package com.service.impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Date;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONObject;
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
    
    /**
     * 起飞前8项必检清单
     */
    private static final List<String> MANDATORY_CHECKLIST_ITEMS = Arrays.asList(
        "机身结构完好",
        "电池电量充足",
        "GPS信号正常",
        "遥控器信号正常", 
        "螺旋桨完好",
        "摄像头传感器正常",
        "起降区域安全",
        "气象条件符合"
    );

    @Override
    public int preflightCheck(String taskId, String checklistJson) {
        // 1. 验证任务存在
        XmTaskDroneTransport currentTask = xmTaskDroneTransportMapper.selectXmTaskDroneTransportByTaskId(taskId);
        if (currentTask == null) {
            throw new ServiceException("任务不存在");
        }

        // 任务状态守卫：已完成或已取消的任务不允许重新检查
        if ("3".equals(currentTask.getTaskStatus())) {
            throw new ServiceException("任务已完成，无法重新提交起飞前检查");
        }
        if ("2".equals(currentTask.getFinishStatus())) {
            throw new ServiceException("任务已取消，无法提交起飞前检查");
        }

        // 2. 解析检查清单JSON，验证所有8项必检项均已通过
        if (StringUtils.isBlank(checklistJson)) {
            throw new ServiceException("起飞前检查清单不能为空，请先完成8项必检项");
        }
        
        try {
            JSONObject checklist = JSON.parseObject(checklistJson);
            List<String> uncheckedItems = new ArrayList<>();
            List<String> missingItems = new ArrayList<>();
            
            for (String item : MANDATORY_CHECKLIST_ITEMS) {
                if (!checklist.containsKey(item)) {
                    missingItems.add(item);
                } else {
                    Object value = checklist.get(item);
                    boolean checked = false;
                    if (value instanceof Boolean) {
                        checked = (Boolean) value;
                    } else if (value instanceof String) {
                        checked = "true".equalsIgnoreCase((String) value) || "1".equals(value);
                    } else if (value instanceof Number) {
                        checked = ((Number) value).intValue() == 1;
                    }
                    if (!checked) {
                        uncheckedItems.add(item);
                    }
                }
            }
            
            if (!missingItems.isEmpty()) {
                throw new ServiceException("起飞前检查清单缺少以下必检项：" + String.join("、", missingItems));
            }
            if (!uncheckedItems.isEmpty()) {
                throw new ServiceException("以下必检项未通过：" + String.join("、", uncheckedItems) + "，请确认所有检查项均已完成");
            }
        } catch (ServiceException e) {
            throw e;
        } catch (Exception e) {
            throw new ServiceException("检查清单格式无效，请提交正确的JSON格式数据");
        }
        
        // 3. 保存检查清单并标记已检查
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setPreflightStatus("1");
        task.setChecklistJson(checklistJson);
        task.setCheckTime(new Date());
        task.setCheckOperatorId(SecurityUtils.getUsername());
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
    public int recordFlightCheckpoint(String taskId, String checkpointType, String location) {
        XmTaskDroneTransport task = new XmTaskDroneTransport();
        task.setTaskId(taskId);
        task.setUpdateTime(new Date());
        
        // 兼容旧调用（允许不传值）
        String loc = (location != null && !location.isEmpty()) ? location : "";

        // 位置坐标格式校验（如果是 takeoff/landing 且提供了位置）
        if (!loc.isEmpty() && ("takeoff".equals(checkpointType) || "landing".equals(checkpointType))) {
            if (!loc.matches("^-?\\d{1,3}\\.\\d+,\\s?-?\\d{1,3}\\.\\d+$")) {
                throw new ServiceException("位置坐标格式无效，应为 \"经度,纬度\"，如 \"116.40,39.90\"");
            }
        }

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
                if (!loc.isEmpty()) {
                    task.setStartPoint(loc);
                }
                break;
            case "landing":
                task.setActualLandingTime(new Date());
                if (!loc.isEmpty()) {
                    task.setEndPoint(loc);
                }
                break;
            default:
                return 0;
        }
        
        // 将节点打卡记录追加到飞行日志中
        XmTaskDroneTransport currentTask = xmTaskDroneTransportMapper.selectXmTaskDroneTransportByTaskId(taskId);
        if (currentTask != null) {
            String timestamp = new java.text.SimpleDateFormat("HH:mm:ss").format(new Date());
            String locationStr = loc.isEmpty() ? "" : "，位置：" + loc;
            String logEntry = String.format("[%s] 节点：%s%s\n", timestamp, getCheckpointTypeName(checkpointType), locationStr);
            String existingLog = currentTask.getFlightLog() != null ? currentTask.getFlightLog() : "";
            task.setFlightLog(existingLog + logEntry);
        }
        
        return xmTaskDroneTransportMapper.updateXmTaskDroneTransport(task);
    }
    
    /**
     * 获取节点类型中文名称
     */
    private String getCheckpointTypeName(String type) {
        switch (type) {
            case "arrival_collection": return "到达集货点";
            case "departure_transport": return "起飞运输";
            case "arrival_factory": return "到达分果厂";
            case "takeoff": return "起飞";
            case "landing": return "降落";
            default: return type;
        }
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