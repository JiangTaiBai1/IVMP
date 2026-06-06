package com.service;

import com.domain.XmPersonnelWorkload;

import java.util.Date;
import java.util.List;

/**
 * 人员工作量统计Service接口
 */
public interface IXmPersonnelWorkloadService
{
    /**
     * 查询人员工作量统计
     */
    public XmPersonnelWorkload selectXmPersonnelWorkloadByWorkloadId(String workloadId);

    /**
     * 查询人员工作量统计列表
     */
    public List<XmPersonnelWorkload> selectXmPersonnelWorkloadList(XmPersonnelWorkload xmPersonnelWorkload);

    /**
     * 新增人员工作量统计
     */
    public int insertXmPersonnelWorkload(XmPersonnelWorkload xmPersonnelWorkload);

    /**
     * 修改人员工作量统计
     */
    public int updateXmPersonnelWorkload(XmPersonnelWorkload xmPersonnelWorkload);

    /**
     * 批量删除人员工作量统计
     */
    public int deleteXmPersonnelWorkloadByWorkloadIds(String[] workloadIds);

    /**
     * 删除人员工作量统计
     */
    public int deleteXmPersonnelWorkloadByWorkloadId(String workloadId);

    /**
     * 根据日期查询人员工作量统计
     */
    public List<XmPersonnelWorkload> selectByReportDate(Date reportDate);

    /**
     * 根据员工ID和日期查询人员工作量统计
     */
    public XmPersonnelWorkload selectByUserIdAndDate(String userId, Date reportDate);

    /**
     * 根据岗位查询人员工作量统计
     */
    public List<XmPersonnelWorkload> selectByPosition(String position);

    /**
     * 统计当日人员工作量
     */
    public List<XmPersonnelWorkload> statisticsDailyWorkload(Date reportDate);

    /**
     * 批量统计人员工作量
     */
    public int batchStatisticsWorkload(List<XmPersonnelWorkload> workloads);

    /**
     * 计算平均工作量
     */
    public Double calculateAverageWorkload(String position, Date reportDate);

    /**
     * 计算总工作量
     */
    public Double calculateTotalWorkload(String position, Date reportDate);
}