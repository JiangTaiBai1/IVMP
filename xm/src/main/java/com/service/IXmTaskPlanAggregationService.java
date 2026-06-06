package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 采摘规划聚合 Service（多表联查封装）。
 */
public interface IXmTaskPlanAggregationService
{
    /**
     * 采摘规划 Full 聚合：规划 + 采摘任务 + 排班/班组/地块 + 进度记录 + 日报。
     */
    public XmTaskPlanFullVo selectTaskPlanFullByPlanId(String planId);
}
