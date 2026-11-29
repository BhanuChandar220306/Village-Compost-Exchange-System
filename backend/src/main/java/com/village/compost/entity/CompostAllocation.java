package com.village.compost.entity;

import com.village.compost.enums.CompostAllocationStatus;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "compost_allocations", indexes = {
    @Index(name = "idx_allocation_request", columnList = "compost_request_id"),
    @Index(name = "idx_allocation_inventory", columnList = "compost_inventory_id"),
    @Index(name = "idx_allocation_status", columnList = "allocation_status")
})
public class CompostAllocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "compost_request_id", nullable = false)
    private CompostRequest compostRequest;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "compost_inventory_id", nullable = false)
    private CompostInventory compostInventory;

    @Column(name = "allocated_quantity_kg", nullable = false, precision = 12, scale = 2)
    private BigDecimal allocatedQuantityKg;

    @Column(name = "suitability_score")
    private Integer suitabilityScore;

    @Column(name = "allocation_explanation", length = 2000)
    private String allocationExplanation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "allocated_by_id", nullable = false)
    private User allocatedBy;

    @Column(name = "allocated_at", nullable = false)
    private LocalDateTime allocatedAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "allocation_status", nullable = false, length = 30)
    private CompostAllocationStatus allocationStatus = CompostAllocationStatus.CONFIRMED;

    @OneToMany(mappedBy = "compostAllocation", cascade = CascadeType.ALL)
    private List<CompostDistribution> distributions = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public CompostAllocation() {
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.allocatedAt == null) {
            this.allocatedAt = LocalDateTime.now();
        }
        if (this.allocationStatus == null) {
            this.allocationStatus = CompostAllocationStatus.CONFIRMED;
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

    public CompostRequest getCompostRequest() {
        return compostRequest;
    }

    public void setCompostRequest(CompostRequest compostRequest) {
        this.compostRequest = compostRequest;
    }

    public CompostInventory getCompostInventory() {
        return compostInventory;
    }

    public void setCompostInventory(CompostInventory compostInventory) {
        this.compostInventory = compostInventory;
    }

    public BigDecimal getAllocatedQuantityKg() {
        return allocatedQuantityKg;
    }

    public void setAllocatedQuantityKg(BigDecimal allocatedQuantityKg) {
        this.allocatedQuantityKg = allocatedQuantityKg;
    }

    public Integer getSuitabilityScore() {
        return suitabilityScore;
    }

    public void setSuitabilityScore(Integer suitabilityScore) {
        this.suitabilityScore = suitabilityScore;
    }

    public String getAllocationExplanation() {
        return allocationExplanation;
    }

    public void setAllocationExplanation(String allocationExplanation) {
        this.allocationExplanation = allocationExplanation;
    }

    public User getAllocatedBy() {
        return allocatedBy;
    }

    public void setAllocatedBy(User allocatedBy) {
        this.allocatedBy = allocatedBy;
    }

    public LocalDateTime getAllocatedAt() {
        return allocatedAt;
    }

    public void setAllocatedAt(LocalDateTime allocatedAt) {
        this.allocatedAt = allocatedAt;
    }

    public CompostAllocationStatus getAllocationStatus() {
        return allocationStatus;
    }

    public void setAllocationStatus(CompostAllocationStatus allocationStatus) {
        this.allocationStatus = allocationStatus;
    }

    public List<CompostDistribution> getDistributions() {
        return distributions;
    }

    public void setDistributions(List<CompostDistribution> distributions) {
        this.distributions = distributions;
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
