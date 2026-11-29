package com.village.compost.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reward_accounts", indexes = {
    @Index(name = "idx_reward_account_user", columnList = "household_user_id", unique = true)
})
public class RewardAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "household_user_id", nullable = false, unique = true)
    private User householdUser;

    @Column(name = "available_points", nullable = false)
    private Integer availablePoints = 0;

    @Column(name = "lifetime_earned_points", nullable = false)
    private Integer lifetimeEarnedPoints = 0;

    @Column(name = "lifetime_redeemed_points", nullable = false)
    private Integer lifetimeRedeemedPoints = 0;

    @Version
    @Column(name = "version")
    private Long version = 0L;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public RewardAccount() {
    }

    public RewardAccount(User householdUser) {
        this.householdUser = householdUser;
        this.availablePoints = 0;
        this.lifetimeEarnedPoints = 0;
        this.lifetimeRedeemedPoints = 0;
        this.version = 0L;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.availablePoints == null) this.availablePoints = 0;
        if (this.lifetimeEarnedPoints == null) this.lifetimeEarnedPoints = 0;
        if (this.lifetimeRedeemedPoints == null) this.lifetimeRedeemedPoints = 0;
        if (this.version == null) this.version = 0L;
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

    public User getHouseholdUser() {
        return householdUser;
    }

    public void setHouseholdUser(User householdUser) {
        this.householdUser = householdUser;
    }

    public Integer getAvailablePoints() {
        return availablePoints;
    }

    public void setAvailablePoints(Integer availablePoints) {
        this.availablePoints = availablePoints;
    }

    public Integer getLifetimeEarnedPoints() {
        return lifetimeEarnedPoints;
    }

    public void setLifetimeEarnedPoints(Integer lifetimeEarnedPoints) {
        this.lifetimeEarnedPoints = lifetimeEarnedPoints;
    }

    public Integer getLifetimeRedeemedPoints() {
        return lifetimeRedeemedPoints;
    }

    public void setLifetimeRedeemedPoints(Integer lifetimeRedeemedPoints) {
        this.lifetimeRedeemedPoints = lifetimeRedeemedPoints;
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

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
