package com.village.compost.dto.response;

import java.time.LocalDateTime;

public class RewardAccountResponse {

    private Long id;
    private Long householdUserId;
    private String householdName;
    private String householdEmail;
    private String village;
    private Integer availablePoints;
    private Integer lifetimeEarnedPoints;
    private Integer lifetimeRedeemedPoints;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public RewardAccountResponse() {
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

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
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
