package com.village.compost.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "compost_batch_inputs", indexes = {
    @Index(name = "idx_batch_input_batch", columnList = "compost_batch_id"),
    @Index(name = "idx_batch_input_intake", columnList = "waste_intake_id", unique = true)
})
public class CompostBatchInput {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "compost_batch_id", nullable = false)
    private CompostBatch compostBatch;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "waste_intake_id", nullable = false, unique = true)
    private FacilityWasteIntake wasteIntake;

    @Column(name = "quantity_kg", nullable = false, precision = 10, scale = 2)
    private BigDecimal quantityKg;

    @Column(name = "added_at", nullable = false)
    private LocalDateTime addedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "added_by_id", nullable = false)
    private User addedBy;

    public CompostBatchInput() {
    }

    @PrePersist
    protected void onCreate() {
        if (this.addedAt == null) {
            this.addedAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public CompostBatch getCompostBatch() {
        return compostBatch;
    }

    public void setCompostBatch(CompostBatch compostBatch) {
        this.compostBatch = compostBatch;
    }

    public FacilityWasteIntake getWasteIntake() {
        return wasteIntake;
    }

    public void setWasteIntake(FacilityWasteIntake wasteIntake) {
        this.wasteIntake = wasteIntake;
    }

    public BigDecimal getQuantityKg() {
        return quantityKg;
    }

    public void setQuantityKg(BigDecimal quantityKg) {
        this.quantityKg = quantityKg;
    }

    public LocalDateTime getAddedAt() {
        return addedAt;
    }

    public void setAddedAt(LocalDateTime addedAt) {
        this.addedAt = addedAt;
    }

    public User getAddedBy() {
        return addedBy;
    }

    public void setAddedBy(User addedBy) {
        this.addedBy = addedBy;
    }
}
