package com.village.compost.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "facility_waste_intakes", indexes = {
    @Index(name = "idx_intake_facility", columnList = "facility_id"),
    @Index(name = "idx_intake_collection", columnList = "waste_collection_id", unique = true),
    @Index(name = "idx_intake_consumed", columnList = "consumed")
})
public class FacilityWasteIntake {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "facility_id", nullable = false)
    private CompostFacility facility;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "waste_collection_id", nullable = false, unique = true)
    private WasteCollection wasteCollection;

    @Column(name = "received_quantity_kg", nullable = false, precision = 10, scale = 2)
    private BigDecimal receivedQuantityKg;

    @Column(name = "received_at", nullable = false)
    private LocalDateTime receivedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "received_by_id", nullable = false)
    private User receivedBy;

    @Column(name = "remarks", length = 1000)
    private String remarks;

    @Column(name = "consumed", nullable = false)
    private boolean consumed = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public FacilityWasteIntake() {
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.receivedAt == null) {
            this.receivedAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public CompostFacility getFacility() {
        return facility;
    }

    public void setFacility(CompostFacility facility) {
        this.facility = facility;
    }

    public WasteCollection getWasteCollection() {
        return wasteCollection;
    }

    public void setWasteCollection(WasteCollection wasteCollection) {
        this.wasteCollection = wasteCollection;
    }

    public BigDecimal getReceivedQuantityKg() {
        return receivedQuantityKg;
    }

    public void setReceivedQuantityKg(BigDecimal receivedQuantityKg) {
        this.receivedQuantityKg = receivedQuantityKg;
    }

    public LocalDateTime getReceivedAt() {
        return receivedAt;
    }

    public void setReceivedAt(LocalDateTime receivedAt) {
        this.receivedAt = receivedAt;
    }

    public User getReceivedBy() {
        return receivedBy;
    }

    public void setReceivedBy(User receivedBy) {
        this.receivedBy = receivedBy;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public boolean isConsumed() {
        return consumed;
    }

    public Boolean getConsumed() {
        return consumed;
    }

    public void setConsumed(boolean consumed) {
        this.consumed = consumed;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
