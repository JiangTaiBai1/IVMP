package com.mapper;

import java.util.List;

import com.domain.XmBoxHandoverScan;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;



/**
 * 箱码扫码交接记录Mapper接口
 */
@Mapper
public interface XmBoxHandoverScanMapper
{
    XmBoxHandoverScan selectXmBoxHandoverScanByScanId(@Param("scanId") String scanId);

    List<XmBoxHandoverScan> selectXmBoxHandoverScanList(XmBoxHandoverScan xmBoxHandoverScan);

    int insertXmBoxHandoverScan(XmBoxHandoverScan xmBoxHandoverScan);

    int updateXmBoxHandoverScan(XmBoxHandoverScan xmBoxHandoverScan);

    int deleteXmBoxHandoverScanByScanId(@Param("scanId") String scanId);

    int deleteXmBoxHandoverScanByScanIds(String[] scanIds);
}
