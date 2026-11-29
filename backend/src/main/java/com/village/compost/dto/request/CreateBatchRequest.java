package com.village.compost.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class CreateBatchRequest {

    @NotNull(message = "Facility ID is required")
    private Long facilityId;

    @NotBlank(message = "Batch name is required")
    @Size(max = 150, message = "Batch name cannot exceed 150 characters")
    private String batchName;

    private LocalDate startDate;

    private LocalDate expectedCompletionDate;

    @DecimalMin(value = "0.0", message = "Estimated output must be >= 0")
    private BigDecimal estimatedCompostOutputKg;

    private String notes;

    private List<Long> wasteIntakeIds;

    public CreateBatchRequest() {
    }

    public CreateBatchRequest(Long facilityId, String batchName, LocalDate startDate, LocalDate expectedCompletionDate, BigDecimal estimatedCompostOutputKg, String notes, List<Long> wasteIntakeIds) {
        this.facilityId = facilityId;
        this.batchName = batchName;
        this.startDate = startDate;
        this.expectedCompletionDate = expectedCompletionDate;
        this.estimatedCompostOutputKg = estimatedCompostOutputKg;
        this.notes = notes;
        this.wasteIntakeIds = wasteIntakeIds;
    }

    public Long getFacilityId() {
        return facilityId;
    }

    public void setFacilityId(Long facilityId) {
        this.facilityId = facilityId;
    }

    public String getBatchName() {
        return batchName;
    }

    public void setBatchName(String batchName) {
        this.batchName = batchName;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getExpectedCompletionDate() {
        return expectedCompletionDate;
    }

    public void setExpectedCompletionDate(LocalDate expectedCompletionDate) {
        this.expectedCompletionDate = expectedCompletionDate;
    }

    public BigDecimal getEstimatedCompostOutputKg() {
        return estimatedCompostOutputKg;
    }

    public void setEstimatedCompostOutputKg(BigDecimal estimatedCompostOutputKg) {
        this.estimatedCompostOutputKg = estimatedCompostOutputKg;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public List<Long> getWasteIntakeIds() {
        return wasteIntakeIds;
    }

    public void setWasteIntakeIds(List<Long> wasteIntakeIds) {
        this.wasteIntakeIds = wasteIntakeIds;
    }
}
