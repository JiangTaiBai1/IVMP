package com.domain.vo;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;
 /**
     * 订单产销趋势 ECharts 适配 VO
     */
    public class XmOrderTrendEchartsVo implements Serializable {
        private static final long serialVersionUID = 1L;

        /** X轴标签（如 ["2026-03-01", "2026-03-02"]） */
        private List<String> xAxisLabels;

        /** 订单数量系列数据（如 [5, 8, 12]） */
        private List<Long> orderCountSeries;

        /** 订单金额系列数据（如 [1288.50, 2560.00, 3800.00]） */
        private List<BigDecimal> orderAmountSeries;

        // Getter & Setter
        public List<String> getXAxisLabels() {
            return xAxisLabels;
        }

        public void setXAxisLabels(List<String> xAxisLabels) {
            this.xAxisLabels = xAxisLabels;
        }

        public List<Long> getOrderCountSeries() {
            return orderCountSeries;
        }

        public void setOrderCountSeries(List<Long> orderCountSeries) {
            this.orderCountSeries = orderCountSeries;
        }

        public List<BigDecimal> getOrderAmountSeries() {
            return orderAmountSeries;
        }

        public void setOrderAmountSeries(List<BigDecimal> orderAmountSeries) {
            this.orderAmountSeries = orderAmountSeries;
        }
}
