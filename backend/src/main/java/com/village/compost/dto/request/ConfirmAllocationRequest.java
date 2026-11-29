package com.village.compost.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class ConfirmAllocationRequest {

    @NotNull(message = "Compost request ID is required")
    private Long requestId;

    @NotNull(message = "Compost inventory ID is required")
    private Long inventoryId;

    @NotNull(message = "Allocated quantity in kg is required")
    @DecimalMin(value = "0.1", message = "Allocated quantity must be greater than 0")
    private BigDecimal allocatedQuantityKg;

    private Integer suitabilityScore;

    private String allocationExplanation;

    public ConfirmAllocationRequest() {
    }

    public ConfirmAllocationRequest(Long requestId, Long inventoryId, BigDecimal allocatedQuantityKg, Integer suitabilityScore, String allocationExplanation) {
        this.requestId = requestId;
        this.inventoryId = inventoryId;
        this.allocatedQuantityKg = allocatedQuantityKg;
        this.suitabilityScore = suitabilityScore;
        this.allocationExplanation = allocationExplanation;
    }

    public Long getRequestId() {
        return requestId;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public Long getInventoryId() {
        return inventoryId;
    }

    public void setInventoryId(Long inventoryId) {
        this.inventoryId = inventoryId;
    }

    public BigDecimal getAllocatedQuantityKg() {
        return allocatedQuantityKg;
    }

    public void setAllocatedQuantityKg(BigDecimal allocatedQuantityKg) {
        this.allocatedQuantityKg = allocatedQuantityKg;
    }

    public Integer getSuitabilityScore() {
        return suitabilityScore;
    }

    public void setSuitabilityScore(Integer suitabilityScore) {
        this.suitabilityScore = suitabilityScore;
    }

    public String getAllocationExplanation() {
        return allocationExplanation;
    }

    public void setAllocationExplanation(String allocationExplanation) {
        this.allocationExplanation = allocationExplanation;
    }
}
