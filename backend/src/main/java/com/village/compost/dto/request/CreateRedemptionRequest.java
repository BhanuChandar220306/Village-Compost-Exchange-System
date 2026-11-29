package com.village.compost.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class CreateRedemptionRequest {

    @NotNull(message = "Reward item ID is required")
    private Long rewardItemId;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity = 1;

    public CreateRedemptionRequest() {
    }

    public Long getRewardItemId() {
        return rewardItemId;
    }

    public void setRewardItemId(Long rewardItemId) {
        this.rewardItemId = rewardItemId;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
}
