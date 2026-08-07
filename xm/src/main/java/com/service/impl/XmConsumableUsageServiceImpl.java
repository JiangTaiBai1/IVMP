package com.service.impl;

import java.util.Date;
import java.util.List;

import com.common.ServiceException;
import com.domain.*;
import com.domain.vo.XmConsumableUsageReportResultVo;
import com.mapper.*;
import com.service.IXmBoxHandoverScanService;
import org.springframework.transaction.annotation.Transactional;
import com.service.IXmConsumableUsageService;
import com.service.IXmSysUserService;
import com.utils.DateUtils;
import com.utils.IdUtils;
import com.utils.StringUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.utils.SecurityUtils;

/**
 * 耗材使用记录Service业务层处理
 * 
 * @author HanderHuo
 * @date 2026-02-13
 */
@Service
public class XmConsumableUsageServiceImpl implements IXmConsumableUsageService
{
    @Autowired
    private XmConsumableUsageMapper xmConsumableUsageMapper;

    @Autowired
    private XmConsumableInventoryMapper xmConsumableInventoryMapper;

    @Autowired
    private XmConsumableReplenishMapper xmConsumableReplenishMapper;

    @Autowired
    private IXmSysUserService xmSysUserService;

    /**
     * 查询耗材使用记录
     * 
     * @param usageId 耗材使用记录主键
     * @return 耗材使用记录
     */
    @Override
    public XmConsumableUsage selectXmConsumableUsageByUsageId(String usageId)
    {
        return xmConsumableUsageMapper.selectXmConsumableUsageByUsageId(usageId);
    }

    /**
     * 查询耗材使用记录列表
     * 
     * @param xmConsumableUsage 耗材使用记录
     * @return 耗材使用记录
     */
    @Override
    public List<XmConsumableUsage> selectXmConsumableUsageList(XmConsumableUsage xmConsumableUsage)
    {
        return xmConsumableUsageMapper.selectXmConsumableUsageList(xmConsumableUsage);
    }

    /**
     * 新增耗材使用记录
     * 
     * @param xmConsumableUsage 耗材使用记录
     * @return 结果
     */
    @Override
    public int insertXmConsumableUsage(XmConsumableUsage xmConsumableUsage)
    {
        return xmConsumableUsageMapper.insertXmConsumableUsage(xmConsumableUsage);
    }

    /**
     * 修改耗材使用记录
     * 
     * @param xmConsumableUsage 耗材使用记录
     * @return 结果
     */
    @Override
    public int updateXmConsumableUsage(XmConsumableUsage xmConsumableUsage)
    {
        return xmConsumableUsageMapper.updateXmConsumableUsage(xmConsumableUsage);
    }

    /**
     * 批量删除耗材使用记录
     * 
     * @param usageIds 需要删除的耗材使用记录主键
     * @return 结果
     */
    @Override
    public int deleteXmConsumableUsageByUsageIds(String[] usageIds)
    {
        return xmConsumableUsageMapper.deleteXmConsumableUsageByUsageIds(usageIds);
    }

    /**
     * 删除耗材使用记录信息
     * 
     * @param usageId 耗材使用记录主键
     * @return 结果
     */
    @Override
    public int deleteXmConsumableUsageByUsageId(String usageId)
    {
        return xmConsumableUsageMapper.deleteXmConsumableUsageByUsageId(usageId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public XmConsumableUsageReportResultVo reportUsageByInventoryId(XmConsumableUsage xmConsumableUsage)
    {
        if (xmConsumableUsage == null)
        {
            throw new ServiceException("请求体不能为空");
        }

        String inventoryId = xmConsumableUsage.getInventoryId();
        if (StringUtils.isBlank(inventoryId))
        {
            throw new ServiceException("inventoryId不能为空");
        }
        if (StringUtils.isBlank(xmConsumableUsage.getTaskId()))
        {
            throw new ServiceException("taskId不能为空");
        }

        java.math.BigDecimal decreaseQuantity = xmConsumableUsage.getConsumableQuantity();
        if (decreaseQuantity == null || decreaseQuantity.compareTo(java.math.BigDecimal.ZERO) <= 0)
        {
            throw new ServiceException("consumableQuantity必须大于0");
        }

        // 行锁读取，避免并发扣减导致的超扣/脏读
        XmConsumableInventory inventory = xmConsumableInventoryMapper.selectXmConsumableInventoryByInventoryIdForUpdate(inventoryId);
        if (inventory == null)
        {
            throw new ServiceException("库存记录不存在：" + inventoryId);
        }

        java.math.BigDecimal beforeQuantity = inventory.getConsumableQuantity();
        Date now = DateUtils.getNowDate();

        // 注意：XM 业务表的 user_id 为 varchar(32)，且多处有外键约束到 xm_sys_user(user_id)。
        // 因此这里必须使用 XM 员工ID，而不能直接使用 RuoYi 平台 sys_user 的数字ID。
        String operatorXmUserId;
        if (StringUtils.isNotBlank(xmConsumableUsage.getUploadUserId()))
        {
            operatorXmUserId = xmConsumableUsage.getUploadUserId();
        }
        else
        {
            String account = SecurityUtils.getUsername();
            XmSysUser xmUser = xmSysUserService.selectXmSysUserByAccount(account);
            if (xmUser == null || StringUtils.isBlank(xmUser.getUserId()))
            {
                throw new ServiceException("当前登录账号未在 XM 员工表中登记，无法生成耗材上报记录：account=" + account);
            }
            operatorXmUserId = xmUser.getUserId();
            xmConsumableUsage.setUploadUserId(operatorXmUserId);
        }

        java.math.BigDecimal safeBefore = beforeQuantity == null ? java.math.BigDecimal.ZERO : beforeQuantity;
        java.math.BigDecimal requested = decreaseQuantity;
        java.math.BigDecimal deducted = safeBefore.min(requested);
        java.math.BigDecimal shortage = requested.subtract(deducted);

        // 更新库存（允许扣到 0）
        XmConsumableInventory updateInventory = new XmConsumableInventory();
        updateInventory.setInventoryId(inventoryId);
        updateInventory.setConsumableQuantity(safeBefore.subtract(deducted));
        updateInventory.setUpdateUserId(operatorXmUserId);
        updateInventory.setUpdateTime(now);
        xmConsumableInventoryMapper.updateXmConsumableInventory(updateInventory);

        String replenishApplyId = null;
        if (shortage.compareTo(java.math.BigDecimal.ZERO) > 0)
        {
            replenishApplyId = createReplenishApply(operatorXmUserId, inventory.getConsumableType(), shortage, now);
        }

        // 写入使用记录：记录请求量/实际扣减量/缺口（需要数据库增加对应字段）
        if (StringUtils.isBlank(xmConsumableUsage.getUsageId()))
        {
            xmConsumableUsage.setUsageId(IdUtils.fastUUID());
        }
        xmConsumableUsage.setInventoryId(inventoryId);
        xmConsumableUsage.setConsumableType(inventory.getConsumableType());
        xmConsumableUsage.setRequestQuantity(requested);
        xmConsumableUsage.setConsumableQuantity(deducted);
        xmConsumableUsage.setShortageQuantity(shortage);
        if (xmConsumableUsage.getUploadTime() == null)
        {
            xmConsumableUsage.setUploadTime(now);
        }
        xmConsumableUsageMapper.insertXmConsumableUsage(xmConsumableUsage);

        XmConsumableInventory afterInventory = xmConsumableInventoryMapper.selectXmConsumableInventoryByInventoryId(inventoryId);
        java.math.BigDecimal afterQuantity = afterInventory == null ? null : afterInventory.getConsumableQuantity();

        XmConsumableUsageReportResultVo result = new XmConsumableUsageReportResultVo();
        result.setInventoryId(inventoryId);
        result.setUsageId(xmConsumableUsage.getUsageId());
        result.setRequestQuantity(requested);
        result.setDeductedQuantity(deducted);
        result.setShortageQuantity(shortage);
        result.setBeforeQuantity(beforeQuantity);
        result.setAfterQuantity(afterQuantity);
        result.setReplenishCreated(shortage.compareTo(java.math.BigDecimal.ZERO) > 0);
        result.setReplenishApplyId(replenishApplyId);
        return result;
    }

    private String createReplenishApply(String applicantId, String consumableType, java.math.BigDecimal applyQuantity, Date now)
    {
        XmConsumableReplenish replenish = new XmConsumableReplenish();
        String applyId = IdUtils.fastUUID();
        replenish.setApplyId(applyId);
        replenish.setApplicantId(applicantId);
        replenish.setConsumableType(consumableType);
        replenish.setApplyQuantity(applyQuantity);
        replenish.setApplyTime(now);
        replenish.setStatus("待处理");
        xmConsumableReplenishMapper.insertXmConsumableReplenish(replenish);
        return applyId;
    }
}
