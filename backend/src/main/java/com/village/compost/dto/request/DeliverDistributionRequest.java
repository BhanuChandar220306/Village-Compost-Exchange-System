package com.village.compost.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class DeliverDistributionRequest {

    @NotNull(message = "Delivered quantity is required")
    @DecimalMin(value = "0.1", message = "Delivered quantity must be greater than 0")
    private BigDecimal deliveredQuantityKg;

    @Size(max = 500, message = "Remarks cannot exceed 500 characters")
    private String remarks;

    public DeliverDistributionRequest() {
    }

    public DeliverDistributionRequest(BigDecimal deliveredQuantityKg, String remarks) {
        this.deliveredQuantityKg = deliveredQuantityKg;
        this.remarks = remarks;
    }

    public BigDecimal getDeliveredQuantityKg() {
        return deliveredQuantityKg;
    }

    public void setDeliveredQuantityKg(BigDecimal deliveredQuantityKg) {
        this.deliveredQuantityKg = deliveredQuantityKg;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
