package com.village.compost.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class UpdateVillageDistanceRequest {

    @NotNull(message = "Distance in km is required")
    @DecimalMin(value = "0.0", message = "Distance cannot be negative")
    private BigDecimal distanceKm;

    private Boolean active;

    public UpdateVillageDistanceRequest() {
    }

    public UpdateVillageDistanceRequest(BigDecimal distanceKm, Boolean active) {
        this.distanceKm = distanceKm;
        this.active = active;
    }

    public BigDecimal getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(BigDecimal distanceKm) {
        this.distanceKm = distanceKm;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}
