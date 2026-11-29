package com.village.compost.dto.response;

import java.math.BigDecimal;
import java.util.Map;

public class FacilityDashboardStatsResponse {
    private long totalFacilities;
    private long activeFacilities;
    private BigDecimal totalWasteReceivedKg;
    private BigDecimal totalWasteInBatchesKg;
    private long activeBatchesCount;
    private long completedBatchesCount;
    private BigDecimal totalCompostProducedKg;
    private BigDecimal availableInventoryKg;
    private long totalInspectionsCount;
    private long approvedCertificatesCount;
    private Map<String, Long> batchesByStage;

    public FacilityDashboardStatsResponse() {
    }

    public long getTotalFacilities() {
        return totalFacilities;
    }

    public void setTotalFacilities(long totalFacilities) {
        this.totalFacilities = totalFacilities;
    }

    public long getActiveFacilities() {
        return activeFacilities;
    }

    public void setActiveFacilities(long activeFacilities) {
        this.activeFacilities = activeFacilities;
    }

    public BigDecimal getTotalWasteReceivedKg() {
        return totalWasteReceivedKg;
    }

    public void setTotalWasteReceivedKg(BigDecimal totalWasteReceivedKg) {
        this.totalWasteReceivedKg = totalWasteReceivedKg;
    }

    public BigDecimal getTotalWasteInBatchesKg() {
        return totalWasteInBatchesKg;
    }

    public void setTotalWasteInBatchesKg(BigDecimal totalWasteInBatchesKg) {
        this.totalWasteInBatchesKg = totalWasteInBatchesKg;
    }

    public long getActiveBatchesCount() {
        return activeBatchesCount;
    }

    public void setActiveBatchesCount(long activeBatchesCount) {
        this.activeBatchesCount = activeBatchesCount;
    }

    public long getCompletedBatchesCount() {
        return completedBatchesCount;
    }

    public void setCompletedBatchesCount(long completedBatchesCount) {
        this.completedBatchesCount = completedBatchesCount;
    }

    public BigDecimal getTotalCompostProducedKg() {
        return totalCompostProducedKg;
    }

    public void setTotalCompostProducedKg(BigDecimal totalCompostProducedKg) {
        this.totalCompostProducedKg = totalCompostProducedKg;
    }

    public BigDecimal getAvailableInventoryKg() {
        return availableInventoryKg;
    }

    public void setAvailableInventoryKg(BigDecimal availableInventoryKg) {
        this.availableInventoryKg = availableInventoryKg;
    }

    public long getTotalInspectionsCount() {
        return totalInspectionsCount;
    }

    public void setTotalInspectionsCount(long totalInspectionsCount) {
        this.totalInspectionsCount = totalInspectionsCount;
    }

    public long getApprovedCertificatesCount() {
        return approvedCertificatesCount;
    }

    public void setApprovedCertificatesCount(long approvedCertificatesCount) {
        this.approvedCertificatesCount = approvedCertificatesCount;
    }

    public Map<String, Long> getBatchesByStage() {
        return batchesByStage;
    }

    public void setBatchesByStage(Map<String, Long> batchesByStage) {
        this.batchesByStage = batchesByStage;
    }
}
