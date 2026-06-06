package com.service;

import com.domain.*;
import java.util.Date;
import java.util.List;
import java.util.Map;



/**
 * 考勤打卡记录Service接口
 */
public interface IXmAttendanceRecordService
{
    public XmAttendanceRecord selectXmAttendanceRecordByRecordId(String recordId);

    public List<XmAttendanceRecord> selectXmAttendanceRecordList(XmAttendanceRecord xmAttendanceRecord);

    /**
     * 移动打卡：同一 user + 当天 + punchType 进行 upsert。
     */
    public int punch(String xmUserId, String punchType, Date punchTime, XmAttendanceRecord payload);

    /**
     * 考勤统计（按月）：返回 {attendanceDays, punches}。
     */
    public Map<String, Object> statMonth(String xmUserId, String month);

    public int deleteXmAttendanceRecordByRecordIds(String[] recordIds);

    public int deleteXmAttendanceRecordByRecordId(String recordId);
}
