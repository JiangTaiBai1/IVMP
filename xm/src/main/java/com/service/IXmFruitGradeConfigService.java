package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 水果等级配置Service接口
 */
public interface IXmFruitGradeConfigService
{
    public XmFruitGradeConfig selectXmFruitGradeConfigByGradeId(String gradeId);

    public List<XmFruitGradeConfig> selectXmFruitGradeConfigList(XmFruitGradeConfig xmFruitGradeConfig);

    public int insertXmFruitGradeConfig(XmFruitGradeConfig xmFruitGradeConfig);

    public int updateXmFruitGradeConfig(XmFruitGradeConfig xmFruitGradeConfig);

    public int deleteXmFruitGradeConfigByGradeIds(String[] gradeIds);

    public int deleteXmFruitGradeConfigByGradeId(String gradeId);
}
