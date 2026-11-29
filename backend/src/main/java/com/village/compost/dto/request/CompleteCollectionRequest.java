package com.village.compost.dto.request;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class CompleteCollectionRequest {

    @NotNull(message = "Actual collected quantity is required")
    @DecimalMin(value = "0.10", message = "Actual collected quantity must be at least 0.10 kg")
    @DecimalMax(value = "10000.00", message = "Actual collected quantity cannot exceed 10000 kg")
    @Digits(integer = 8, fraction = 2, message = "Actual quantity must be valid decimal (up to 2 decimals)")
    private BigDecimal actualQuantity;

    @Size(max = 1000, message = "Collection remarks cannot exceed 1000 characters")
    private String collectionRemarks;

    public CompleteCollectionRequest() {
    }

    public CompleteCollectionRequest(BigDecimal actualQuantity, String collectionRemarks) {
        this.actualQuantity = actualQuantity;
        this.collectionRemarks = collectionRemarks;
    }

    public BigDecimal getActualQuantity() {
        return actualQuantity;
    }

    public void setActualQuantity(BigDecimal actualQuantity) {
        this.actualQuantity = actualQuantity;
    }

    public String getCollectionRemarks() {
        return collectionRemarks;
    }

    public void setCollectionRemarks(String collectionRemarks) {
        this.collectionRemarks = collectionRemarks;
    }
}
