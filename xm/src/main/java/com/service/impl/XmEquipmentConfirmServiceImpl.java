package com.service.impl;

import com.utils.IdUtils;
import com.utils.SecurityUtils;
import com.domain.XmEquipmentConfirm;
import com.mapper.XmEquipmentConfirmMapper;
import com.service.IXmEquipmentConfirmService;
import com.utils.DateUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;

/**
 * 设备状态确认Service业务层处理
 */
@Service
public class XmEquipmentConfirmServiceImpl implements IXmEquipmentConfirmService
{
    @Autowired
    private XmEquipmentConfirmMapper xmEquipmentConfirmMapper;

    @Override
    public XmEquipmentConfirm selectXmEquipmentConfirmByConfirmId(String confirmId)
    {
        return xmEquipmentConfirmMapper.selectXmEquipmentConfirmByConfirmId(confirmId);
    }

    @Override
    public List<XmEquipmentConfirm> selectXmEquipmentConfirmList(XmEquipmentConfirm xmEquipmentConfirm)
    {
        return xmEquipmentConfirmMapper.selectXmEquipmentConfirmList(xmEquipmentConfirm);
    }

    @Override
    @Transactional
    public int insertXmEquipmentConfirm(XmEquipmentConfirm xmEquipmentConfirm)
    {
        if (xmEquipmentConfirm != null && StringUtils.isBlank(xmEquipmentConfirm.getConfirmId()))
        {
            xmEquipmentConfirm.setConfirmId(IdUtils.fastUUID());
        }
        xmEquipmentConfirm.setConfirmTime(DateUtils.getNowDate());
        return xmEquipmentConfirmMapper.insertXmEquipmentConfirm(xmEquipmentConfirm);
    }

    @Override
    @Transactional
    public int updateXmEquipmentConfirm(XmEquipmentConfirm xmEquipmentConfirm)
    {
        xmEquipmentConfirm.setUpdateTime(DateUtils.getNowDate());
        return xmEquipmentConfirmMapper.updateXmEquipmentConfirm(xmEquipmentConfirm);
    }

    @Override
    @Transactional
    public int deleteXmEquipmentConfirmByConfirmIds(String[] confirmIds)
    {
        return xmEquipmentConfirmMapper.deleteXmEquipmentConfirmByConfirmIds(confirmIds);
    }

    @Override
    @Transactional
    public int deleteXmEquipmentConfirmByConfirmId(String confirmId)
    {
        return xmEquipmentConfirmMapper.deleteXmEquipmentConfirmByConfirmId(confirmId);
    }

    @Override
    public List<XmEquipmentConfirm> selectByReportDate(Date reportDate)
    {
        return xmEquipmentConfirmMapper.selectByReportDate(reportDate);
    }

    @Override
    public List<XmEquipmentConfirm> selectByEquipmentType(String equipmentType)
    {
        return xmEquipmentConfirmMapper.selectByEquipmentType(equipmentType);
    }

    @Override
    @Transactional
    public int confirmEquipmentStatus(XmEquipmentConfirm xmEquipmentConfirm)
    {
        if (xmEquipmentConfirm != null && StringUtils.isBlank(xmEquipmentConfirm.getConfirmId()))
        {
            xmEquipmentConfirm.setConfirmId(IdUtils.fastUUID());
        }
        xmEquipmentConfirm.setConfirmTime(DateUtils.getNowDate());
        return xmEquipmentConfirmMapper.insertXmEquipmentConfirm(xmEquipmentConfirm);
    }

    @Override
    @Transactional
    public int batchConfirmEquipmentStatus(List<XmEquipmentConfirm> equipmentConfirms)
    {
        int count = 0;
        for (XmEquipmentConfirm confirm : equipmentConfirms) {
            int rows = insertXmEquipmentConfirm(confirm);
            if (rows > 0) {
                count++;
            }
        }
        return count;
    }

    @Override
    @Transactional
    public int markEquipmentAsMaintenance(String confirmId, String remark)
    {
        XmEquipmentConfirm confirm = new XmEquipmentConfirm();
        confirm.setConfirmId(confirmId);
        confirm.setEquipmentStatus("维修中");
        confirm.setRemark(remark);
        confirm.setUpdateTime(DateUtils.getNowDate());
        return xmEquipmentConfirmMapper.updateXmEquipmentConfirm(confirm);
    }

    @Override
    @Transactional
    public int markEquipmentAsAvailable(String confirmId)
    {
        XmEquipmentConfirm confirm = new XmEquipmentConfirm();
        confirm.setConfirmId(confirmId);
        confirm.setEquipmentStatus("可用");
        confirm.setUpdateTime(DateUtils.getNowDate());
        return xmEquipmentConfirmMapper.updateXmEquipmentConfirm(confirm);
    }
}