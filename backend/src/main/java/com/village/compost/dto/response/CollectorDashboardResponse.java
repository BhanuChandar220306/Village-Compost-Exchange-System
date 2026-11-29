package com.village.compost.dto.response;

import java.math.BigDecimal;
import java.util.List;

public class CollectorDashboardResponse {
    private long availablePickups;
    private long assignedPickups;
    private long inProgressPickups;
    private long completedPickups;
    private BigDecimal totalWasteCollectedKg;
    private List<WastePickupResponse> activeAssignedPickups;
    private List<WasteCollectionResponse> recentCollections;

    public CollectorDashboardResponse() {
    }

    public long getAvailablePickups() {
        return availablePickups;
    }

    public void setAvailablePickups(long availablePickups) {
        this.availablePickups = availablePickups;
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

    public BigDecimal getTotalWasteCollectedKg() {
        return totalWasteCollectedKg;
    }

    public void setTotalWasteCollectedKg(BigDecimal totalWasteCollectedKg) {
        this.totalWasteCollectedKg = totalWasteCollectedKg;
    }

    public List<WastePickupResponse> getActiveAssignedPickups() {
        return activeAssignedPickups;
    }

    public void setActiveAssignedPickups(List<WastePickupResponse> activeAssignedPickups) {
        this.activeAssignedPickups = activeAssignedPickups;
    }

    public List<WasteCollectionResponse> getRecentCollections() {
        return recentCollections;
    }

    public void setRecentCollections(List<WasteCollectionResponse> recentCollections) {
        this.recentCollections = recentCollections;
    }
}
