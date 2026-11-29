package com.village.compost.entity;

import com.village.compost.enums.BatchStage;
import com.village.compost.enums.BatchStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "compost_batches", indexes = {
    @Index(name = "idx_batch_code", columnList = "batch_code", unique = true),
    @Index(name = "idx_batch_facility", columnList = "compost_facility_id"),
    @Index(name = "idx_batch_stage", columnList = "current_stage"),
    @Index(name = "idx_batch_status", columnList = "batch_status")
})
public class CompostBatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "batch_code", nullable = false, unique = true, length = 60)
    private String batchCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "compost_facility_id", nullable = false)
    private CompostFacility compostFacility;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_id", nullable = false)
    private User createdBy;

    @Column(name = "batch_name", nullable = false, length = 150)
    private String batchName;

    @Column(name = "waste_input_quantity_kg", nullable = false, precision = 12, scale = 2)
    private BigDecimal wasteInputQuantityKg = BigDecimal.ZERO;

    @Column(name = "estimated_compost_output_kg", precision = 12, scale = 2)
    private BigDecimal estimatedCompostOutputKg;

    @Column(name = "actual_compost_output_kg", precision = 12, scale = 2)
    private BigDecimal actualCompostOutputKg;

    @Enumerated(EnumType.STRING)
    @Column(name = "current_stage", nullable = false, length = 30)
    private BatchStage currentStage = BatchStage.WASTE_RECEIVED;

    @Enumerated(EnumType.STRING)
    @Column(name = "batch_status", nullable = false, length = 30)
    private BatchStatus batchStatus = BatchStatus.ACTIVE;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "expected_completion_date")
    private LocalDate expectedCompletionDate;

    @Column(name = "actual_completion_date")
    private LocalDate actualCompletionDate;

    @Column(name = "notes", length = 1000)
    private String notes;

    @OneToMany(mappedBy = "compostBatch", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CompostBatchInput> inputs = new ArrayList<>();

    @OneToMany(mappedBy = "compostBatch", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CompostMonitoringRecord> monitoringRecords = new ArrayList<>();

    @OneToMany(mappedBy = "compostBatch", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CompostQualityInspection> inspections = new ArrayList<>();

    @OneToOne(mappedBy = "compostBatch", cascade = CascadeType.ALL)
    private CompostInventory inventory;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public CompostBatch() {
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.currentStage == null) {
            this.currentStage = BatchStage.WASTE_RECEIVED;
        }
        if (this.batchStatus == null) {
            this.batchStatus = BatchStatus.ACTIVE;
        }
        if (this.wasteInputQuantityKg == null) {
            this.wasteInputQuantityKg = BigDecimal.ZERO;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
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

    public CompostFacility getCompostFacility() {
        return compostFacility;
    }

    public void setCompostFacility(CompostFacility compostFacility) {
        this.compostFacility = compostFacility;
    }

    public User getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(User createdBy) {
        this.createdBy = createdBy;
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

    public List<CompostBatchInput> getInputs() {
        return inputs;
    }

    public void setInputs(List<CompostBatchInput> inputs) {
        this.inputs = inputs;
    }

    public List<CompostMonitoringRecord> getMonitoringRecords() {
        return monitoringRecords;
    }

    public void setMonitoringRecords(List<CompostMonitoringRecord> monitoringRecords) {
        this.monitoringRecords = monitoringRecords;
    }

    public List<CompostQualityInspection> getInspections() {
        return inspections;
    }

    public void setInspections(List<CompostQualityInspection> inspections) {
        this.inspections = inspections;
    }

    public CompostInventory getInventory() {
        return inventory;
    }

    public void setInventory(CompostInventory inventory) {
        this.inventory = inventory;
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
