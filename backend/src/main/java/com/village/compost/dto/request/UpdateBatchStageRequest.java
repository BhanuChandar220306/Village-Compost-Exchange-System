package com.village.compost.dto.request;

import com.village.compost.enums.BatchStage;
import jakarta.validation.constraints.NotNull;

public class UpdateBatchStageRequest {

    @NotNull(message = "Target stage is required")
    private BatchStage targetStage;

    private String notes;

    public UpdateBatchStageRequest() {
    }

    public UpdateBatchStageRequest(BatchStage targetStage, String notes) {
        this.targetStage = targetStage;
        this.notes = notes;
    }

    public BatchStage getTargetStage() {
        return targetStage;
    }

    public void setTargetStage(BatchStage targetStage) {
        this.targetStage = targetStage;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
