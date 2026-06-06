package com.aspect;

import com.alibaba.fastjson2.JSON;
import com.common.BusinessType;
import com.common.XmLog;
import com.domain.XmSysOperationLog;
import com.utils.IpUtils;
import com.utils.SecurityUtils;
import com.utils.StringUtils;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.aspectj.lang.reflect.MethodSignature;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import javax.servlet.http.HttpServletRequest;
import java.lang.reflect.Method;
import java.util.ArrayList;
import java.util.List;

@Aspect
@Component
public class XmLogAspect {

    private static final Logger log = LoggerFactory.getLogger(XmLogAspect.class);

    public XmLogAspect() {
        log.info("========== XmLogAspect 切面初始化成功 ==========");
    }

    @Autowired
    private com.service.IXmSysOperationLogService operationLogService;

    @Pointcut("@annotation(com.common.XmLog)")
    public void logPointcut() {
    }

    @Around("logPointcut()")
    public Object around(ProceedingJoinPoint point) throws Throwable {
        long startTime = System.currentTimeMillis();
        Object result = null;
        Throwable error = null;

        try {
            result = point.proceed();
            return result;
        } catch (Throwable e) {
            error = e;
            throw e;
        } finally {
            try {
                handleLog(point, result, error, System.currentTimeMillis() - startTime);
            } catch (Exception e) {
                log.error("记录操作日志异常: {}", e.getMessage());
            }
        }
    }

    private void handleLog(ProceedingJoinPoint joinPoint, Object result, Throwable error, long time) {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        XmLog xmLog = method.getAnnotation(XmLog.class);

        if (xmLog == null) {
            return;
        }

        XmSysOperationLog operationLog = new XmSysOperationLog();

        operationLog.setModuleName(xmLog.moduleName());
        operationLog.setOperationType(xmLog.businessType().name());

        String content = xmLog.content();
        if (StringUtils.isNotEmpty(content) && joinPoint.getArgs().length > 0) {
            try {
                Object[] args = joinPoint.getArgs();
                List<Object> argList = new ArrayList<>();
                for (Object arg : args) {
                    if (arg != null && !isFilterObject(arg)) {
                        argList.add(arg);
                    }
                }
                if (!argList.isEmpty()) {
                    content = formatContent(content, argList.toArray());
                }
            } catch (Exception e) {
                log.warn("解析日志内容占位符异常: {}", e.getMessage());
            }
        }
        operationLog.setOperationContent(content);

        operationLog.setOperationStatus(error == null ? "0" : "1");
        operationLog.setErrorMsg(error != null ? error.getMessage() : null);

        try {
            operationLog.setUserId(SecurityUtils.getUserId());
        } catch (Exception e) {
            operationLog.setUserId("system");
        }

        operationLog.setOperationTime(new java.util.Date());
        operationLog.setIpAddress(getIpAddress());
        operationLog.setRequestParams(getRequestParams(xmLog.isSaveRequestData(), joinPoint));

        try {
            operationLogService.insertXmSysOperationLog(operationLog);
        } catch (Exception e) {
            log.error("保存操作日志失败: {}", e.getMessage(), e);
        }
    }

    private String formatContent(String content, Object[] args) {
        if (args == null || args.length == 0 || StringUtils.isEmpty(content)) {
            return content;
        }
        for (int i = 0; i < args.length; i++) {
            content = content.replace("{" + i + "}", args[i] != null ? args[i].toString() : "null");
        }
        return content;
    }

    private String getIpAddress() {
        try {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                return IpUtils.getIpAddr(request);
            }
        } catch (Exception e) {
            log.warn("获取IP地址失败: {}", e.getMessage());
        }
        return "127.0.0.1";
    }

    private String getRequestParams(boolean saveRequestData, ProceedingJoinPoint joinPoint) {
        if (!saveRequestData) {
            return null;
        }
        try {
            MethodSignature signature = (MethodSignature) joinPoint.getSignature();
            String[] parameterNames = signature.getParameterNames();
            Object[] args = joinPoint.getArgs();

            if (parameterNames == null || args == null || parameterNames.length == 0) {
                return null;
            }

            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < parameterNames.length; i++) {
                Object arg = args[i];
                if (arg != null && !isFilterObject(arg)) {
                    if (sb.length() > 0) {
                        sb.append("&");
                    }
                    sb.append(parameterNames[i]).append("=").append(JSON.toJSONString(arg));
                }
            }
            return sb.toString();
        } catch (Exception e) {
            log.warn("获取请求参数失败: {}", e.getMessage());
            return null;
        }
    }

    private boolean isFilterObject(Object obj) {
        if (obj == null) {
            return true;
        }
        Class<?> clazz = obj.getClass();
        return clazz == javax.servlet.http.HttpServletRequest.class
                || clazz == javax.servlet.http.HttpServletResponse.class
                || clazz == org.springframework.web.multipart.MultipartFile.class;
    }
}