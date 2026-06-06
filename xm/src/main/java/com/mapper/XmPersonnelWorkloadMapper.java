package com.mapper;

import com.domain.XmPersonnelWorkload;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.Date;
import java.util.List;

/**
 * 人员工作量统计 Mapper
 */
@Mapper
public interface XmPersonnelWorkloadMapper
{
    /**
     * 新增人员工作量统计
     */
    int insertXmPersonnelWorkload(XmPersonnelWorkload xmPersonnelWorkload);

    /**
     * 查询人员工作量统计列表
     */
    List<XmPersonnelWorkload> selectXmPersonnelWorkloadList(XmPersonnelWorkload xmPersonnelWorkload);

    /**
     * 根据工作量ID查询人员工作量统计
     */
    XmPersonnelWorkload selectXmPersonnelWorkloadByWorkloadId(String workloadId);

    /**
     * 根据日期查询人员工作量统计
     */
    List<XmPersonnelWorkload> selectByReportDate(@Param("reportDate") Date reportDate);

    /**
     * 根据员工ID和日期查询人员工作量统计
     */
    XmPersonnelWorkload selectByUserIdAndDate(@Param("userId") String userId, @Param("reportDate") Date reportDate);

    /**
     * 根据岗位查询人员工作量统计
     */
    List<XmPersonnelWorkload> selectByPosition(@Param("position") String position);

    /**
     * 更新人员工作量统计
     */
    int updateXmPersonnelWorkload(XmPersonnelWorkload xmPersonnelWorkload);

    /**
     * 删除人员工作量统计
     */
    int deleteXmPersonnelWorkloadByWorkloadId(String workloadId);

    /**
     * 批量删除人员工作量统计
     */
    int deleteXmPersonnelWorkloadByWorkloadIds(@Param("workloadIds") String[] workloadIds);
}