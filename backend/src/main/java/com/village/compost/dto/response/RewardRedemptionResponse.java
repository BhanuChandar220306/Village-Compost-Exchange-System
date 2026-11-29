package com.village.compost.dto.response;

import com.village.compost.enums.RedemptionStatus;
import java.time.LocalDateTime;

public class RewardRedemptionResponse {

    private Long id;
    private Long householdUserId;
    private String householdName;
    private String householdEmail;
    private String householdPhone;
    private String village;
    private Long rewardItemId;
    private String rewardName;
    private String rewardCategory;
    private Integer pointsSpent;
    private Integer quantity;
    private RedemptionStatus redemptionStatus;
    private LocalDateTime requestedAt;
    private LocalDateTime approvedAt;
    private LocalDateTime fulfilledAt;
    private String rejectionReason;
    private String handledByName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public RewardRedemptionResponse() {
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

    public String getHouseholdEmail() {
        return householdEmail;
    }

    public void setHouseholdEmail(String householdEmail) {
        this.householdEmail = householdEmail;
    }

    public String getHouseholdPhone() {
        return householdPhone;
    }

    public void setHouseholdPhone(String householdPhone) {
        this.householdPhone = householdPhone;
    }

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public Long getRewardItemId() {
        return rewardItemId;
    }

    public void setRewardItemId(Long rewardItemId) {
        this.rewardItemId = rewardItemId;
    }

    public String getRewardName() {
        return rewardName;
    }

    public void setRewardName(String rewardName) {
        this.rewardName = rewardName;
    }

    public String getRewardCategory() {
        return rewardCategory;
    }

    public void setRewardCategory(String rewardCategory) {
        this.rewardCategory = rewardCategory;
    }

    public Integer getPointsSpent() {
        return pointsSpent;
    }

    public void setPointsSpent(Integer pointsSpent) {
        this.pointsSpent = pointsSpent;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public RedemptionStatus getRedemptionStatus() {
        return redemptionStatus;
    }

    public void setRedemptionStatus(RedemptionStatus redemptionStatus) {
        this.redemptionStatus = redemptionStatus;
    }

    public LocalDateTime getRequestedAt() {
        return requestedAt;
    }

    public void setRequestedAt(LocalDateTime requestedAt) {
        this.requestedAt = requestedAt;
    }

    public LocalDateTime getApprovedAt() {
        return approvedAt;
    }

    public void setApprovedAt(LocalDateTime approvedAt) {
        this.approvedAt = approvedAt;
    }

    public LocalDateTime getFulfilledAt() {
        return fulfilledAt;
    }

    public void setFulfilledAt(LocalDateTime fulfilledAt) {
        this.fulfilledAt = fulfilledAt;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public String getHandledByName() {
        return handledByName;
    }

    public void setHandledByName(String handledByName) {
        this.handledByName = handledByName;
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
