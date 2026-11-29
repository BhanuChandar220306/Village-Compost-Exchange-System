package com.village.compost.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CreateIntakeRequest {

    @NotNull(message = "Facility ID is required")
    private Long facilityId;

    @NotNull(message = "Waste collection ID is required")
    private Long wasteCollectionId;

    @DecimalMin(value = "0.01", message = "Received quantity must be greater than 0")
    private BigDecimal receivedQuantityKg;

    private LocalDateTime receivedAt;

    private String remarks;

    public CreateIntakeRequest() {
    }

    public CreateIntakeRequest(Long facilityId, Long wasteCollectionId, BigDecimal receivedQuantityKg, LocalDateTime receivedAt, String remarks) {
        this.facilityId = facilityId;
        this.wasteCollectionId = wasteCollectionId;
        this.receivedQuantityKg = receivedQuantityKg;
        this.receivedAt = receivedAt;
        this.remarks = remarks;
    }

    public Long getFacilityId() {
        return facilityId;
    }

    public void setFacilityId(Long facilityId) {
        this.facilityId = facilityId;
    }

    public Long getWasteCollectionId() {
        return wasteCollectionId;
    }

    public void setWasteCollectionId(Long wasteCollectionId) {
        this.wasteCollectionId = wasteCollectionId;
    }

    public BigDecimal getReceivedQuantityKg() {
        return receivedQuantityKg;
    }

    public void setReceivedQuantityKg(BigDecimal receivedQuantityKg) {
        this.receivedQuantityKg = receivedQuantityKg;
    }

    public LocalDateTime getReceivedAt() {
        return receivedAt;
    }

    public void setReceivedAt(LocalDateTime receivedAt) {
        this.receivedAt = receivedAt;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
