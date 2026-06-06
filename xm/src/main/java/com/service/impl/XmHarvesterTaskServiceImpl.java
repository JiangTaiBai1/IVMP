package com.service.impl;

import com.utils.IdUtils;
import com.utils.SecurityUtils;
import com.common.ServiceException;
import com.domain.XmHarvesterTask;
import com.domain.XmSalaryConfig;
import com.domain.XmSysUser;
import com.domain.vo.XmHarvesterDailySalaryVo;
import com.mapper.XmHarvesterTaskMapper;
import com.mapper.XmSysUserMapper;
import com.service.IXmHarvesterTaskService;
import com.service.IXmSalaryConfigService;
import com.utils.DateUtils;
import com.utils.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Date;
import java.util.List;
import java.util.Calendar;

/**
 * 采摘工任务Service业务层处理
 */
@Service
public class XmHarvesterTaskServiceImpl implements IXmHarvesterTaskService
{
    private static final Logger logger = LoggerFactory.getLogger(XmHarvesterTaskServiceImpl.class);
    
    @Autowired
    private XmHarvesterTaskMapper xmHarvesterTaskMapper;
    
    @Autowired
    private XmSysUserMapper xmSysUserMapper;
    
    @Autowired
    private IXmSalaryConfigService xmSalaryConfigService;

    @Override
    public XmHarvesterTask selectXmHarvesterTaskByTaskId(String taskId)
    {
        logger.info("查询采摘工任务，taskId: {}", taskId);
        XmHarvesterTask task = xmHarvesterTaskMapper.selectXmHarvesterTaskByTaskId(taskId);
        logger.info("查询采摘工任务结果: {}", task);
        return task;
    }

    @Override
    public List<XmHarvesterTask> selectXmHarvesterTaskList(XmHarvesterTask xmHarvesterTask)
    {
        logger.info("查询采摘工任务列表，参数: {}", xmHarvesterTask);
        List<XmHarvesterTask> tasks = xmHarvesterTaskMapper.selectXmHarvesterTaskList(xmHarvesterTask);
        logger.info("查询采摘工任务列表结果数量: {}", tasks.size());
        return tasks;
    }

    @Override
    @Transactional
    public int insertXmHarvesterTask(XmHarvesterTask xmHarvesterTask)
    {
        logger.info("新增采摘工任务，参数: {}", xmHarvesterTask);
        
        // 数据校验
        if (xmHarvesterTask == null) {
            throw new ServiceException("任务信息不能为空");
        }
        if (StringUtils.isBlank(xmHarvesterTask.getHarvesterId())) {
            throw new ServiceException("采摘工ID不能为空");
        }
        if (StringUtils.isBlank(xmHarvesterTask.getPlotCode())) {
            throw new ServiceException("地块编号不能为空");
        }
        if (xmHarvesterTask.getTargetWeight() == null || xmHarvesterTask.getTargetWeight() <= 0) {
            throw new ServiceException("目标重量必须大于0");
        }
        
        if (xmHarvesterTask != null && StringUtils.isBlank(xmHarvesterTask.getTaskId()))
        {
            xmHarvesterTask.setTaskId(IdUtils.fastUUID());
        }
        xmHarvesterTask.setTaskStatus("0"); // 待开始
        int rows = xmHarvesterTaskMapper.insertXmHarvesterTask(xmHarvesterTask);
        logger.info("新增采摘工任务结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int updateXmHarvesterTask(XmHarvesterTask xmHarvesterTask)
    {
        logger.info("修改采摘工任务，参数: {}", xmHarvesterTask);
        
        // 数据校验
        if (xmHarvesterTask == null) {
            throw new ServiceException("任务信息不能为空");
        }
        if (StringUtils.isBlank(xmHarvesterTask.getTaskId())) {
            throw new ServiceException("任务ID不能为空");
        }
        
        xmHarvesterTask.setUpdateTime(DateUtils.getNowDate());
        int rows = xmHarvesterTaskMapper.updateXmHarvesterTask(xmHarvesterTask);
        logger.info("修改采摘工任务结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int deleteXmHarvesterTaskByTaskIds(String[] taskIds)
    {
        logger.info("批量删除采摘工任务，taskIds: {}", taskIds);
        int rows = xmHarvesterTaskMapper.deleteXmHarvesterTaskByTaskIds(taskIds);
        logger.info("批量删除采摘工任务结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int deleteXmHarvesterTaskByTaskId(String taskId)
    {
        logger.info("删除采摘工任务，taskId: {}", taskId);
        int rows = xmHarvesterTaskMapper.deleteXmHarvesterTaskByTaskId(taskId);
        logger.info("删除采摘工任务结果: {}", rows);
        return rows;
    }

    @Override
    public List<XmHarvesterTask> selectByHarvesterId(String harvesterId)
    {
        logger.info("根据采摘工ID查询任务，harvesterId: {}", harvesterId);
        List<XmHarvesterTask> tasks = xmHarvesterTaskMapper.selectByHarvesterId(harvesterId);
        logger.info("根据采摘工ID查询任务结果数量: {}", tasks.size());
        return tasks;
    }

    @Override
    public List<XmHarvesterTask> selectByAllocationId(String allocationId)
    {
        logger.info("根据分配ID查询任务，allocationId: {}", allocationId);
        List<XmHarvesterTask> tasks = xmHarvesterTaskMapper.selectByAllocationId(allocationId);
        logger.info("根据分配ID查询任务结果数量: {}", tasks.size());
        return tasks;
    }

    @Override
    public List<XmHarvesterTask> selectByTaskStatus(String taskStatus)
    {
        logger.info("根据状态查询任务，taskStatus: {}", taskStatus);
        List<XmHarvesterTask> tasks = xmHarvesterTaskMapper.selectByTaskStatus(taskStatus);
        logger.info("根据状态查询任务结果数量: {}", tasks.size());
        return tasks;
    }

    @Override
    @Transactional
    public int startTask(String taskId)
    {
        logger.info("开始任务，taskId: {}", taskId);
        
        // 验证任务是否存在
        XmHarvesterTask existingTask = xmHarvesterTaskMapper.selectXmHarvesterTaskByTaskId(taskId);
        if (existingTask == null) {
            throw new ServiceException("任务不存在");
        }
        
        // 验证任务状态
        if (!"0".equals(existingTask.getTaskStatus())) {
            throw new ServiceException("任务状态不正确，只能从待开始状态开始");
        }
        
        XmHarvesterTask task = new XmHarvesterTask();
        task.setTaskId(taskId);
        task.setTaskStatus("1"); // 进行中
        task.setStartTime(DateUtils.getNowDate());
        task.setUpdateTime(DateUtils.getNowDate());
        int rows = xmHarvesterTaskMapper.updateXmHarvesterTask(task);
        logger.info("开始任务结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int reportProgress(String taskId, Double harvestedWeight, Double badFruitWeight, Double badFruitRate)
    {
        logger.info("上报进度，taskId: {}, harvestedWeight: {}, badFruitWeight: {}, badFruitRate: {}", 
                taskId, harvestedWeight, badFruitWeight, badFruitRate);
        
        // 验证任务是否存在
        XmHarvesterTask existingTask = xmHarvesterTaskMapper.selectXmHarvesterTaskByTaskId(taskId);
        if (existingTask == null) {
            throw new ServiceException("任务不存在");
        }
        
        // 验证任务状态
        if (!"1".equals(existingTask.getTaskStatus())) {
            throw new ServiceException("任务状态不正确，只能在进行中状态上报进度");
        }
        
        // 数据校验
        if (harvestedWeight == null || harvestedWeight < 0) {
            throw new ServiceException("采摘重量不能为负数");
        }
        if (badFruitWeight == null || badFruitWeight < 0) {
            throw new ServiceException("坏果重量不能为负数");
        }
        if (badFruitRate == null || badFruitRate < 0 || badFruitRate > 100) {
            throw new ServiceException("坏果率必须在0-100之间");
        }
        
        // 时间限制验证：支持两个上报窗口（中午12:00-13:00 和 下午17:00-18:00）
        Calendar cal = Calendar.getInstance();
        int hour = cal.get(Calendar.HOUR_OF_DAY);
        boolean inNoonWindow = (hour >= 12 && hour < 13);
        boolean inEveningWindow = (hour >= 17 && hour < 18);
        if (!inNoonWindow && !inEveningWindow) {
            throw new ServiceException("只能在中午12:00-13:00或下午17:00-18:00上报进度");
        }
        
        XmHarvesterTask task = new XmHarvesterTask();
        task.setTaskId(taskId);
        // 累加采摘重量和坏果重量（保持累计值）
        double totalHarvested = (existingTask.getHarvestedWeight() != null ? existingTask.getHarvestedWeight() : 0) + harvestedWeight;
        double totalBadFruit = (existingTask.getBadFruitWeight() != null ? existingTask.getBadFruitWeight() : 0) + badFruitWeight;
        task.setHarvestedWeight(totalHarvested);
        task.setBadFruitWeight(totalBadFruit);
        task.setBadFruitRate(badFruitRate);
        task.setUpdateTime(DateUtils.getNowDate());
        int rows = xmHarvesterTaskMapper.updateXmHarvesterTask(task);
        logger.info("上报进度结果: {}", rows);
        return rows;
    }
    
    @Override
    @Transactional
    public int reportProgressWithPhoto(String taskId, Double harvestedWeight, Double badFruitWeight, Double badFruitRate, String photoUrls)
    {
        logger.info("上报进度（带照片），taskId: {}, harvestedWeight: {}, badFruitWeight: {}, badFruitRate: {}, photoUrls: {}", 
                taskId, harvestedWeight, badFruitWeight, badFruitRate, photoUrls);
        
        XmHarvesterTask existingTask = xmHarvesterTaskMapper.selectXmHarvesterTaskByTaskId(taskId);
        if (existingTask == null) {
            throw new ServiceException("任务不存在");
        }
        
        if (!"1".equals(existingTask.getTaskStatus())) {
            throw new ServiceException("任务状态不正确，只能在进行中状态上报进度");
        }
        
        if (harvestedWeight == null || harvestedWeight < 0) {
            throw new ServiceException("采摘重量不能为负数");
        }
        if (badFruitWeight == null || badFruitWeight < 0) {
            throw new ServiceException("坏果重量不能为负数");
        }
        if (badFruitRate == null || badFruitRate < 0 || badFruitRate > 100) {
            throw new ServiceException("坏果率必须在0-100之间");
        }
        
        Calendar cal = Calendar.getInstance();
        int hour = cal.get(Calendar.HOUR_OF_DAY);
        boolean inNoonWindow = (hour >= 12 && hour < 13);
        boolean inEveningWindow = (hour >= 17 && hour < 18);
        if (!inNoonWindow && !inEveningWindow) {
            throw new ServiceException("只能在中午12:00-13:00或下午17:00-18:00上报进度");
        }
        
        XmHarvesterTask task = new XmHarvesterTask();
        task.setTaskId(taskId);
        // 累加采摘重量和坏果重量（保持累计值）
        double totalHarvested = (existingTask.getHarvestedWeight() != null ? existingTask.getHarvestedWeight() : 0) + harvestedWeight;
        double totalBadFruit = (existingTask.getBadFruitWeight() != null ? existingTask.getBadFruitWeight() : 0) + badFruitWeight;
        task.setHarvestedWeight(totalHarvested);
        task.setBadFruitWeight(totalBadFruit);
        task.setBadFruitRate(badFruitRate);
        task.setPhotoUrls(photoUrls);
        task.setUpdateTime(DateUtils.getNowDate());
        int rows = xmHarvesterTaskMapper.updateXmHarvesterTask(task);
        logger.info("上报进度（带照片）结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int completeTask(String taskId)
    {
        logger.info("完成任务，taskId: {}", taskId);
        
        // 验证任务是否存在
        XmHarvesterTask existingTask = xmHarvesterTaskMapper.selectXmHarvesterTaskByTaskId(taskId);
        if (existingTask == null) {
            throw new ServiceException("任务不存在");
        }
        
        // 验证任务状态
        if (!"1".equals(existingTask.getTaskStatus())) {
            throw new ServiceException("任务状态不正确，只能从进行中状态完成");
        }
        
        XmHarvesterTask task = new XmHarvesterTask();
        task.setTaskId(taskId);
        task.setTaskStatus("2"); // 已完成
        task.setEndTime(DateUtils.getNowDate());
        task.setUpdateTime(DateUtils.getNowDate());
        int rows = xmHarvesterTaskMapper.updateXmHarvesterTask(task);
        logger.info("完成任务结果: {}", rows);
        return rows;
    }

    @Override
    @Transactional
    public int markTaskException(String taskId, String remark)
    {
        logger.info("标记任务异常，taskId: {}, remark: {}", taskId, remark);
        
        // 验证任务是否存在
        XmHarvesterTask existingTask = xmHarvesterTaskMapper.selectXmHarvesterTaskByTaskId(taskId);
        if (existingTask == null) {
            throw new ServiceException("任务不存在");
        }
        
        // 验证任务状态
        if ("2".equals(existingTask.getTaskStatus())) {
            throw new ServiceException("任务已完成，不能标记为异常");
        }
        
        XmHarvesterTask task = new XmHarvesterTask();
        task.setTaskId(taskId);
        task.setTaskStatus("3"); // 异常
        task.setRemark(remark);
        task.setUpdateTime(DateUtils.getNowDate());
        int rows = xmHarvesterTaskMapper.updateXmHarvesterTask(task);
        logger.info("标记任务异常结果: {}", rows);
        return rows;
    }

    @Override
    public List<XmHarvesterTask> getTodayTasks(String harvesterId)
    {
        logger.info("获取当日任务，harvesterId: {}", harvesterId);
        // 这里需要根据实际情况查询当日任务
        List<XmHarvesterTask> tasks = xmHarvesterTaskMapper.selectByHarvesterId(harvesterId);
        logger.info("获取当日任务结果数量: {}", tasks.size());
        return tasks;
    }

    @Override
    public List<XmHarvesterTask> getPendingTasks(String harvesterId)
    {
        logger.info("获取待完成任务，harvesterId: {}", harvesterId);
        // 这里需要查询待完成任务
        List<XmHarvesterTask> tasks = xmHarvesterTaskMapper.selectByHarvesterId(harvesterId);
        logger.info("获取待完成任务结果数量: {}", tasks.size());
        return tasks;
    }
    
    @Override
    public XmHarvesterDailySalaryVo calculateDailySalary(String userId, Date workDate) {
        logger.info("计算日工资，userId: {}, workDate: {}", userId, workDate);
        
        XmHarvesterDailySalaryVo result = new XmHarvesterDailySalaryVo();
        
        XmSysUser user = xmSysUserMapper.selectXmSysUserByUserId(userId);
        if (user == null) {
            throw new ServiceException("用户不存在");
        }
        result.setUserId(userId);
        result.setUserName(user.getUserName());
        result.setRoleId(user.getRoleId());
        result.setWorkDate(workDate);
        
        XmSalaryConfig query = new XmSalaryConfig();
        query.setRoleId(user.getRoleId());
        List<XmSalaryConfig> configs = xmSalaryConfigService.selectXmSalaryConfigList(query);
        
        BigDecimal pieceRateUnit = BigDecimal.ZERO;
        BigDecimal hourlyRate = BigDecimal.ZERO;
        BigDecimal badFruitRateStandard = new BigDecimal("5");
        BigDecimal badFruitReward = BigDecimal.ZERO;
        
        if (configs != null && !configs.isEmpty()) {
            XmSalaryConfig config = configs.get(0);
            if ("piece_rate".equals(config.getSalaryCalcType())) {
                pieceRateUnit = config.getSalaryStandard();
            } else if ("hourly".equals(config.getSalaryCalcType())) {
                hourlyRate = config.getSalaryStandard();
            }
        }
        
        List<XmHarvesterTask> tasks = xmHarvesterTaskMapper.selectByHarvesterId(userId);
        List<XmHarvesterDailySalaryVo.HarvesterTaskDetail> taskDetails = new java.util.ArrayList<>();
        
        BigDecimal totalWeight = BigDecimal.ZERO;
        BigDecimal totalBadFruitWeight = BigDecimal.ZERO;
        BigDecimal totalWorkHours = BigDecimal.ZERO;
        int reportCount = 0;
        
        Calendar cal = Calendar.getInstance();
        cal.setTime(workDate);
        cal.set(Calendar.HOUR_OF_DAY, 0);
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        Date dayStart = cal.getTime();
        cal.add(Calendar.DAY_OF_MONTH, 1);
        Date dayEnd = cal.getTime();
        
        for (XmHarvesterTask task : tasks) {
            if (task.getStartTime() != null && task.getStartTime().after(dayStart) && task.getStartTime().before(dayEnd)) {
                XmHarvesterDailySalaryVo.HarvesterTaskDetail detail = new XmHarvesterDailySalaryVo.HarvesterTaskDetail();
                detail.setTaskId(task.getTaskId());
                detail.setWorkArea(task.getWorkArea());
                detail.setHarvestedWeight(task.getHarvestedWeight() != null ? BigDecimal.valueOf(task.getHarvestedWeight()) : BigDecimal.ZERO);
                detail.setBadFruitWeight(task.getBadFruitWeight() != null ? BigDecimal.valueOf(task.getBadFruitWeight()) : BigDecimal.ZERO);
                detail.setBadFruitRate(task.getBadFruitRate() != null ? BigDecimal.valueOf(task.getBadFruitRate()) : BigDecimal.ZERO);
                detail.setStartTime(task.getStartTime());
                detail.setEndTime(task.getEndTime());
                detail.setReportCount(1);
                
                if (task.getHarvestedWeight() != null) {
                    totalWeight = totalWeight.add(BigDecimal.valueOf(task.getHarvestedWeight()));
                }
                if (task.getBadFruitWeight() != null) {
                    totalBadFruitWeight = totalBadFruitWeight.add(BigDecimal.valueOf(task.getBadFruitWeight()));
                }
                
                if (task.getStartTime() != null && task.getEndTime() != null) {
                    long diff = task.getEndTime().getTime() - task.getStartTime().getTime();
                    double hours = diff / (1000.0 * 60 * 60);
                    totalWorkHours = totalWorkHours.add(BigDecimal.valueOf(hours));
                }
                
                reportCount++;
                taskDetails.add(detail);
            }
        }
        
        result.setTotalReportCount(reportCount);
        result.setTotalHarvestedWeight(totalWeight);
        result.setTaskDetails(taskDetails);
        
        BigDecimal pieceRateSalary = totalWeight.multiply(pieceRateUnit).setScale(2, RoundingMode.HALF_UP);
        result.setPieceRateSalary(pieceRateSalary);
        result.setPieceRateUnit(pieceRateUnit);
        
        result.setWorkHours(totalWorkHours.setScale(2, RoundingMode.HALF_UP));
        result.setHourlyRate(hourlyRate);
        BigDecimal workHoursSalary = totalWorkHours.multiply(hourlyRate).setScale(2, RoundingMode.HALF_UP);
        result.setWorkHoursSalary(workHoursSalary);
        
        BigDecimal avgBadFruitRate = BigDecimal.ZERO;
        if (totalWeight.compareTo(BigDecimal.ZERO) > 0) {
            avgBadFruitRate = totalBadFruitWeight.divide(totalWeight, 4, RoundingMode.HALF_UP).multiply(new BigDecimal("100")).setScale(2, RoundingMode.HALF_UP);
        }
        result.setBadFruitRate(avgBadFruitRate);
        result.setBadFruitRateStandard(badFruitRateStandard);
        
        if (avgBadFruitRate.compareTo(badFruitRateStandard) < 0) {
            badFruitReward = new BigDecimal("10");
        }
        result.setBadFruitReward(badFruitReward);
        
        BigDecimal totalSalary = pieceRateSalary.add(workHoursSalary).add(badFruitReward);
        result.setTotalSalary(totalSalary.setScale(2, RoundingMode.HALF_UP));
        
        logger.info("计算日工资结果: {}", result);
        return result;
    }
}