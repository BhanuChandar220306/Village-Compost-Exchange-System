package com.village.compost.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class CreateVillageDistanceRequest {

    @NotBlank(message = "Source village is required")
    @Size(max = 100, message = "Source village cannot exceed 100 characters")
    private String sourceVillage;

    @NotBlank(message = "Destination village is required")
    @Size(max = 100, message = "Destination village cannot exceed 100 characters")
    private String destinationVillage;

    @NotNull(message = "Distance in km is required")
    @DecimalMin(value = "0.0", message = "Distance cannot be negative")
    private BigDecimal distanceKm;

    private Boolean active = true;

    public CreateVillageDistanceRequest() {
    }

    public CreateVillageDistanceRequest(String sourceVillage, String destinationVillage, BigDecimal distanceKm, Boolean active) {
        this.sourceVillage = sourceVillage;
        this.destinationVillage = destinationVillage;
        this.distanceKm = distanceKm;
        this.active = active != null ? active : true;
    }

    public String getSourceVillage() {
        return sourceVillage;
    }

    public void setSourceVillage(String sourceVillage) {
        this.sourceVillage = sourceVillage;
    }

    public String getDestinationVillage() {
        return destinationVillage;
    }

    public void setDestinationVillage(String destinationVillage) {
        this.destinationVillage = destinationVillage;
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
