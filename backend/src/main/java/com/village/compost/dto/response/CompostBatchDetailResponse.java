package com.village.compost.dto.response;

import com.village.compost.enums.BatchStage;
import com.village.compost.enums.BatchStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class CompostBatchDetailResponse {
    private Long id;
    private String batchCode;
    private Long facilityId;
    private String facilityName;
    private String facilityCode;
    private String createdByName;
    private String batchName;
    private BigDecimal wasteInputQuantityKg;
    private BigDecimal estimatedCompostOutputKg;
    private BigDecimal actualCompostOutputKg;
    private BatchStage currentStage;
    private BatchStatus batchStatus;
    private LocalDate startDate;
    private LocalDate expectedCompletionDate;
    private LocalDate actualCompletionDate;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private List<CompostBatchInputResponse> inputs = new ArrayList<>();
    private List<CompostMonitoringResponse> monitoringRecords = new ArrayList<>();
    private List<CompostInspectionResponse> inspections = new ArrayList<>();
    private CompostInventoryResponse inventory;

    public CompostBatchDetailResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getBatchCode() {
        return batchCode;
    }

    public void setBatchCode(String batchCode) {
        this.batchCode = batchCode;
    }

    public Long getFacilityId() {
        return facilityId;
    }

    public void setFacilityId(Long facilityId) {
        this.facilityId = facilityId;
    }

    public String getFacilityName() {
        return facilityName;
    }

    public void setFacilityName(String facilityName) {
        this.facilityName = facilityName;
    }

    public String getFacilityCode() {
        return facilityCode;
    }

    public void setFacilityCode(String facilityCode) {
        this.facilityCode = facilityCode;
    }

    public String getCreatedByName() {
        return createdByName;
    }

    public void setCreatedByName(String createdByName) {
        this.createdByName = createdByName;
    }

    public String getBatchName() {
        return batchName;
    }

    public void setBatchName(String batchName) {
        this.batchName = batchName;
    }

    public BigDecimal getWasteInputQuantityKg() {
        return wasteInputQuantityKg;
    }

    public void setWasteInputQuantityKg(BigDecimal wasteInputQuantityKg) {
        this.wasteInputQuantityKg = wasteInputQuantityKg;
    }

    public BigDecimal getEstimatedCompostOutputKg() {
        return estimatedCompostOutputKg;
    }

    public void setEstimatedCompostOutputKg(BigDecimal estimatedCompostOutputKg) {
        this.estimatedCompostOutputKg = estimatedCompostOutputKg;
    }

    public BigDecimal getActualCompostOutputKg() {
        return actualCompostOutputKg;
    }

    public void setActualCompostOutputKg(BigDecimal actualCompostOutputKg) {
        this.actualCompostOutputKg = actualCompostOutputKg;
    }

    public BatchStage getCurrentStage() {
        return currentStage;
    }

    public void setCurrentStage(BatchStage currentStage) {
        this.currentStage = currentStage;
    }

    public BatchStatus getBatchStatus() {
        return batchStatus;
    }

    public void setBatchStatus(BatchStatus batchStatus) {
        this.batchStatus = batchStatus;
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

    public LocalDate getActualCompletionDate() {
        return actualCompletionDate;
    }

    public void setActualCompletionDate(LocalDate actualCompletionDate) {
        this.actualCompletionDate = actualCompletionDate;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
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

    public List<CompostBatchInputResponse> getInputs() {
        return inputs;
    }

    public void setInputs(List<CompostBatchInputResponse> inputs) {
        this.inputs = inputs;
    }

    public List<CompostMonitoringResponse> getMonitoringRecords() {
        return monitoringRecords;
    }

    public void setMonitoringRecords(List<CompostMonitoringResponse> monitoringRecords) {
        this.monitoringRecords = monitoringRecords;
    }

    public List<CompostInspectionResponse> getInspections() {
        return inspections;
    }

    public void setInspections(List<CompostInspectionResponse> inspections) {
        this.inspections = inspections;
    }

    public CompostInventoryResponse getInventory() {
        return inventory;
    }

    public void setInventory(CompostInventoryResponse inventory) {
        this.inventory = inventory;
    }
}
