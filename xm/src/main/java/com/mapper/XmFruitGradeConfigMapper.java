package com.mapper;

import com.domain.XmFruitGradeConfig;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;


/**
 * 水果等级配置Mapper接口
 */
@Mapper

public interface XmFruitGradeConfigMapper
{
    public XmFruitGradeConfig selectXmFruitGradeConfigByGradeId(String gradeId);

    public List<XmFruitGradeConfig> selectXmFruitGradeConfigList(XmFruitGradeConfig xmFruitGradeConfig);

    public int insertXmFruitGradeConfig(XmFruitGradeConfig xmFruitGradeConfig);

    public int updateXmFruitGradeConfig(XmFruitGradeConfig xmFruitGradeConfig);

    public int deleteXmFruitGradeConfigByGradeId(String gradeId);

    public int deleteXmFruitGradeConfigByGradeIds(String[] gradeIds);
}
