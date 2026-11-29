package com.village.compost.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "compost_inventories", indexes = {
    @Index(name = "idx_inventory_facility", columnList = "compost_facility_id"),
    @Index(name = "idx_inventory_batch", columnList = "compost_batch_id", unique = true)
})
public class CompostInventory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "compost_facility_id", nullable = false)
    private CompostFacility facility;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "compost_batch_id", nullable = false, unique = true)
    private CompostBatch compostBatch;

    @Column(name = "total_produced_kg", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalProducedKg;

    @Column(name = "available_quantity_kg", nullable = false, precision = 12, scale = 2)
    private BigDecimal availableQuantityKg;

    @Column(name = "reserved_quantity_kg", nullable = false, precision = 12, scale = 2)
    private BigDecimal reservedQuantityKg = BigDecimal.ZERO;

    @Column(name = "distributed_quantity_kg", nullable = false, precision = 12, scale = 2)
    private BigDecimal distributedQuantityKg = BigDecimal.ZERO;

    @Column(name = "last_updated_at", nullable = false)
    private LocalDateTime lastUpdatedAt;

    @Version
    @Column(name = "version")
    private Long version = 0L;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public CompostInventory() {
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.lastUpdatedAt = LocalDateTime.now();
        if (this.version == null) {
            this.version = 0L;
        }
        if (this.reservedQuantityKg == null) {
            this.reservedQuantityKg = BigDecimal.ZERO;
        }
        if (this.distributedQuantityKg == null) {
            this.distributedQuantityKg = BigDecimal.ZERO;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.lastUpdatedAt = LocalDateTime.now();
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

    public CompostBatch getCompostBatch() {
        return compostBatch;
    }

    public void setCompostBatch(CompostBatch compostBatch) {
        this.compostBatch = compostBatch;
    }

    public BigDecimal getTotalProducedKg() {
        return totalProducedKg;
    }

    public void setTotalProducedKg(BigDecimal totalProducedKg) {
        this.totalProducedKg = totalProducedKg;
    }

    public BigDecimal getAvailableQuantityKg() {
        return availableQuantityKg;
    }

    public void setAvailableQuantityKg(BigDecimal availableQuantityKg) {
        this.availableQuantityKg = availableQuantityKg;
    }

    public BigDecimal getReservedQuantityKg() {
        return reservedQuantityKg;
    }

    public void setReservedQuantityKg(BigDecimal reservedQuantityKg) {
        this.reservedQuantityKg = reservedQuantityKg;
    }

    public BigDecimal getDistributedQuantityKg() {
        return distributedQuantityKg;
    }

    public void setDistributedQuantityKg(BigDecimal distributedQuantityKg) {
        this.distributedQuantityKg = distributedQuantityKg;
    }

    public LocalDateTime getLastUpdatedAt() {
        return lastUpdatedAt;
    }

    public void setLastUpdatedAt(LocalDateTime lastUpdatedAt) {
        this.lastUpdatedAt = lastUpdatedAt;
    }

    public Long getVersion() {
        return version;
    }

    public void setVersion(Long version) {
        this.version = version;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
