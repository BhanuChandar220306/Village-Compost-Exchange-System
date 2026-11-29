package com.village.compost.dto.response;

import com.village.compost.enums.WasteCategory;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class FacilityWasteIntakeResponse {
    private Long id;
    private Long facilityId;
    private String facilityName;
    private String facilityCode;
    private Long wasteCollectionId;
    private Long pickupRequestId;
    private String householdName;
    private String householdVillage;
    private String collectorName;
    private WasteCategory wasteCategory;
    private BigDecimal collectedQuantityKg;
    private BigDecimal receivedQuantityKg;
    private LocalDateTime receivedAt;
    private String receivedByName;
    private String remarks;
    private Boolean consumed;
    private LocalDateTime createdAt;

    public FacilityWasteIntakeResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getFacilityId() {
        return facilityId;
    }

    public void setFacilityId(Long facilityId) {
        this.facilityId = facilityId;
    }

    public String getFacilityName() {
        return facilityName;
    }

    public void setFacilityName(String facilityName) {
        this.facilityName = facilityName;
    }

    public String getFacilityCode() {
        return facilityCode;
    }

    public void setFacilityCode(String facilityCode) {
        this.facilityCode = facilityCode;
    }

    public Long getWasteCollectionId() {
        return wasteCollectionId;
    }

    public void setWasteCollectionId(Long wasteCollectionId) {
        this.wasteCollectionId = wasteCollectionId;
    }

    public Long getPickupRequestId() {
        return pickupRequestId;
    }

    public void setPickupRequestId(Long pickupRequestId) {
        this.pickupRequestId = pickupRequestId;
    }

    public String getHouseholdName() {
        return householdName;
    }

    public void setHouseholdName(String householdName) {
        this.householdName = householdName;
    }

    public String getHouseholdVillage() {
        return householdVillage;
    }

    public void setHouseholdVillage(String householdVillage) {
        this.householdVillage = householdVillage;
    }

    public String getCollectorName() {
        return collectorName;
    }

    public void setCollectorName(String collectorName) {
        this.collectorName = collectorName;
    }

    public WasteCategory getWasteCategory() {
        return wasteCategory;
    }

    public void setWasteCategory(WasteCategory wasteCategory) {
        this.wasteCategory = wasteCategory;
    }

    public BigDecimal getCollectedQuantityKg() {
        return collectedQuantityKg;
    }

    public void setCollectedQuantityKg(BigDecimal collectedQuantityKg) {
        this.collectedQuantityKg = collectedQuantityKg;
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

    public String getReceivedByName() {
        return receivedByName;
    }

    public void setReceivedByName(String receivedByName) {
        this.receivedByName = receivedByName;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public Boolean getConsumed() {
        return consumed;
    }

    public void setConsumed(Boolean consumed) {
        this.consumed = consumed;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
