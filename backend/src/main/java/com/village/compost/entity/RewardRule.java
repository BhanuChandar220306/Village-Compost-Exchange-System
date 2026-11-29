package com.village.compost.entity;

import com.village.compost.enums.WasteCategory;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "reward_rules", indexes = {
    @Index(name = "idx_reward_rule_category", columnList = "waste_category", unique = true),
    @Index(name = "idx_reward_rule_active", columnList = "active")
})
public class RewardRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "waste_category", nullable = false, unique = true, length = 50)
    private WasteCategory wasteCategory;

    @Column(name = "points_per_kg", nullable = false, precision = 10, scale = 2)
    private BigDecimal pointsPerKg;

    @Column(name = "minimum_eligible_weight_kg", nullable = false, precision = 10, scale = 2)
    private BigDecimal minimumEligibleWeightKg = BigDecimal.valueOf(0.50);

    @Column(name = "maximum_points_per_collection")
    private Integer maximumPointsPerCollection;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public RewardRule() {
    }

    public RewardRule(WasteCategory wasteCategory, BigDecimal pointsPerKg, BigDecimal minimumEligibleWeightKg, Integer maximumPointsPerCollection, boolean active) {
        this.wasteCategory = wasteCategory;
        this.pointsPerKg = pointsPerKg;
        this.minimumEligibleWeightKg = minimumEligibleWeightKg != null ? minimumEligibleWeightKg : BigDecimal.valueOf(0.50);
        this.maximumPointsPerCollection = maximumPointsPerCollection;
        this.active = active;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.minimumEligibleWeightKg == null) {
            this.minimumEligibleWeightKg = BigDecimal.valueOf(0.50);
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

    public WasteCategory getWasteCategory() {
        return wasteCategory;
    }

    public void setWasteCategory(WasteCategory wasteCategory) {
        this.wasteCategory = wasteCategory;
    }

    public BigDecimal getPointsPerKg() {
        return pointsPerKg;
    }

    public void setPointsPerKg(BigDecimal pointsPerKg) {
        this.pointsPerKg = pointsPerKg;
    }

    public BigDecimal getMinimumEligibleWeightKg() {
        return minimumEligibleWeightKg;
    }

    public void setMinimumEligibleWeightKg(BigDecimal minimumEligibleWeightKg) {
        this.minimumEligibleWeightKg = minimumEligibleWeightKg;
    }

    public Integer getMaximumPointsPerCollection() {
        return maximumPointsPerCollection;
    }

    public void setMaximumPointsPerCollection(Integer maximumPointsPerCollection) {
        this.maximumPointsPerCollection = maximumPointsPerCollection;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
