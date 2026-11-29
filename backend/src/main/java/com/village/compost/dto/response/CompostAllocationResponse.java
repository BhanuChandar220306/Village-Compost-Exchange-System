package com.village.compost.dto.response;

import com.village.compost.enums.CompostAllocationStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CompostAllocationResponse {
    private Long id;
    private Long requestId;
    private Long farmerId;
    private String farmerName;
    private String farmerVillage;
    private String cropType;
    private Long inventoryId;
    private Long facilityId;
    private String facilityName;
    private Long batchId;
    private String batchCode;
    private String certificateCode;
    private Integer qualityScore;
    private BigDecimal allocatedQuantityKg;
    private Integer suitabilityScore;
    private String allocationExplanation;
    private String allocatedByName;
    private LocalDateTime allocatedAt;
    private CompostAllocationStatus allocationStatus;
    private String allocationStatusDisplay;
    private LocalDateTime createdAt;

    public CompostAllocationResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getRequestId() {
        return requestId;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public Long getFarmerId() {
        return farmerId;
    }

    public void setFarmerId(Long farmerId) {
        this.farmerId = farmerId;
    }

    public String getFarmerName() {
        return farmerName;
    }

    public void setFarmerName(String farmerName) {
        this.farmerName = farmerName;
    }

    public String getFarmerVillage() {
        return farmerVillage;
    }

    public void setFarmerVillage(String farmerVillage) {
        this.farmerVillage = farmerVillage;
    }

    public String getCropType() {
        return cropType;
    }

    public void setCropType(String cropType) {
        this.cropType = cropType;
    }

    public Long getInventoryId() {
        return inventoryId;
    }

    public void setInventoryId(Long inventoryId) {
        this.inventoryId = inventoryId;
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

    public Long getBatchId() {
        return batchId;
    }

    public void setBatchId(Long batchId) {
        this.batchId = batchId;
    }

    public String getBatchCode() {
        return batchCode;
    }

    public void setBatchCode(String batchCode) {
        this.batchCode = batchCode;
    }

    public String getCertificateCode() {
        return certificateCode;
    }

    public void setCertificateCode(String certificateCode) {
        this.certificateCode = certificateCode;
    }

    public Integer getQualityScore() {
        return qualityScore;
    }

    public void setQualityScore(Integer qualityScore) {
        this.qualityScore = qualityScore;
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

    public String getAllocatedByName() {
        return allocatedByName;
    }

    public void setAllocatedByName(String allocatedByName) {
        this.allocatedByName = allocatedByName;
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

    public String getAllocationStatusDisplay() {
        return allocationStatusDisplay;
    }

    public void setAllocationStatusDisplay(String allocationStatusDisplay) {
        this.allocationStatusDisplay = allocationStatusDisplay;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
