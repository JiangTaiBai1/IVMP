package com.mapper;

import java.util.List;

import com.domain.XmPackingBox;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 打包箱单（箱码清单）Mapper接口
 */
@Mapper

public interface XmPackingBoxMapper
{
    XmPackingBox selectXmPackingBoxByBoxId(@Param("boxId") String boxId);

    XmPackingBox selectXmPackingBoxByBoxCode(@Param("boxCode") String boxCode);

    List<XmPackingBox> selectXmPackingBoxList(XmPackingBox xmPackingBox);

    int insertXmPackingBox(XmPackingBox xmPackingBox);

    int updateXmPackingBox(XmPackingBox xmPackingBox);

    int deleteXmPackingBoxByBoxId(@Param("boxId") String boxId);

    int deleteXmPackingBoxByBoxIds(String[] boxIds);
}
