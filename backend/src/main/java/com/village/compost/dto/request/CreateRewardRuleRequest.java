package com.village.compost.dto.request;

import com.village.compost.enums.WasteCategory;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class CreateRewardRuleRequest {

    @NotNull(message = "Waste category is required")
    private WasteCategory wasteCategory;

    @NotNull(message = "Points per kg is required")
    @DecimalMin(value = "0.01", message = "Points per kg must be greater than 0")
    private BigDecimal pointsPerKg;

    private BigDecimal minimumEligibleWeightKg;

    private Integer maximumPointsPerCollection;

    private Boolean active = true;

    public CreateRewardRuleRequest() {
    }

    public WasteCategory getWasteCategory() {
        return wasteCategory;
    }

    public void setWasteCategory(WasteCategory wasteCategory) {
        this.wasteCategory = wasteCategory;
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

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}
