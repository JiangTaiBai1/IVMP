package com.service;

import com.domain.*;
import com.domain.vo.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * 打包箱单（箱码清单）Service接口
 */
public interface IXmPackingBoxService
{
    XmPackingBox selectXmPackingBoxByBoxId(String boxId);

    XmPackingBox selectXmPackingBoxByBoxCode(String boxCode);

    List<XmPackingBox> selectXmPackingBoxList(XmPackingBox xmPackingBox);

    int insertXmPackingBox(XmPackingBox xmPackingBox);

    int updateXmPackingBox(XmPackingBox xmPackingBox);

    int deleteXmPackingBoxByBoxIds(String[] boxIds);

    int deleteXmPackingBoxByBoxId(String boxId);
}
