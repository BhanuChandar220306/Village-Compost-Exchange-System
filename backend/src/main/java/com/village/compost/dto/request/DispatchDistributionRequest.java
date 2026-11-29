package com.village.compost.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class DispatchDistributionRequest {

    @NotNull(message = "Dispatched quantity is required")
    @DecimalMin(value = "0.1", message = "Dispatched quantity must be greater than 0")
    private BigDecimal dispatchedQuantityKg;

    @Size(max = 500, message = "Remarks cannot exceed 500 characters")
    private String remarks;

    public DispatchDistributionRequest() {
    }

    public DispatchDistributionRequest(BigDecimal dispatchedQuantityKg, String remarks) {
        this.dispatchedQuantityKg = dispatchedQuantityKg;
        this.remarks = remarks;
    }

    public BigDecimal getDispatchedQuantityKg() {
        return dispatchedQuantityKg;
    }

    public void setDispatchedQuantityKg(BigDecimal dispatchedQuantityKg) {
        this.dispatchedQuantityKg = dispatchedQuantityKg;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
