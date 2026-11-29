package com.village.compost.dto.response;

import java.math.BigDecimal;
import java.util.List;

public class HouseholdDashboardResponse {
    private BigDecimal totalWasteDonatedKg;
    private long totalPickupRequests;
    private long pendingPickups;
    private long assignedPickups;
    private long inProgressPickups;
    private long completedPickups;
    private long cancelledPickups;
    private List<WastePickupResponse> recentPickups;

    public HouseholdDashboardResponse() {
    }

    public BigDecimal getTotalWasteDonatedKg() {
        return totalWasteDonatedKg;
    }

    public void setTotalWasteDonatedKg(BigDecimal totalWasteDonatedKg) {
        this.totalWasteDonatedKg = totalWasteDonatedKg;
    }

    public long getTotalPickupRequests() {
        return totalPickupRequests;
    }

    public void setTotalPickupRequests(long totalPickupRequests) {
        this.totalPickupRequests = totalPickupRequests;
    }

    public long getPendingPickups() {
        return pendingPickups;
    }

    public void setPendingPickups(long pendingPickups) {
        this.pendingPickups = pendingPickups;
    }

    public long getAssignedPickups() {
        return assignedPickups;
    }

    public void setAssignedPickups(long assignedPickups) {
        this.assignedPickups = assignedPickups;
    }

    public long getInProgressPickups() {
        return inProgressPickups;
    }

    public void setInProgressPickups(long inProgressPickups) {
        this.inProgressPickups = inProgressPickups;
    }

    public long getCompletedPickups() {
        return completedPickups;
    }

    public void setCompletedPickups(long completedPickups) {
        this.completedPickups = completedPickups;
    }

    public long getCancelledPickups() {
        return cancelledPickups;
    }

    public void setCancelledPickups(long cancelledPickups) {
        this.cancelledPickups = cancelledPickups;
    }

    public List<WastePickupResponse> getRecentPickups() {
        return recentPickups;
    }

    public void setRecentPickups(List<WastePickupResponse> recentPickups) {
        this.recentPickups = recentPickups;
    }
}
