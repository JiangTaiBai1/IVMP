package com.mapper;

import java.util.Date;
import java.util.List;

import com.domain.XmAttendanceRecord;
import com.domain.vo.XmKeyValueCountVo;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;


/**
 * 考勤打卡记录Mapper接口
 */
@Mapper
public interface XmAttendanceRecordMapper
{
    public XmAttendanceRecord selectXmAttendanceRecordByRecordId(String recordId);
//    @Select("SELECT * FROM xm_attendance_record")
    public List<XmAttendanceRecord> selectXmAttendanceRecordList(XmAttendanceRecord xmAttendanceRecord);

    /**
     * 插入或更新（同一 user_id + punch_date + punch_type 视为同一条记录）。
     */
    public int upsertXmAttendanceRecord(XmAttendanceRecord xmAttendanceRecord);

        /**
         * 查询某员工在时间范围内的打卡记录。
         */
        public List<XmAttendanceRecord> selectUserPunchesInRange(@Param("userId") String userId,
            @Param("startTime") Date startTime, @Param("endTime") Date endTime);

    /**
     * 统计各员工在时间范围内的出勤天数（按 punch_type=IN，按 punch_date 去重）。
     */
    public List<XmKeyValueCountVo> selectUserAttendanceDaysInRange(@Param("startTime") Date startTime,
                                                                   @Param("endTime") Date endTime);

        /**
         * 统计某员工在时间范围内的出勤天数（按 punch_type=IN，按 punch_date 去重）。
         */
        public Long selectUserAttendanceDaysByUserInRange(@Param("userId") String userId,
            @Param("startTime") Date startTime, @Param("endTime") Date endTime);

    public int deleteXmAttendanceRecordByRecordId(String recordId);

    public int deleteXmAttendanceRecordByRecordIds(String[] recordIds);
}
