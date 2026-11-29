package com.village.compost.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class VillageDistanceResponse {
    private Long id;
    private String sourceVillage;
    private String destinationVillage;
    private BigDecimal distanceKm;
    private Boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public VillageDistanceResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
