package com.village.compost.dto.response;

import com.village.compost.enums.PickupStatus;
import com.village.compost.enums.WasteCategory;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class WastePickupResponse {
    private Long id;
    
    // Household info
    private Long householdId;
    private String householdName;
    private String householdPhone;
    private String householdEmail;
    
    // Collector info
    private Long collectorId;
    private String collectorName;
    private String collectorPhone;
    private String collectorEmail;

    // Waste details
    private WasteCategory wasteCategory;
    private String wasteCategoryDisplay;
    private String wasteCategoryDescription;
    private BigDecimal estimatedQuantity;
    private String description;

    // Logistics
    private String pickupAddress;
    private String village;
    private LocalDate preferredPickupDate;
    private String preferredPickupTime;
    private String additionalNotes;

    // Status & Audit
    private PickupStatus status;
    private String statusDisplay;
    private String statusDescription;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Collection Details (if collected)
    private WasteCollectionResponse collection;

    public WastePickupResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getHouseholdId() {
        return householdId;
    }

    public void setHouseholdId(Long householdId) {
        this.householdId = householdId;
    }

    public String getHouseholdName() {
        return householdName;
    }

    public void setHouseholdName(String householdName) {
        this.householdName = householdName;
    }

    public String getHouseholdPhone() {
        return householdPhone;
    }

    public void setHouseholdPhone(String householdPhone) {
        this.householdPhone = householdPhone;
    }

    public String getHouseholdEmail() {
        return householdEmail;
    }

    public void setHouseholdEmail(String householdEmail) {
        this.householdEmail = householdEmail;
    }

    public Long getCollectorId() {
        return collectorId;
    }

    public void setCollectorId(Long collectorId) {
        this.collectorId = collectorId;
    }

    public String getCollectorName() {
        return collectorName;
    }

    public void setCollectorName(String collectorName) {
        this.collectorName = collectorName;
    }

    public String getCollectorPhone() {
        return collectorPhone;
    }

    public void setCollectorPhone(String collectorPhone) {
        this.collectorPhone = collectorPhone;
    }

    public String getCollectorEmail() {
        return collectorEmail;
    }

    public void setCollectorEmail(String collectorEmail) {
        this.collectorEmail = collectorEmail;
    }

    public WasteCategory getWasteCategory() {
        return wasteCategory;
    }

    public void setWasteCategory(WasteCategory wasteCategory) {
        this.wasteCategory = wasteCategory;
    }

    public String getWasteCategoryDisplay() {
        return wasteCategoryDisplay;
    }

    public void setWasteCategoryDisplay(String wasteCategoryDisplay) {
        this.wasteCategoryDisplay = wasteCategoryDisplay;
    }

    public String getWasteCategoryDescription() {
        return wasteCategoryDescription;
    }

    public void setWasteCategoryDescription(String wasteCategoryDescription) {
        this.wasteCategoryDescription = wasteCategoryDescription;
    }

    public BigDecimal getEstimatedQuantity() {
        return estimatedQuantity;
    }

    public void setEstimatedQuantity(BigDecimal estimatedQuantity) {
        this.estimatedQuantity = estimatedQuantity;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getPickupAddress() {
        return pickupAddress;
    }

    public void setPickupAddress(String pickupAddress) {
        this.pickupAddress = pickupAddress;
    }

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public LocalDate getPreferredPickupDate() {
        return preferredPickupDate;
    }

    public void setPreferredPickupDate(LocalDate preferredPickupDate) {
        this.preferredPickupDate = preferredPickupDate;
    }

    public String getPreferredPickupTime() {
        return preferredPickupTime;
    }

    public void setPreferredPickupTime(String preferredPickupTime) {
        this.preferredPickupTime = preferredPickupTime;
    }

    public String getAdditionalNotes() {
        return additionalNotes;
    }

    public void setAdditionalNotes(String additionalNotes) {
        this.additionalNotes = additionalNotes;
    }

    public PickupStatus getStatus() {
        return status;
    }

    public void setStatus(PickupStatus status) {
        this.status = status;
    }

    public String getStatusDisplay() {
        return statusDisplay;
    }

    public void setStatusDisplay(String statusDisplay) {
        this.statusDisplay = statusDisplay;
    }

    public String getStatusDescription() {
        return statusDescription;
    }

    public void setStatusDescription(String statusDescription) {
        this.statusDescription = statusDescription;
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

    public WasteCollectionResponse getCollection() {
        return collection;
    }

    public void setCollection(WasteCollectionResponse collection) {
        this.collection = collection;
    }
}
