package com.controller;

import java.io.UnsupportedEncodingException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.Map;

import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONObject;
import com.common.*;
import com.domain.*;
import com.domain.vo.XmSysUserVo;
import com.utils.HttpUtils;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import com.service.IXmSysUserService;
import com.utils.ExcelUtil;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import javax.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.domain.vo.XmFinanceProfitLossVo;

import javax.validation.Valid;

/**
 * 天气查询接口（第三方接口转发）
 *
 * 数据源：<a href="https://api.asilu.com/weather/">https://api.asilu.com/weather/</a>
 *
 * @author ruoyi
 */
@RestController
@RequestMapping("/xm/weather")
public class XmWeatherController extends BaseController
{
    private static final String WEATHER_API = "https://api.asilu.com/weather/";

    /**
     * 查询指定城市天气
     *
     * @param city 城市（必填），如：重庆
     */
    @PreAuthorize("isAuthenticated()")
    @RequestMapping(method = { RequestMethod.GET, RequestMethod.POST })
    public AjaxResult getWeather(@RequestParam("city") String city)
    {
        if (StringUtils.isBlank(city))
        {
            return AjaxResult.error("city不能为空");
        }

        String encodedCity = null;
        try {
            encodedCity = URLEncoder.encode(city.trim(), StandardCharsets.UTF_8.name());
        } catch (UnsupportedEncodingException e) {
            throw new RuntimeException(e);
        }
        String resp = HttpUtils.sendGet(WEATHER_API, "city=" + encodedCity);
        if (StringUtils.isEmpty(resp))
        {
            return AjaxResult.error("天气服务无响应");
        }

        try
        {
            JSONObject data = JSON.parseObject(resp);
            return success(data);
        }
        catch (Exception e)
        {
            // 第三方返回非 JSON 的兜底
            return success(resp);
        }
    }
}

