package com.village.compost.dto.response;

import com.village.compost.enums.WasteCategory;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class RewardRuleResponse {

    private Long id;
    private WasteCategory wasteCategory;
    private String categoryDisplayName;
    private BigDecimal pointsPerKg;
    private BigDecimal minimumEligibleWeightKg;
    private Integer maximumPointsPerCollection;
    private boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public RewardRuleResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public WasteCategory getWasteCategory() {
        return wasteCategory;
    }

    public void setWasteCategory(WasteCategory wasteCategory) {
        this.wasteCategory = wasteCategory;
    }

    public String getCategoryDisplayName() {
        return categoryDisplayName;
    }

    public void setCategoryDisplayName(String categoryDisplayName) {
        this.categoryDisplayName = categoryDisplayName;
    }

    public BigDecimal getPointsPerKg() {
        return pointsPerKg;
    }

    public void setPointsPerKg(BigDecimal pointsPerKg) {
        this.pointsPerKg = pointsPerKg;
    }

    public BigDecimal getMinimumEligibleWeightKg() {
        return minimumEligibleWeightKg;
    }

    public void setMinimumEligibleWeightKg(BigDecimal minimumEligibleWeightKg) {
        this.minimumEligibleWeightKg = minimumEligibleWeightKg;
    }

    public Integer getMaximumPointsPerCollection() {
        return maximumPointsPerCollection;
    }

    public void setMaximumPointsPerCollection(Integer maximumPointsPerCollection) {
        this.maximumPointsPerCollection = maximumPointsPerCollection;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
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
