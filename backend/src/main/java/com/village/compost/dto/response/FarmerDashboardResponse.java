package com.village.compost.dto.response;

import java.math.BigDecimal;

public class FarmerDashboardResponse {
    private boolean hasProfile;
    private FarmerProfileResponse profile;
    private long totalRequests;
    private long pendingRequests;
    private long approvedRequests;
    private BigDecimal totalRequestedKg;
    private BigDecimal totalAllocatedKg;
    private BigDecimal totalDeliveredKg;
    private BigDecimal availableCompostStockKg;

    public FarmerDashboardResponse() {
    }

    public boolean isHasProfile() {
        return hasProfile;
    }

    public void setHasProfile(boolean hasProfile) {
        this.hasProfile = hasProfile;
    }

    public FarmerProfileResponse getProfile() {
        return profile;
    }

    public void setProfile(FarmerProfileResponse profile) {
        this.profile = profile;
    }

    public long getTotalRequests() {
        return totalRequests;
    }

    public void setTotalRequests(long totalRequests) {
        this.totalRequests = totalRequests;
    }

    public long getPendingRequests() {
        return pendingRequests;
    }

    public void setPendingRequests(long pendingRequests) {
        this.pendingRequests = pendingRequests;
    }

    public long getApprovedRequests() {
        return approvedRequests;
    }

    public void setApprovedRequests(long approvedRequests) {
        this.approvedRequests = approvedRequests;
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

    public BigDecimal getAvailableCompostStockKg() {
        return availableCompostStockKg;
    }

    public void setAvailableCompostStockKg(BigDecimal availableCompostStockKg) {
        this.availableCompostStockKg = availableCompostStockKg;
    }
}
