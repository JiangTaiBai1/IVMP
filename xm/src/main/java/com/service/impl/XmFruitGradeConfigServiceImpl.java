package com.service.impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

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

/**
 * 水果等级配置Service业务层处理
 */
@Service
public class XmFruitGradeConfigServiceImpl implements IXmFruitGradeConfigService
{
    @Autowired
    private XmFruitGradeConfigMapper xmFruitGradeConfigMapper;

    @Override
    public XmFruitGradeConfig selectXmFruitGradeConfigByGradeId(String gradeId)
    {
        return xmFruitGradeConfigMapper.selectXmFruitGradeConfigByGradeId(gradeId);
    }

    @Override
    public List<XmFruitGradeConfig> selectXmFruitGradeConfigList(XmFruitGradeConfig xmFruitGradeConfig)
    {
        return xmFruitGradeConfigMapper.selectXmFruitGradeConfigList(xmFruitGradeConfig);
    }

    @Override
    public int insertXmFruitGradeConfig(XmFruitGradeConfig xmFruitGradeConfig)
    {
        Date now = DateUtils.getNowDate();
        if (StringUtils.isBlank(xmFruitGradeConfig.getGradeId()))
        {
            xmFruitGradeConfig.setGradeId(IdUtils.fastUUID());
        }
        if (xmFruitGradeConfig.getCreateTime() == null)
        {
            xmFruitGradeConfig.setCreateTime(now);
        }
        if (xmFruitGradeConfig.getUpdateTime() == null)
        {
            xmFruitGradeConfig.setUpdateTime(now);
        }
        return xmFruitGradeConfigMapper.insertXmFruitGradeConfig(xmFruitGradeConfig);
    }

    @Override
    public int updateXmFruitGradeConfig(XmFruitGradeConfig xmFruitGradeConfig)
    {
        xmFruitGradeConfig.setUpdateTime(DateUtils.getNowDate());
        return xmFruitGradeConfigMapper.updateXmFruitGradeConfig(xmFruitGradeConfig);
    }

    @Override
    public int deleteXmFruitGradeConfigByGradeIds(String[] gradeIds)
    {
        return xmFruitGradeConfigMapper.deleteXmFruitGradeConfigByGradeIds(gradeIds);
    }

    @Override
    public int deleteXmFruitGradeConfigByGradeId(String gradeId)
    {
        return xmFruitGradeConfigMapper.deleteXmFruitGradeConfigByGradeId(gradeId);
    }
}
