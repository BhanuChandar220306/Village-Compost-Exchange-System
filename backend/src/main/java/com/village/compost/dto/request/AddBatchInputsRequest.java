package com.village.compost.dto.request;

import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public class AddBatchInputsRequest {

    @NotEmpty(message = "At least one waste intake ID must be provided")
    private List<Long> wasteIntakeIds;

    public AddBatchInputsRequest() {
    }

    public AddBatchInputsRequest(List<Long> wasteIntakeIds) {
        this.wasteIntakeIds = wasteIntakeIds;
    }

    public List<Long> getWasteIntakeIds() {
        return wasteIntakeIds;
    }

    public void setWasteIntakeIds(List<Long> wasteIntakeIds) {
        this.wasteIntakeIds = wasteIntakeIds;
    }
}
