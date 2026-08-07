package com.service.impl;

import com.utils.IdUtils;
import com.utils.SecurityUtils;
import com.common.ServiceException;
import com.domain.XmDailyReport;
import com.domain.XmExceptionReport;
import com.domain.XmHarvesterTask;
import com.domain.XmTaskAllocation;
import com.domain.XmTaskPlan;
import com.mapper.XmDailyReportMapper;
import com.mapper.XmExceptionReportMapper;
import com.mapper.XmHarvesterTaskMapper;
import com.mapper.XmTaskAllocationMapper;
import com.mapper.XmTaskPlanMapper;
import com.service.IXmDailyReportService;
import com.utils.DateUtils;
import com.utils.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.SimpleDateFormat;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 日报上报Service业务层处理
 */
@Service
public class XmDailyReportServiceImpl implements IXmDailyReportService
{
    private static final Logger logger = LoggerFactory.getLogger(XmDailyReportServiceImpl.class);
    
    @Autowired
    private XmDailyReportMapper xmDailyReportMapper;
    
    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private XmHarvesterTaskMapper xmHarvesterTaskMapper;

    @Autowired
    private XmExceptionReportMapper xmExceptionReportMapper;

    @Autowired
    private XmTaskAllocationMapper xmTaskAllocationMapper;

    @Autowired
    private XmTaskPlanMapper xmTaskPlanMapper;

    @Override
    public XmDailyReport selectXmDailyReportByReportId(String reportId)
    {
        logger.info("查询日报，reportId: {}", reportId);
        XmDailyReport report = xmDailyReportMapper.selectXmDailyReportByReportId(reportId);
        logger.info("查询日报结果: {}", report);
        return report;
    }

    @Override
    public List<XmDailyReport> selectXmDailyReportList(XmDailyReport xmDailyReport)
    {
        logger.info("查询日报列表，参数: {}", xmDailyReport);
        List<XmDailyReport> reports = xmDailyReportMapper.selectXmDailyReportList(xmDailyReport);
        logger.info("查询日报列表结果数量: {}", reports.size());
        return reports;
    }

    @Override
    @Transactional
    public int insertXmDailyReport(XmDailyReport xmDailyReport)
    {
        logger.info("新增日报，参数: {}", xmDailyReport);
        
        if (xmDailyReport == null) {
            throw new ServiceException("日报信息不能为空");
        }
        if (StringUtils.isBlank(xmDailyReport.getReporterId())) {
            throw new ServiceException("报告人ID不能为空");
        }
        if (xmDailyReport.getReportDate() == null) {
            throw new ServiceException("报告日期不能为空");
        }
        
        if (xmDailyReport != null && StringUtils.isBlank(xmDailyReport.getReportId()))
        {
            xmDailyReport.setReportId(IdUtils.fastUUID());
        }
        if (StringUtils.isBlank(xmDailyReport.getReportStatus())) {
            xmDailyReport.setReportStatus("0");
        }
        if (StringUtils.isBlank(xmDailyReport.getEquipmentConfirmStatus())) {
            xmDailyReport.setEquipmentConfirmStatus("0");
        }
        xmDailyReport.setCreateTime(DateUtils.getNowDate());
        xmDailyReport.setUpdateTime(DateUtils.getNowDate());
        int rows = xmDailyReportMapper.insertXmDailyReport(xmDailyReport);
        logger.info("新增日报结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int updateXmDailyReport(XmDailyReport xmDailyReport)
    {
        logger.info("修改日报，参数: {}", xmDailyReport);
        
        if (xmDailyReport == null) {
            throw new ServiceException("日报信息不能为空");
        }
        if (StringUtils.isBlank(xmDailyReport.getReportId())) {
            throw new ServiceException("日报ID不能为空");
        }
        
        xmDailyReport.setUpdateTime(DateUtils.getNowDate());
        int rows = xmDailyReportMapper.updateXmDailyReport(xmDailyReport);
        logger.info("修改日报结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int deleteXmDailyReportByReportIds(String[] reportIds)
    {
        logger.info("批量删除日报，reportIds: {}", (Object) reportIds);
        int rows = xmDailyReportMapper.deleteXmDailyReportByReportIds(reportIds);
        logger.info("批量删除日报结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int deleteXmDailyReportByReportId(String reportId)
    {
        logger.info("删除日报，reportId: {}", reportId);
        int rows = xmDailyReportMapper.deleteXmDailyReportByReportId(reportId);
        logger.info("删除日报结果: {}", rows);
        return rows;
    }

    @Override
    public XmDailyReport selectByReportDate(Date reportDate)
    {
        logger.info("根据日期查询日报，reportDate: {}", reportDate);
        XmDailyReport report = xmDailyReportMapper.selectByReportDate(reportDate);
        logger.info("根据日期查询日报结果: {}", report);
        return report;
    }

    @Override
    public List<XmDailyReport> selectByReportStatus(String reportStatus)
    {
        logger.info("根据状态查询日报，reportStatus: {}", reportStatus);
        List<XmDailyReport> reports = xmDailyReportMapper.selectByReportStatus(reportStatus);
        logger.info("根据状态查询日报结果数量: {}", reports.size());
        return reports;
    }

    @Override
    public List<XmDailyReport> selectByEquipmentConfirmStatus(String equipmentConfirmStatus)
    {
        logger.info("根据设备状态确认状态查询日报，equipmentConfirmStatus: {}", equipmentConfirmStatus);
        List<XmDailyReport> reports = xmDailyReportMapper.selectByEquipmentConfirmStatus(equipmentConfirmStatus);
        logger.info("根据设备状态确认状态查询日报结果数量: {}", reports.size());
        return reports;
    }

    /**
     * 计算当日资源使用（从数据库真实查询）
     * 统计当日调用的采摘工、搬运工、无人机操作员、司机人数及无人机、车辆数量
     */
    @Override
    public XmDailyReport calculateDailyResourceUsage(Date reportDate)
    {
        logger.info("计算当日资源使用，reportDate: {}", reportDate);
        XmDailyReport report = new XmDailyReport();

        try {
            // 1. 从 xm_harvester_task 统计当日参与采摘的人员
            XmHarvesterTask harvesterQuery = new XmHarvesterTask();
            List<XmHarvesterTask> harvesterTasks = xmHarvesterTaskMapper.selectXmHarvesterTaskList(harvesterQuery);
            
            // 过滤出当日有活动的任务（按createTime或startTime匹配reportDate）
            String dateStr = new SimpleDateFormat("yyyy-MM-dd").format(reportDate);
            List<XmHarvesterTask> todayTasks = harvesterTasks.stream()
                .filter(t -> t.getCreateTime() != null && dateStr.equals(new SimpleDateFormat("yyyy-MM-dd").format(t.getCreateTime())))
                .collect(Collectors.toList());
            
            // 统计不重复的采摘工人数
            long harvesterCount = todayTasks.stream()
                .map(XmHarvesterTask::getHarvesterId)
                .filter(Objects::nonNull)
                .distinct()
                .count();
            report.setHarvesterCount((int) harvesterCount);

            // 2. 从 xm_task_allocation 统计当日分配的资源
            XmTaskAllocation allocQuery = new XmTaskAllocation();
            List<XmTaskAllocation> allocations = xmTaskAllocationMapper.selectXmTaskAllocationList(allocQuery);
            
            List<XmTaskAllocation> todayAllocations = allocations.stream()
                .filter(a -> a.getCreateTime() != null && dateStr.equals(new SimpleDateFormat("yyyy-MM-dd").format(a.getCreateTime())))
                .collect(Collectors.toList());
            
            int porterCount = todayAllocations.stream()
                .mapToInt(a -> a.getPorterCount() != null ? a.getPorterCount() : 0)
                .sum();
            int droneOperatorCount = todayAllocations.stream()
                .mapToInt(a -> a.getDroneOperatorCount() != null ? a.getDroneOperatorCount() : 0)
                .sum();
            int driverCount = todayAllocations.stream()
                .mapToInt(a -> a.getDriverCount() != null ? a.getDriverCount() : 0)
                .sum();
            int droneCount = todayAllocations.stream()
                .mapToInt(a -> a.getDroneCount() != null ? a.getDroneCount() : 0)
                .sum();
            int vehicleCount = todayAllocations.stream()
                .mapToInt(a -> a.getVehicleCount() != null ? a.getVehicleCount() : 0)
                .sum();
            
            report.setPorterCount(porterCount);
            report.setDroneOperatorCount(droneOperatorCount);
            report.setDriverCount(driverCount);
            report.setDroneCount(droneCount);
            report.setVehicleCount(vehicleCount);
            
        } catch (Exception e) {
            logger.error("计算当日资源使用异常: {}", e.getMessage(), e);
            // 异常时返回默认值
            report.setHarvesterCount(0);
            report.setPorterCount(0);
            report.setDroneOperatorCount(0);
            report.setDriverCount(0);
            report.setDroneCount(0);
            report.setVehicleCount(0);
        }
        
        logger.info("计算当日资源使用结果: harvester={}, porter={}, droneOp={}, driver={}, drone={}, vehicle={}",
            report.getHarvesterCount(), report.getPorterCount(), report.getDroneOperatorCount(),
            report.getDriverCount(), report.getDroneCount(), report.getVehicleCount());
        return report;
    }

    @Override
    public XmDailyReport generateDailyReview(String reporterId, String reporterName, Date reportDate)
    {
        logger.info("生成日报复盘，reporterId: {}, reporterName: {}, reportDate: {}", reporterId, reporterName, reportDate);
        
        if (StringUtils.isBlank(reporterId)) {
            throw new ServiceException("报告人ID不能为空");
        }
        if (StringUtils.isBlank(reporterName)) {
            throw new ServiceException("报告人姓名不能为空");
        }
        if (reportDate == null) {
            throw new ServiceException("报告日期不能为空");
        }
        
        XmDailyReport report = new XmDailyReport();
        report.setReportId(IdUtils.fastUUID());
        report.setReportDate(reportDate);
        report.setReporterId(reporterId);
        report.setReporterName(reporterName);
        
        // 计算当日进度（进度总量/目标总量 × 100%，从真实数据汇总）
        Double dailyProgress = calculateDailyProgress(reportDate);
        Double targetWeightSum = calculateTargetWeight(reportDate);
        if (targetWeightSum != null && targetWeightSum > 0) {
            // 进度百分比，保留2位小数
            report.setOverallProgress(Math.round(dailyProgress / targetWeightSum * 10000.0) / 100.0);
        } else {
            // 无目标数据时，进度百分比无法计算，存 0 表示"未设置目标"
            // 实际采摘量仍可通过 stageSummary 中的总重量获取
            report.setOverallProgress(0.0);
        }
        
        // 计算当日资源使用（从真实数据汇总）
        XmDailyReport resourceUsage = calculateDailyResourceUsage(reportDate);
        if (resourceUsage != null) {
            report.setHarvesterCount(resourceUsage.getHarvesterCount());
            report.setPorterCount(resourceUsage.getPorterCount());
            report.setDroneOperatorCount(resourceUsage.getDroneOperatorCount());
            report.setDriverCount(resourceUsage.getDriverCount());
            report.setDroneCount(resourceUsage.getDroneCount());
            report.setVehicleCount(resourceUsage.getVehicleCount());
        }
        
        // 汇总各地块采摘数据
        report.setStageSummary(summaryHarvestData(reportDate));
        
        // 汇总异常情况
        report.setExceptionSituation(summaryExceptions(reportDate));
        
        // 生成明日计划（传入已计算的进度值，避免重复全表扫描）
        report.setTomorrowPlan(generateTomorrowPlan(reportDate, dailyProgress, targetWeightSum));
        
        // 计算坏果汇总
        report.setBadQuantity(calculateTodayBadQuantity(reportDate));
        
        report.setReportStatus("0");
        report.setEquipmentConfirmStatus("0");
        report.setCreateTime(DateUtils.getNowDate());
        report.setUpdateTime(DateUtils.getNowDate());
        
        xmDailyReportMapper.insertXmDailyReport(report);
        logger.info("生成日报复盘结果: {}", report);
        return report;
    }

    @Override
    @Transactional
    public int submitReportToDirector(String reportId, String directorId, String directorName)
    {
        logger.info("提交日报给厂长，reportId: {}, directorId: {}, directorName: {}", reportId, directorId, directorName);
        
        if (StringUtils.isBlank(reportId)) {
            throw new ServiceException("日报ID不能为空");
        }
        if (StringUtils.isBlank(directorId)) {
            throw new ServiceException("厂长ID不能为空");
        }
        if (StringUtils.isBlank(directorName)) {
            throw new ServiceException("厂长姓名不能为空");
        }
        
        XmDailyReport report = xmDailyReportMapper.selectXmDailyReportByReportId(reportId);
        if (report == null) {
            throw new ServiceException("日报不存在");
        }
        
        report.setReportStatus("1");
        report.setDirectorId(directorId);
        report.setDirectorName(directorName);
        report.setSubmitTime(DateUtils.getNowDate());
        report.setUpdateTime(DateUtils.getNowDate());
        int rows = xmDailyReportMapper.updateXmDailyReport(report);
        
        if (rows > 0) {
            String message = String.format("采摘总负责人 %s 提交了日报（%s），请及时查看", 
                report.getReporterName(), reportId);
            messagingTemplate.convertAndSend("/topic/task/" + directorId, message);
        }
        
        logger.info("提交日报给厂长结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int confirmEquipmentStatus(Date reportDate)
    {
        logger.info("确认设备状态，reportDate: {}", reportDate);
        
        if (reportDate == null) {
            throw new ServiceException("报告日期不能为空");
        }
        
        XmDailyReport report = xmDailyReportMapper.selectByReportDate(reportDate);
        if (report == null) {
            throw new ServiceException("当日日报不存在");
        }
        
        report.setEquipmentConfirmStatus("1");
        report.setEquipmentConfirmTime(DateUtils.getNowDate());
        report.setUpdateTime(DateUtils.getNowDate());
        int rows = xmDailyReportMapper.updateXmDailyReport(report);
        
        logger.info("确认设备状态结果: {}", rows);
        return rows;
    }

    /**
     * 汇总采摘数据（从 xm_harvester_task 真实查询）
     */
    @Override
    public String summaryHarvestData(Date reportDate)
    {
        logger.info("汇总采摘数据，reportDate: {}", reportDate);
        try {
            String dateStr = new SimpleDateFormat("yyyy-MM-dd").format(reportDate);
            XmHarvesterTask query = new XmHarvesterTask();
            List<XmHarvesterTask> allTasks = xmHarvesterTaskMapper.selectXmHarvesterTaskList(query);
            
            List<XmHarvesterTask> todayTasks = allTasks.stream()
                .filter(t -> t.getCreateTime() != null && dateStr.equals(new SimpleDateFormat("yyyy-MM-dd").format(t.getCreateTime())))
                .collect(Collectors.toList());
            
            if (todayTasks.isEmpty()) {
                return "今日暂无采摘数据";
            }
            
            // 按地块汇总
            Map<String, Double> plotWeights = new LinkedHashMap<>();
            double totalWeight = 0;
            for (XmHarvesterTask t : todayTasks) {
                double w = t.getHarvestedWeight() != null ? t.getHarvestedWeight() : 0;
                totalWeight += w;
                String plot = t.getPlotCode() != null ? t.getPlotCode() : "未指定地块";
                plotWeights.merge(plot, w, Double::sum);
            }
            
            // 统计采摘工人数
            long harvesterCount = todayTasks.stream()
                .map(XmHarvesterTask::getHarvesterId)
                .filter(Objects::nonNull)
                .distinct()
                .count();
            
            StringBuilder sb = new StringBuilder();
            sb.append(String.format("今日采摘总重量：%.0f斤", totalWeight));
            if (!plotWeights.isEmpty()) {
                sb.append("，其中：");
                for (Map.Entry<String, Double> entry : plotWeights.entrySet()) {
                    sb.append(String.format("地块%s：%.0f斤", entry.getKey(), entry.getValue()));
                    sb.append("，");
                }
                sb.setLength(sb.length() - 1); // 去掉最后的逗号
            }
            sb.append(String.format("。采摘工平均工作量：%.0f斤/人", harvesterCount > 0 ? totalWeight / harvesterCount : 0));
            
            return sb.toString();
        } catch (Exception e) {
            logger.error("汇总采摘数据异常: {}", e.getMessage(), e);
            return "采摘数据汇总失败，请稍后重试";
        }
    }

    /**
     * 汇总异常情况（从 xm_exception_report 真实查询）
     */
    @Override
    public String summaryExceptions(Date reportDate)
    {
        logger.info("汇总异常情况，reportDate: {}", reportDate);
        try {
            // 查询当日所有异常上报
            XmExceptionReport query = new XmExceptionReport();
            List<XmExceptionReport> allExceptions = xmExceptionReportMapper.selectXmExceptionReportList(query);
            
            String dateStr = new SimpleDateFormat("yyyy-MM-dd").format(reportDate);
            List<XmExceptionReport> todayExceptions = allExceptions.stream()
                .filter(e -> e.getReportTime() != null && dateStr.equals(new SimpleDateFormat("yyyy-MM-dd").format(e.getReportTime())))
                .collect(Collectors.toList());
            
            if (todayExceptions.isEmpty()) {
                return "今日无异常上报";
            }
            
            // 按异常类型统计
            Map<String, Long> typeCount = todayExceptions.stream()
                .collect(Collectors.groupingBy(
                    e -> getExceptionTypeName(e.getExceptionType()),
                    LinkedHashMap::new,
                    Collectors.counting()
                ));
            
            StringBuilder sb = new StringBuilder();
            sb.append(String.format("今日共上报异常%d起：", todayExceptions.size()));
            for (Map.Entry<String, Long> entry : typeCount.entrySet()) {
                sb.append(String.format("%s%d起，", entry.getKey(), entry.getValue()));
            }
            
            // 列出每条异常的简要描述
            boolean first = true;
            for (XmExceptionReport e : todayExceptions) {
                if (e.getExceptionDescription() != null && !e.getExceptionDescription().isEmpty()) {
                    if (first) {
                        sb.append("详情：");
                        first = false;
                    }
                    sb.append(e.getExceptionDescription()).append("；");
                }
            }
            
            if (sb.charAt(sb.length() - 1) == '，') {
                sb.setLength(sb.length() - 1);
            }
            
            return sb.toString();
        } catch (Exception e) {
            logger.error("汇总异常情况异常: {}", e.getMessage(), e);
            return "异常汇总失败，请稍后重试";
        }
    }

    /**
     * 生成明日计划（从 xm_task_plan 真实查询）
     */
    @Override
    public String generateTomorrowPlan(Date reportDate)
    {
        return generateTomorrowPlan(reportDate, null, null);
    }

    /**
     * 生成明日计划（带缓存参数版本，避免重复全表扫描）
     */
    public String generateTomorrowPlan(Date reportDate, Double cachedDailyProgress, Double cachedTargetWeight)
    {
        logger.info("生成明日计划，reportDate: {}", reportDate);
        try {
            // 计算明日日期
            Calendar cal = Calendar.getInstance();
            cal.setTime(reportDate);
            cal.add(Calendar.DAY_OF_MONTH, 1);
            Date tomorrow = cal.getTime();
            
            // 查询所有规划，找明日开始的计划
            XmTaskPlan planQuery = new XmTaskPlan();
            List<XmTaskPlan> plans = xmTaskPlanMapper.selectXmTaskPlanList(planQuery);
            
            // 筛选明日开始的计划
            String tomorrowStr = new SimpleDateFormat("yyyy-MM-dd").format(tomorrow);
            List<XmTaskPlan> tomorrowPlans = plans.stream()
                .filter(p -> p.getHarvestStartTime() != null 
                    && tomorrowStr.equals(new SimpleDateFormat("yyyy-MM-dd").format(p.getHarvestStartTime())))
                .collect(Collectors.toList());
            
            if (tomorrowPlans.isEmpty()) {
                // 尝试查草稿状态的计划
                tomorrowPlans = plans.stream()
                    .filter(p -> "草稿".equals(p.getPlanStatus()) || "0".equals(p.getAllocationStatus()))
                    .collect(Collectors.toList());
            }
            
            if (tomorrowPlans.isEmpty()) {
                return "暂无明日采摘计划，请先在系统中创建规划";
            }
            
            // 汇总今日实际进度以便明日计划参考（优先使用缓存值）
            Double todayProgress = cachedDailyProgress != null ? cachedDailyProgress : calculateDailyProgress(reportDate);
            Double todayTarget = cachedTargetWeight != null ? cachedTargetWeight : calculateTargetWeight(reportDate);
            String todayProgressStr = todayTarget != null && todayTarget > 0
                ? String.format("（今日完成进度：%.1f%%，实际采摘%.0f斤/目标%.0f斤）", 
                    todayProgress / todayTarget * 100, todayProgress, todayTarget)
                : String.format("（今日实际采摘：%.0f斤）", todayProgress);
            
            StringBuilder sb = new StringBuilder();
            sb.append("【今日总进度】").append(todayProgressStr).append("；");
            for (XmTaskPlan plan : tomorrowPlans) {
                sb.append(String.format("任务【%s】", plan.getTaskName() != null ? plan.getTaskName() : plan.getPlanId()));
                if (plan.getEstimatedYield() != null && plan.getEstimatedYield() > 0) {
                    sb.append(String.format("预计产量%d", plan.getEstimatedYield()));
                }
                if (plan.getEstimatedWeight() != null && plan.getEstimatedWeight().doubleValue() > 0) {
                    sb.append(String.format("（约%.0fkg）", plan.getEstimatedWeight().doubleValue()));
                }
                if (plan.getHarvestArea() != null) {
                    sb.append(String.format("，区域：%s", plan.getHarvestArea()));
                }
                if (plan.getRecommendWorkers() != null && plan.getRecommendWorkers() > 0) {
                    sb.append(String.format("，推荐采摘工%d人", plan.getRecommendWorkers()));
                }
                if (plan.getRecommendDrones() != null && plan.getRecommendDrones() > 0) {
                    sb.append(String.format("，无人机%d架", plan.getRecommendDrones()));
                }
                if (plan.getRecommendTrucks() != null && plan.getRecommendTrucks() > 0) {
                    sb.append(String.format("，车辆%d辆", plan.getRecommendTrucks()));
                }
                sb.append("。");
            }
            
            return sb.toString();
        } catch (Exception e) {
            logger.error("生成明日计划异常: {}", e.getMessage(), e);
            return "明日计划生成失败，请稍后重试";
        }
    }

    /**
     * 计算当日进度（从 xm_harvester_task 真实汇总已采摘总重量）
     */
    private Double calculateDailyProgress(Date reportDate)
    {
        logger.info("计算当日进度，reportDate: {}", reportDate);
        try {
            String dateStr = new SimpleDateFormat("yyyy-MM-dd").format(reportDate);
            XmHarvesterTask query = new XmHarvesterTask();
            List<XmHarvesterTask> allTasks = xmHarvesterTaskMapper.selectXmHarvesterTaskList(query);
            
            double totalWeight = allTasks.stream()
                .filter(t -> t.getCreateTime() != null && dateStr.equals(new SimpleDateFormat("yyyy-MM-dd").format(t.getCreateTime())))
                .mapToDouble(t -> t.getHarvestedWeight() != null ? t.getHarvestedWeight() : 0)
                .sum();
            
            logger.info("计算当日进度结果: {}", totalWeight);
            return totalWeight;
        } catch (Exception e) {
            logger.error("计算当日进度异常: {}", e.getMessage(), e);
            return 0.0;
        }
    }

    /**
     * 计算当日目标总量（从 xm_harvester_task 汇总目标重量）
     */
    private Double calculateTargetWeight(Date reportDate)
    {
        logger.info("计算当日目标总量，reportDate: {}", reportDate);
        try {
            String dateStr = new SimpleDateFormat("yyyy-MM-dd").format(reportDate);
            XmHarvesterTask query = new XmHarvesterTask();
            List<XmHarvesterTask> allTasks = xmHarvesterTaskMapper.selectXmHarvesterTaskList(query);
            
            double totalTargetWeight = allTasks.stream()
                .filter(t -> t.getCreateTime() != null && dateStr.equals(new SimpleDateFormat("yyyy-MM-dd").format(t.getCreateTime())))
                .mapToDouble(t -> t.getTargetWeight() != null ? t.getTargetWeight() : 0)
                .sum();
            
            logger.info("计算当日目标总量结果: {}", totalTargetWeight);
            return totalTargetWeight;
        } catch (Exception e) {
            logger.error("计算当日目标总量异常: {}", e.getMessage(), e);
            return 0.0;
        }
    }

    /**
     * 计算当日坏果汇总（从 xm_harvester_task 汇总坏果重量）
     */
    private Double calculateTodayBadQuantity(Date reportDate)
    {
        logger.info("计算当日坏果汇总，reportDate: {}", reportDate);
        try {
            String dateStr = new SimpleDateFormat("yyyy-MM-dd").format(reportDate);
            XmHarvesterTask query = new XmHarvesterTask();
            List<XmHarvesterTask> allTasks = xmHarvesterTaskMapper.selectXmHarvesterTaskList(query);
            
            double totalBadWeight = allTasks.stream()
                .filter(t -> t.getCreateTime() != null && dateStr.equals(new SimpleDateFormat("yyyy-MM-dd").format(t.getCreateTime())))
                .mapToDouble(t -> t.getBadFruitWeight() != null ? t.getBadFruitWeight() : 0)
                .sum();
            
            logger.info("计算当日坏果汇总结果: {}", totalBadWeight);
            return totalBadWeight;
        } catch (Exception e) {
            logger.error("计算当日坏果汇总异常: {}", e.getMessage(), e);
            return 0.0;
        }
    }

    /**
     * 将异常类型编码转为中文名称
     */
    private String getExceptionTypeName(String exceptionType)
    {
        if (exceptionType == null) return "未知异常";
        switch (exceptionType) {
            case "1": return "坏果率超标";
            case "2": return "设备故障";
            case "3": return "人员短缺";
            case "4": return "其他异常";
            default: return "异常(类型" + exceptionType + ")";
        }
    }
}