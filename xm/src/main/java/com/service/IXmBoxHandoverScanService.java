package com.service;

import com.domain.*;
import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 箱码扫码交接记录Service接口
 */
public interface IXmBoxHandoverScanService
{
    XmBoxHandoverScan selectXmBoxHandoverScanByScanId(String scanId);

    List<XmBoxHandoverScan> selectXmBoxHandoverScanList(XmBoxHandoverScan xmBoxHandoverScan);

    /**
     * 扫码交接（写入扫码记录，并同步更新箱单当前持有人/箱状态）
     */
    int handoverScan(XmBoxHandoverScan xmBoxHandoverScan);

    int insertXmBoxHandoverScan(XmBoxHandoverScan xmBoxHandoverScan);

    int updateXmBoxHandoverScan(XmBoxHandoverScan xmBoxHandoverScan);

    int deleteXmBoxHandoverScanByScanIds(String[] scanIds);

    int deleteXmBoxHandoverScanByScanId(String scanId);
}
