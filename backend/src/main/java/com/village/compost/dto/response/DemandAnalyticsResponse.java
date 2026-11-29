package com.village.compost.dto.response;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class DemandAnalyticsResponse {
    private BigDecimal totalRequestedKg;
    private BigDecimal totalAllocatedKg;
    private BigDecimal totalDeliveredKg;
    private long totalRequestsCount;
    private long approvedRequestsCount;
    private long rejectedRequestsCount;
    private long pendingRequestsCount;

    // By village
    private List<VillageDemandItem> demandByVillage;

    // By crop
    private List<CropDemandItem> demandByCrop;

    // Monthly historical trends
    private List<MonthlyDemandItem> monthlyTrends;

    // Forecast projection
    private String forecastStatus; // e.g. "ESTIMATED_AVAILABLE" or "INSUFFICIENT_DATA"
    private String forecastDisclaimer;
    private BigDecimal estimatedUpcomingMonthDemandKg;

    public DemandAnalyticsResponse() {
    }

    public static class VillageDemandItem {
        private String village;
        private BigDecimal totalRequestedKg;
        private long requestCount;

        public VillageDemandItem() {}
        public VillageDemandItem(String village, BigDecimal totalRequestedKg, long requestCount) {
            this.village = village;
            this.totalRequestedKg = totalRequestedKg;
            this.requestCount = requestCount;
        }

        public String getVillage() { return village; }
        public void setVillage(String village) { this.village = village; }
        public BigDecimal getTotalRequestedKg() { return totalRequestedKg; }
        public void setTotalRequestedKg(BigDecimal totalRequestedKg) { this.totalRequestedKg = totalRequestedKg; }
        public long getRequestCount() { return requestCount; }
        public void setRequestCount(long requestCount) { this.requestCount = requestCount; }
    }

    public static class CropDemandItem {
        private String cropType;
        private BigDecimal totalRequestedKg;
        private long requestCount;

        public CropDemandItem() {}
        public CropDemandItem(String cropType, BigDecimal totalRequestedKg, long requestCount) {
            this.cropType = cropType;
            this.totalRequestedKg = totalRequestedKg;
            this.requestCount = requestCount;
        }

        public String getCropType() { return cropType; }
        public void setCropType(String cropType) { this.cropType = cropType; }
        public BigDecimal getTotalRequestedKg() { return totalRequestedKg; }
        public void setTotalRequestedKg(BigDecimal totalRequestedKg) { this.totalRequestedKg = totalRequestedKg; }
        public long getRequestCount() { return requestCount; }
        public void setRequestCount(long requestCount) { this.requestCount = requestCount; }
    }

    public static class MonthlyDemandItem {
        private String month;
        private BigDecimal totalRequestedKg;
        private long requestCount;

        public MonthlyDemandItem() {}
        public MonthlyDemandItem(String month, BigDecimal totalRequestedKg, long requestCount) {
            this.month = month;
            this.totalRequestedKg = totalRequestedKg;
            this.requestCount = requestCount;
        }

        public String getMonth() { return month; }
        public void setMonth(String month) { this.month = month; }
        public BigDecimal getTotalRequestedKg() { return totalRequestedKg; }
        public void setTotalRequestedKg(BigDecimal totalRequestedKg) { this.totalRequestedKg = totalRequestedKg; }
        public long getRequestCount() { return requestCount; }
        public void setRequestCount(long requestCount) { this.requestCount = requestCount; }
    }

    public BigDecimal getTotalRequestedKg() {
        return totalRequestedKg;
    }

    public void setTotalRequestedKg(BigDecimal totalRequestedKg) {
        this.totalRequestedKg = totalRequestedKg;
    }

    public BigDecimal getTotalAllocatedKg() {
        return totalAllocatedKg;
    }

    public void setTotalAllocatedKg(BigDecimal totalAllocatedKg) {
        this.totalAllocatedKg = totalAllocatedKg;
    }

    public BigDecimal getTotalDeliveredKg() {
        return totalDeliveredKg;
    }

    public void setTotalDeliveredKg(BigDecimal totalDeliveredKg) {
        this.totalDeliveredKg = totalDeliveredKg;
    }

    public long getTotalRequestsCount() {
        return totalRequestsCount;
    }

    public void setTotalRequestsCount(long totalRequestsCount) {
        this.totalRequestsCount = totalRequestsCount;
    }

    public long getApprovedRequestsCount() {
        return approvedRequestsCount;
    }

    public void setApprovedRequestsCount(long approvedRequestsCount) {
        this.approvedRequestsCount = approvedRequestsCount;
    }

    public long getRejectedRequestsCount() {
        return rejectedRequestsCount;
    }

    public void setRejectedRequestsCount(long rejectedRequestsCount) {
        this.rejectedRequestsCount = rejectedRequestsCount;
    }

    public long getPendingRequestsCount() {
        return pendingRequestsCount;
    }

    public void setPendingRequestsCount(long pendingRequestsCount) {
        this.pendingRequestsCount = pendingRequestsCount;
    }

    public List<VillageDemandItem> getDemandByVillage() {
        return demandByVillage;
    }

    public void setDemandByVillage(List<VillageDemandItem> demandByVillage) {
        this.demandByVillage = demandByVillage;
    }

    public List<CropDemandItem> getDemandByCrop() {
        return demandByCrop;
    }

    public void setDemandByCrop(List<CropDemandItem> demandByCrop) {
        this.demandByCrop = demandByCrop;
    }

    public List<MonthlyDemandItem> getMonthlyTrends() {
        return monthlyTrends;
    }

    public void setMonthlyTrends(List<MonthlyDemandItem> monthlyTrends) {
        this.monthlyTrends = monthlyTrends;
    }

    public String getForecastStatus() {
        return forecastStatus;
    }

    public void setForecastStatus(String forecastStatus) {
        this.forecastStatus = forecastStatus;
    }

    public String getForecastDisclaimer() {
        return forecastDisclaimer;
    }

    public void setForecastDisclaimer(String forecastDisclaimer) {
        this.forecastDisclaimer = forecastDisclaimer;
    }

    public BigDecimal getEstimatedUpcomingMonthDemandKg() {
        return estimatedUpcomingMonthDemandKg;
    }

    public void setEstimatedUpcomingMonthDemandKg(BigDecimal estimatedUpcomingMonthDemandKg) {
        this.estimatedUpcomingMonthDemandKg = estimatedUpcomingMonthDemandKg;
    }
}
