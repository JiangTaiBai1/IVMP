package com.service.impl;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;

import com.common.*;
import com.domain.*;
import com.domain.vo.*;
import com.mapper.*;
import com.service.*;

import org.springframework.transaction.annotation.Transactional;
import com.service.IXmConsumableUsageService;
import com.service.IXmSysUserService;
import com.utils.DateUtils;
import com.utils.*;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.utils.SecurityUtils;

@Service
public class XmSalaryPayrollServiceImpl implements IXmSalaryPayrollService {
    @Autowired
    private XmSalaryRecordMapper salaryRecordMapper;

    @Autowired
    private XmSalaryConfigMapper salaryConfigMapper;

    @Autowired
    private XmSalaryAggregationMapper salaryAggregationMapper;

    @Autowired
    private IXmSysUserService xmSysUserService;

    @Autowired
    private IXmSysRoleService xmSysRoleService;

    @Autowired
    private XmAttendanceRecordMapper xmAttendanceRecordMapper;

    @Autowired
    private XmUserTaskRelationMapper xmUserTaskRelationMapper;

    private static Date toDate(LocalDateTime ldt) {
        return Date.from(ldt.atZone(ZoneId.systemDefault()).toInstant());
    }

    private static LocalDate parseSalaryMonth(String salaryMonth) {
        if (StringUtils.isBlank(salaryMonth) || salaryMonth.length() != 7) {
            throw new IllegalArgumentException("salaryMonth 必须为 YYYY-MM");
        }
        String[] parts = salaryMonth.split("-");
        if (parts.length != 2) {
            throw new IllegalArgumentException("salaryMonth 必须为 YYYY-MM");
        }
        int year = Integer.parseInt(parts[0]);
        int month = Integer.parseInt(parts[1]);
        return LocalDate.of(year, month, 1);
    }

    private static BigDecimal nvl(BigDecimal v) {
        return v == null ? BigDecimal.ZERO : v;
    }

    private static String buildWorkStatJson(List<XmKeyValueCountVo> counts) {
        if (counts == null) {
            return null;
        }
        StringBuilder sb = new StringBuilder();
        sb.append("{\"taskTypeCounts\":[");
        for (int i = 0; i < counts.size(); i++) {
            XmKeyValueCountVo c = counts.get(i);
            if (i > 0) {
                sb.append(',');
            }
            sb.append("{\"taskType\":\"").append(StringUtils.defaultString(c.getKey())).append("\",");
            sb.append("\"count\":").append(c.getCount() == null ? 0 : c.getCount());
            sb.append('}');
        }
        sb.append("]}");
        return sb.toString();
    }

    private static String buildSalaryCompJson(BigDecimal baseSalary, List<XmSalaryComponentVo> components) {
        StringBuilder sb = new StringBuilder();
        sb.append("{\"baseSalary\":").append(baseSalary == null ? 0 : baseSalary).append(",\"components\":[");
        if (components != null) {
            for (int i = 0; i < components.size(); i++) {
                XmSalaryComponentVo c = components.get(i);
                if (i > 0) {
                    sb.append(',');
                }
                sb.append('{');
                sb.append("\"taskType\":\"").append(StringUtils.defaultString(c.getTaskType())).append("\",");
                sb.append("\"taskCount\":").append(c.getTaskCount() == null ? 0 : c.getTaskCount()).append(',');
                sb.append("\"unitBonus\":").append(c.getUnitBonus() == null ? 0 : c.getUnitBonus()).append(',');
                sb.append("\"amount\":").append(c.getAmount() == null ? 0 : c.getAmount());
                sb.append('}');
            }
        }
        sb.append("]}");
        return sb.toString();
    }

    @Override
    @Transactional
    public int generateMonthlyPayroll(String salaryMonth, boolean overwrite, String operatorXmUserId) {
        LocalDate firstDay = parseSalaryMonth(salaryMonth);
        Date startTime = toDate(firstDay.atStartOfDay());
        Date endTime = toDate(firstDay.plusMonths(1).atStartOfDay());

        XmSysUser userQuery = new XmSysUser();
        userQuery.setUserStatus(1);
        List<XmSysUser> users = xmSysUserService.selectXmSysUserList(userQuery);

        // 预聚合：按 userId + taskType 的完成数量
        List<XmUserTaskTypeCountVo> allCounts = salaryAggregationMapper.selectUserTaskTypeCountsInRange(startTime,
                endTime);
        Map<String, List<XmUserTaskTypeCountVo>> byUser = new HashMap<>();
        for (XmUserTaskTypeCountVo c : allCounts) {
            if (c == null || StringUtils.isBlank(c.getUserId())) {
                continue;
            }
            byUser.computeIfAbsent(c.getUserId(), k -> new ArrayList<>()).add(c);
        }

        // 预聚合：按 userId 统计出勤天数（打卡 IN，按日期去重）
        Map<String, Long> attendanceDaysByUser = new HashMap<>();
        List<XmKeyValueCountVo> attendanceDaysList = xmAttendanceRecordMapper.selectUserAttendanceDaysInRange(startTime,
                endTime);
        if (attendanceDaysList != null) {
            for (XmKeyValueCountVo v : attendanceDaysList) {
                if (v == null || StringUtils.isBlank(v.getKey())) {
                    continue;
                }
                attendanceDaysByUser.put(v.getKey(), v.getCount() == null ? 0L : v.getCount());
            }
        }

        int affected = 0;
        for (XmSysUser u : users) {
            if (u == null || StringUtils.isBlank(u.getUserId())) {
                continue;
            }
            String xmUserId = u.getUserId();
            String roleId = u.getRoleId();

            XmSalaryRecord existing = salaryRecordMapper.selectXmSalaryRecordByUserIdAndMonth(xmUserId, salaryMonth);
            if (existing != null && !overwrite) {
                continue;
            }

            BigDecimal baseSalary = BigDecimal.ZERO;
            if (StringUtils.isNotBlank(roleId)) {
                XmSalaryConfig baseCfg = salaryConfigMapper.selectActiveBaseSalaryConfigByRoleId(roleId);
                if (baseCfg != null) {
                    baseSalary = nvl(baseCfg.getSalaryStandard());
                }
            }

            Map<String, BigDecimal> unitBonusByTaskType = new HashMap<>();
            if (StringUtils.isNotBlank(roleId)) {
                List<XmSalaryTaskBonusRuleVo> rules = salaryConfigMapper
                        .selectActiveTaskCountBonusRulesByRoleId(roleId);
                if (rules != null) {
                    for (XmSalaryTaskBonusRuleVo r : rules) {
                        if (r == null || StringUtils.isBlank(r.getTaskType())) {
                            continue;
                        }
                        unitBonusByTaskType.putIfAbsent(r.getTaskType(), nvl(r.getUnitBonus()));
                    }
                }
            }

            List<XmKeyValueCountVo> workStats = new ArrayList<>();
            List<XmSalaryComponentVo> components = new ArrayList<>();
            long totalTaskCount = 0;
            BigDecimal taskBonus = BigDecimal.ZERO;

            List<XmUserTaskTypeCountVo> counts = byUser.get(xmUserId);
            if (counts != null) {
                for (XmUserTaskTypeCountVo c : counts) {
                    String taskType = c.getTaskType();
                    long cnt = c.getCount() == null ? 0 : c.getCount();
                    totalTaskCount += cnt;

                    workStats.add(new XmKeyValueCountVo(taskType, cnt));

                    BigDecimal unit = unitBonusByTaskType.get(taskType);
                    if (unit != null) {
                        BigDecimal amount = unit.multiply(BigDecimal.valueOf(cnt));
                        taskBonus = taskBonus.add(amount);

                        XmSalaryComponentVo comp = new XmSalaryComponentVo();
                        comp.setTaskType(taskType);
                        comp.setTaskCount(cnt);
                        comp.setUnitBonus(unit);
                        comp.setAmount(amount);
                        components.add(comp);
                    }
                }
            }

            // 写入当月出勤天数（用于工资核算关联）
            long attendanceDays = attendanceDaysByUser.getOrDefault(xmUserId, 0L);
            workStats.add(new XmKeyValueCountVo("出勤天数", attendanceDays));

            BigDecimal totalSalary = baseSalary.add(taskBonus);
            BigDecimal deductionAmount = BigDecimal.ZERO;
            BigDecimal actualSalary = totalSalary;

            XmSalaryRecord record = existing != null ? existing : new XmSalaryRecord();
            if (existing == null) {
                record.setSalaryId(IdUtils.fastUUID());
                record.setUserId(xmUserId);
                record.setSalaryMonth(salaryMonth);
            }

            record.setTaskCount((int) totalTaskCount);
            record.setBaseSalary(baseSalary);
            record.setTaskBonus(taskBonus);
            record.setTotalSalary(totalSalary);
            record.setDeductionAmount(deductionAmount);
            record.setActualSalary(actualSalary);
            record.setWorkStatJson(buildWorkStatJson(workStats));
            record.setSalaryCompJson(buildSalaryCompJson(baseSalary, components));

            // 覆盖生成时重置核对信息
            record.setSalaryStatus("待核对");
            record.setCheckUserId(null);
            record.setCheckTime(null);
            record.setCheckRemark(null);
            record.setRejectReason(null);
            record.setPayTime(null);

            if (existing == null) {
                affected += salaryRecordMapper.insertXmSalaryRecord(record);
            } else {
                affected += salaryRecordMapper.updateXmSalaryRecord(record);
            }
        }

        return affected;
    }

    @Override
    public int checkOrReject(String salaryId, boolean approved, String remark, String operatorXmUserId) {
        if (StringUtils.isBlank(salaryId)) {
            throw new IllegalArgumentException("salaryId 不能为空");
        }

        XmSalaryRecord record = salaryRecordMapper.selectXmSalaryRecordBySalaryId(salaryId);
        if (record == null) {
            return 0;
        }

        // 状态门控：只有"待核对"状态的记录才能核对
        if (!"待核对".equals(record.getSalaryStatus())) {
            throw new ServiceException("当前状态为" + record.getSalaryStatus() + "，不允许核对操作，仅待核对状态的记录可操作");
        }

        record.setCheckUserId(operatorXmUserId);
        record.setCheckTime(DateUtils.getNowDate());
        record.setCheckRemark(remark);
        if (approved) {
            record.setSalaryStatus("已核对");
            record.setRejectReason(null);
        } else {
            record.setSalaryStatus("已驳回");
            record.setRejectReason(remark);
        }

        return salaryRecordMapper.updateXmSalaryRecord(record);
    }

    @Override
    public int pay(String salaryId, String operatorXmUserId, String remark) {
        if (StringUtils.isBlank(salaryId)) {
            throw new IllegalArgumentException("salaryId 不能为空");
        }
        XmSalaryRecord record = salaryRecordMapper.selectXmSalaryRecordBySalaryId(salaryId);
        if (record == null) {
            return 0;
        }

        // 状态门控：只有"已核对"状态的记录才能发放
        if (!"已核对".equals(record.getSalaryStatus())) {
            throw new ServiceException("当前状态为" + record.getSalaryStatus() + "，不允许发放，仅已核对状态的记录可发放");
        }

        record.setSalaryStatus("已发放");
        record.setPayTime(DateUtils.getNowDate());
        if (StringUtils.isNotBlank(remark)) {
            record.setCheckRemark(remark);
        }
        return salaryRecordMapper.updateXmSalaryRecord(record);
    }

    @Override
    public XmSalarySlipVo getSalarySlip(String salaryId) {
        XmSalaryRecord record = salaryRecordMapper.selectXmSalaryRecordBySalaryId(salaryId);
        if (record == null) {
            return null;
        }

        XmSysUser user = xmSysUserService.selectXmSysUserByUserId(record.getUserId());
        XmSysRole role = null;
        if (user != null && StringUtils.isNotBlank(user.getRoleId())) {
            role = xmSysRoleService.selectXmSysRoleByRoleId(user.getRoleId());
        }

        LocalDate firstDay = parseSalaryMonth(record.getSalaryMonth());
        Date startTime = toDate(firstDay.atStartOfDay());
        Date endTime = toDate(firstDay.plusMonths(1).atStartOfDay());
        List<XmKeyValueCountVo> workStats = salaryAggregationMapper.selectTaskTypeCountsByUserInRange(
                record.getUserId(),
                startTime, endTime);
        if (workStats == null) {
            workStats = new ArrayList<>();
        }
        Long attendanceDays = xmAttendanceRecordMapper.selectUserAttendanceDaysByUserInRange(record.getUserId(),
                startTime, endTime);
        workStats.add(new XmKeyValueCountVo("出勤天数", attendanceDays == null ? 0L : attendanceDays));

        Map<String, BigDecimal> unitBonusByTaskType = new HashMap<>();
        if (user != null && StringUtils.isNotBlank(user.getRoleId())) {
            List<XmSalaryTaskBonusRuleVo> rules = salaryConfigMapper
                    .selectActiveTaskCountBonusRulesByRoleId(user.getRoleId());
            if (rules != null) {
                for (XmSalaryTaskBonusRuleVo r : rules) {
                    if (r == null || StringUtils.isBlank(r.getTaskType())) {
                        continue;
                    }
                    unitBonusByTaskType.putIfAbsent(r.getTaskType(), nvl(r.getUnitBonus()));
                }
            }
        }

        List<XmSalaryComponentVo> components = new ArrayList<>();
        if (workStats != null) {
            for (XmKeyValueCountVo c : workStats) {
                BigDecimal unit = unitBonusByTaskType.get(c.getKey());
                if (unit == null) {
                    continue;
                }
                long cnt = c.getCount() == null ? 0 : c.getCount();
                XmSalaryComponentVo comp = new XmSalaryComponentVo();
                comp.setTaskType(c.getKey());
                comp.setTaskCount(cnt);
                comp.setUnitBonus(unit);
                comp.setAmount(unit.multiply(BigDecimal.valueOf(cnt)));
                components.add(comp);
            }
        }

        XmSalarySlipVo vo = new XmSalarySlipVo();
        vo.setSalaryId(record.getSalaryId());
        vo.setUserId(record.getUserId());
        vo.setSalaryMonth(record.getSalaryMonth());
        vo.setWorkStats(workStats);
        vo.setSalaryComponents(components);
        vo.setTotalSalary(record.getTotalSalary());
        vo.setTaskBonus(record.getTaskBonus());
        vo.setActualSalary(record.getActualSalary());
        vo.setSalaryStatus(record.getSalaryStatus());

        if (user != null) {
            vo.setAccount(user.getAccount());
            vo.setUserName(user.getUserName());
            vo.setRoleId(user.getRoleId());
        }
        if (role != null) {
            vo.setRoleName(role.getRoleName());
        }

        return vo;
    }

    @Override
    public List<XmSalarySlipVo> listMySalarySlips(String xmUserId, String salaryMonth) {
        XmSalaryRecord query = new XmSalaryRecord();
        query.setUserId(xmUserId);
        if (StringUtils.isNotBlank(salaryMonth)) {
            query.setSalaryMonth(salaryMonth);
        }
        List<XmSalaryRecord> records = salaryRecordMapper.selectXmSalaryRecordList(query);

        List<XmSalarySlipVo> list = new ArrayList<>();
        if (records == null) {
            return list;
        }
        for (XmSalaryRecord r : records) {
            XmSalarySlipVo vo = getSalarySlip(r.getSalaryId());
            if (vo != null) {
                list.add(vo);
            }
        }
        return list;
    }

    @Override
    public Map<String, Object> autoCollectWorkSummary(String salaryMonth) {
        Map<String, Object> result = new java.util.HashMap<>();

        List<Map<String, Object>> harvesterSummary = new ArrayList<>();
        List<Map<String, Object>> driverSummary = new ArrayList<>();
        List<Map<String, Object>> packerSummary = new ArrayList<>();
        List<Map<String, Object>> moverSummary = new ArrayList<>();

        XmUserTaskRelation query = new XmUserTaskRelation();
        query.setSalaryMonth(salaryMonth);
        List<XmUserTaskRelation> tasks = xmUserTaskRelationMapper.selectXmUserTaskRelationList(query);

        Map<String, Map<String, Object>> harvesterMap = new java.util.LinkedHashMap<>();
        Map<String, Map<String, Object>> driverMap = new java.util.LinkedHashMap<>();
        Map<String, Map<String, Object>> packerMap = new java.util.LinkedHashMap<>();
        Map<String, Map<String, Object>> moverMap = new java.util.LinkedHashMap<>();

        for (XmUserTaskRelation task : tasks) {
            String userId = task.getUserId();
            String role = task.getRoleId();

            if ("harvester".equals(role)) {
                Map<String, Object> userData = harvesterMap.computeIfAbsent(userId, k -> {
                    Map<String, Object> m = new java.util.HashMap<>();
                    m.put("userId", userId);
                    m.put("totalWeight", BigDecimal.ZERO);
                    m.put("taskCount", 0);
                    m.put("badFruitCount", 0);
                    return m;
                });
                userData.put("totalWeight", ((BigDecimal) userData.get("totalWeight"))
                        .add(task.getWeight() != null ? BigDecimal.valueOf(task.getWeight()) : BigDecimal.ZERO));
                userData.put("taskCount", (Integer) userData.get("taskCount") + 1);
            } else if ("driver".equals(role)) {
                Map<String, Object> userData = driverMap.computeIfAbsent(userId, k -> {
                    Map<String, Object> m = new java.util.HashMap<>();
                    m.put("userId", userId);
                    m.put("tripCount", 0);
                    m.put("taskCount", 0);
                    return m;
                });
                userData.put("tripCount", (Integer) userData.get("tripCount") + 1);
                userData.put("taskCount", (Integer) userData.get("taskCount") + 1);
            } else if ("packer".equals(role)) {
                Map<String, Object> userData = packerMap.computeIfAbsent(userId, k -> {
                    Map<String, Object> m = new java.util.HashMap<>();
                    m.put("userId", userId);
                    m.put("packageCount", 0);
                    m.put("taskCount", 0);
                    return m;
                });
                userData.put("packageCount", (Integer) userData.get("packageCount") + 1);
                userData.put("taskCount", (Integer) userData.get("taskCount") + 1);
            } else if ("mover".equals(role)) {
                Map<String, Object> userData = moverMap.computeIfAbsent(userId, k -> {
                    Map<String, Object> m = new java.util.HashMap<>();
                    m.put("userId", userId);
                    m.put("moveCount", 0);
                    m.put("taskCount", 0);
                    return m;
                });
                userData.put("moveCount", (Integer) userData.get("moveCount") + 1);
                userData.put("taskCount", (Integer) userData.get("taskCount") + 1);
            }
        }

        result.put("harvesterSummary", new ArrayList<>(harvesterMap.values()));
        result.put("driverSummary", new ArrayList<>(driverMap.values()));
        result.put("packerSummary", new ArrayList<>(packerMap.values()));
        result.put("moverSummary", new ArrayList<>(moverMap.values()));

        return result;
    }

    @Override
    public Map<String, Object> calculateEmployeeSalary(String xmUserId, String salaryMonth) {
        Map<String, Object> result = new java.util.HashMap<>();

        XmUserTaskRelation query = new XmUserTaskRelation();
        query.setUserId(xmUserId);
        query.setSalaryMonth(salaryMonth);
        List<XmUserTaskRelation> tasks = xmUserTaskRelationMapper.selectXmUserTaskRelationList(query);

        BigDecimal totalWeight = BigDecimal.ZERO;
        BigDecimal pieceRateSalary = BigDecimal.ZERO;
        BigDecimal hourlySalary = BigDecimal.ZERO;
        BigDecimal bonus = BigDecimal.ZERO;
        BigDecimal deduction = BigDecimal.ZERO;

        XmSalaryConfig config = new XmSalaryConfig();
        config.setUserId(xmUserId);
        List<XmSalaryConfig> configs = salaryConfigMapper.selectXmSalaryConfigList(config);

        if (!configs.isEmpty()) {
            XmSalaryConfig userConfig = configs.get(0);

            for (XmUserTaskRelation task : tasks) {
                BigDecimal taskWeight = task.getWeight() != null ? BigDecimal.valueOf(task.getWeight()) : BigDecimal.ZERO;
                totalWeight = totalWeight.add(taskWeight);

                if ("PIECE_RATE".equals(userConfig.getSalaryCalcType())) {
                    BigDecimal rate = userConfig.getSalaryStandard() != null ? userConfig.getSalaryStandard()
                            : BigDecimal.ZERO;
                    // 每个任务的重量单独乘单价后累加（避免重复累加）
                    pieceRateSalary = pieceRateSalary.add(taskWeight.multiply(rate));
                } else if ("HOURLY".equals(userConfig.getSalaryCalcType())) {
                    BigDecimal hours = task.getWorkHours() != null ? BigDecimal.valueOf(task.getWorkHours())
                            : BigDecimal.ZERO;
                    BigDecimal hourlyRate = userConfig.getSalaryStandard() != null ? userConfig.getSalaryStandard()
                            : BigDecimal.ZERO;
                    hourlySalary = hourlySalary.add(hours.multiply(hourlyRate));
                }
            }

            // 从已汇总的数据计算坏果率（坏果量已在totalWeight统计中，这里用totalWeight代表采摘总重）
            // 实际坏果率应从任务数据中获取坏果重量来计算
            BigDecimal totalBadWeight = BigDecimal.ZERO;
            for (XmUserTaskRelation task : tasks) {
                // XmUserTaskRelation中weight字段代表采摘重量，badFruitCount可代表坏果数
                // 若无专门坏果重量字段，则使用默认的扣款项计算
            }
            BigDecimal badFruitRate = BigDecimal.ZERO;
            if (totalWeight.compareTo(BigDecimal.ZERO) > 0 && totalBadWeight.compareTo(BigDecimal.ZERO) > 0) {
                badFruitRate = totalBadWeight.divide(totalWeight, 4, BigDecimal.ROUND_HALF_UP).multiply(new BigDecimal("100"));
            }
            // 若totalBadWeight为0（无坏果数据），则坏果率保持0
            BigDecimal standardRate = userConfig.getBadFruitStandard() != null ? userConfig.getBadFruitStandard()
                    : new BigDecimal("5");

            if (badFruitRate.compareTo(standardRate) < 0) {
                bonus = userConfig.getGoodRateBonus() != null ? userConfig.getGoodRateBonus() : BigDecimal.ZERO;
            } else {
                BigDecimal excessRate = badFruitRate.subtract(standardRate);
                deduction = excessRate.multiply(new BigDecimal("10"));
            }
        }

        result.put("xmUserId", xmUserId);
        result.put("salaryMonth", salaryMonth);
        result.put("totalWeight", totalWeight);
        result.put("pieceRateSalary", pieceRateSalary);
        result.put("hourlySalary", hourlySalary);
        result.put("bonus", bonus);
        result.put("deduction", deduction);
        result.put("totalSalary", pieceRateSalary.add(hourlySalary).add(bonus).subtract(deduction));

        return result;
    }

    @Override
    public Map<String, Object> auditRoleSalary(String roleId, String salaryMonth) {
        Map<String, Object> result = new java.util.HashMap<>();

        XmUserTaskRelation query = new XmUserTaskRelation();
        query.setRoleId(roleId);
        query.setSalaryMonth(salaryMonth);
        List<XmUserTaskRelation> tasks = xmUserTaskRelationMapper.selectXmUserTaskRelationList(query);

        List<Map<String, Object>> employeeList = new ArrayList<>();
        BigDecimal totalSalary = BigDecimal.ZERO;

        Set<String> userIds = new java.util.HashSet<>();
        for (XmUserTaskRelation task : tasks) {
            userIds.add(task.getUserId());
        }

        for (String userId : userIds) {
            Map<String, Object> empSalary = calculateEmployeeSalary(userId, salaryMonth);
            employeeList.add(empSalary);
            totalSalary = totalSalary.add((BigDecimal) empSalary.get("totalSalary"));
        }

        result.put("roleId", roleId);
        result.put("salaryMonth", salaryMonth);
        result.put("employeeCount", userIds.size());
        result.put("employeeList", employeeList);
        result.put("totalSalary", totalSalary);
        result.put("averageSalary",
                userIds.size() > 0 ? totalSalary.divide(new BigDecimal(userIds.size()), 2, BigDecimal.ROUND_HALF_UP)
                        : BigDecimal.ZERO);

        return result;
    }

    @Override
    @Transactional
    public int autoGeneratePayroll(String salaryMonth, String operatorXmUserId) {
        Map<String, Object> summary = autoCollectWorkSummary(salaryMonth);

        int count = 0;

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> harvesterList = (List<Map<String, Object>>) summary.get("harvesterSummary");
        for (Map<String, Object> harvester : harvesterList) {
            String userId = (String) harvester.get("userId");
            Map<String, Object> salary = calculateEmployeeSalary(userId, salaryMonth);

            XmSalaryRecord record = new XmSalaryRecord();
            record.setSalaryId(IdUtils.fastUUID());
            record.setUserId(userId);
            record.setSalaryMonth(salaryMonth);
            record.setBaseSalary((BigDecimal) salary.get("pieceRateSalary"));
            record.setTaskBonus((BigDecimal) salary.get("bonus"));
            record.setDeductionAmount((BigDecimal) salary.get("deduction"));
            record.setTotalSalary((BigDecimal) salary.get("totalSalary"));
            record.setSalaryStatus("待核对");
            record.setCreateUserId(operatorXmUserId);
            record.setCreateTime(new Date());

            count += salaryRecordMapper.insertXmSalaryRecord(record);
        }

        return count;
    }

    @Override
    @Transactional
    public int submitForApproval(String salaryMonth, String operatorXmUserId) {
        XmSalaryRecord query = new XmSalaryRecord();
        query.setSalaryMonth(salaryMonth);
        query.setSalaryStatus("待核对");
        List<XmSalaryRecord> records = salaryRecordMapper.selectXmSalaryRecordList(query);

        int count = 0;
        for (XmSalaryRecord record : records) {
            record.setSalaryStatus("已核对");
            record.setCheckUserId(operatorXmUserId);
            record.setCheckTime(new Date());
            record.setUpdateTime(new Date());
            count += salaryRecordMapper.updateXmSalaryRecord(record);
        }

        return count;
    }

    @Override
    public List<XmSalaryRecord> selectXmSalaryRecordList(XmSalaryRecord record) {
        return salaryRecordMapper.selectXmSalaryRecordList(record);
    }
}