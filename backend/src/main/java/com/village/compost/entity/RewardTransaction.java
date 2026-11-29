package com.village.compost.entity;

import com.village.compost.enums.RewardTransactionType;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reward_transactions", indexes = {
    @Index(name = "idx_reward_tx_user", columnList = "household_user_id"),
    @Index(name = "idx_reward_tx_type", columnList = "transaction_type"),
    @Index(name = "idx_reward_tx_source_col", columnList = "source_collection_id")
})
public class RewardTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "household_user_id", nullable = false)
    private User householdUser;

    @Enumerated(EnumType.STRING)
    @Column(name = "transaction_type", nullable = false, length = 30)
    private RewardTransactionType transactionType;

    @Column(name = "points", nullable = false)
    private Integer points;

    @Column(name = "source_collection_id")
    private Long sourceCollectionId;

    @Column(name = "reference_id", length = 100)
    private String referenceId;

    @Column(name = "description", nullable = false, length = 500)
    private String description;

    @Column(name = "transaction_date", nullable = false)
    private LocalDateTime transactionDate;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public RewardTransaction() {
    }

    public RewardTransaction(User householdUser, RewardTransactionType transactionType, Integer points, Long sourceCollectionId, String referenceId, String description, LocalDateTime transactionDate) {
        this.householdUser = householdUser;
        this.transactionType = transactionType;
        this.points = points;
        this.sourceCollectionId = sourceCollectionId;
        this.referenceId = referenceId;
        this.description = description;
        this.transactionDate = transactionDate != null ? transactionDate : LocalDateTime.now();
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.transactionDate == null) {
            this.transactionDate = LocalDateTime.now();
        }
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

    public RewardTransactionType getTransactionType() {
        return transactionType;
    }

    public void setTransactionType(RewardTransactionType transactionType) {
        this.transactionType = transactionType;
    }

    public Integer getPoints() {
        return points;
    }

    public void setPoints(Integer points) {
        this.points = points;
    }

    public Long getSourceCollectionId() {
        return sourceCollectionId;
    }

    public void setSourceCollectionId(Long sourceCollectionId) {
        this.sourceCollectionId = sourceCollectionId;
    }

    public String getReferenceId() {
        return referenceId;
    }

    public void setReferenceId(String referenceId) {
        this.referenceId = referenceId;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getTransactionDate() {
        return transactionDate;
    }

    public void setTransactionDate(LocalDateTime transactionDate) {
        this.transactionDate = transactionDate;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
