package com.village.compost.dto.response;

import com.village.compost.enums.RewardTransactionType;
import java.time.LocalDateTime;

public class RewardTransactionResponse {

    private Long id;
    private Long householdUserId;
    private String householdName;
    private RewardTransactionType transactionType;
    private Integer points;
    private Long sourceCollectionId;
    private String referenceId;
    private String description;
    private LocalDateTime transactionDate;
    private LocalDateTime createdAt;

    public RewardTransactionResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getHouseholdUserId() {
        return householdUserId;
    }

    public void setHouseholdUserId(Long householdUserId) {
        this.householdUserId = householdUserId;
    }

    public String getHouseholdName() {
        return householdName;
    }

    public void setHouseholdName(String householdName) {
        this.householdName = householdName;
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

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
