package com.service.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.domain.XmAttendanceRecord;
import com.mapper.XmAttendanceRecordMapper;
import com.service.IXmAttendanceRecordService;
import com.utils.DateUtils;
import com.utils.IdUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;




/**
 * 考勤打卡记录Service业务层处理
 */
@Service
public class XmAttendanceRecordServiceImpl implements IXmAttendanceRecordService
{
    @Autowired
    private XmAttendanceRecordMapper xmAttendanceRecordMapper;

    private static LocalDate parseMonth(String month)
    {
        if (StringUtils.isBlank(month) || month.length() != 7)
        {
            throw new IllegalArgumentException("month 必须为 YYYY-MM");
        }
        String[] parts = month.split("-");
        if (parts.length != 2)
        {
            throw new IllegalArgumentException("month 必须为 YYYY-MM");
        }
        return LocalDate.of(Integer.parseInt(parts[0]), Integer.parseInt(parts[1]), 1);
    }

    private static Date toDate(LocalDateTime ldt)
    {
        return Date.from(ldt.atZone(ZoneId.systemDefault()).toInstant());
    }

    @Override
    public XmAttendanceRecord selectXmAttendanceRecordByRecordId(String recordId)
    {
        return xmAttendanceRecordMapper.selectXmAttendanceRecordByRecordId(recordId);
    }

    @Override
    public List<XmAttendanceRecord> selectXmAttendanceRecordList(XmAttendanceRecord xmAttendanceRecord)
    {
        return xmAttendanceRecordMapper.selectXmAttendanceRecordList(xmAttendanceRecord);
    }

    @Override
    public int punch(String xmUserId, String punchType, Date punchTime, XmAttendanceRecord payload)
    {
        if (StringUtils.isBlank(xmUserId))
        {
            throw new IllegalArgumentException("xmUserId 不能为空");
        }
        if (StringUtils.isBlank(punchType))
        {
            throw new IllegalArgumentException("punchType 不能为空");
        }

        Date realPunchTime = punchTime != null ? punchTime : new Date();
        LocalDate punchDay = realPunchTime.toInstant().atZone(ZoneId.systemDefault()).toLocalDate();
        Date punchDate = toDate(punchDay.atStartOfDay());

        XmAttendanceRecord r = new XmAttendanceRecord();
        r.setRecordId(IdUtils.fastUUID());
        r.setUserId(xmUserId);
        r.setPunchType(punchType);
        r.setPunchTime(realPunchTime);
        r.setPunchDate(punchDate);

        if (payload != null)
        {
            r.setLatitude(payload.getLatitude());
            r.setLongitude(payload.getLongitude());
            r.setAddress(payload.getAddress());
            r.setDeviceInfo(payload.getDeviceInfo());
            r.setSource(StringUtils.defaultIfBlank(payload.getSource(), "MOBILE"));
        }
        else
        {
            r.setSource("MOBILE");
        }

        return xmAttendanceRecordMapper.upsertXmAttendanceRecord(r);
    }

    @Override
    public Map<String, Object> statMonth(String xmUserId, String month)
    {
        LocalDate firstDay = parseMonth(month);
        Date startTime = toDate(firstDay.atStartOfDay());
        Date endTime = toDate(firstDay.plusMonths(1).atStartOfDay());

        List<XmAttendanceRecord> punches = xmAttendanceRecordMapper.selectUserPunchesInRange(xmUserId, startTime, endTime);

        // 出勤天数：按 punch_type=IN 统计 punch_date 去重
        java.util.HashSet<String> days = new java.util.HashSet<>();
        if (punches != null)
        {
            for (XmAttendanceRecord p : punches)
            {
                if (p == null)
                {
                    continue;
                }
                if (!"IN".equalsIgnoreCase(p.getPunchType()))
                {
                    continue;
                }
                if (p.getPunchDate() != null)
                {
                    days.add(DateUtils.parseDateToStr(DateUtils.YYYY_MM_DD, p.getPunchDate()));
                }
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("attendanceDays", days.size());
        result.put("punches", punches);
        return result;
    }

    @Override
    public int deleteXmAttendanceRecordByRecordIds(String[] recordIds)
    {
        return xmAttendanceRecordMapper.deleteXmAttendanceRecordByRecordIds(recordIds);
    }

    @Override
    public int deleteXmAttendanceRecordByRecordId(String recordId)
    {
        return xmAttendanceRecordMapper.deleteXmAttendanceRecordByRecordId(recordId);
    }
}
