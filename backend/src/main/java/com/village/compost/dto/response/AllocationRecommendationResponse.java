package com.village.compost.dto.response;

import com.village.compost.enums.SoilType;

import java.math.BigDecimal;
import java.util.Map;

public class AllocationRecommendationResponse {
    private Long requestId;
    private Long farmerId;
    private String farmerName;
    private String village;
    private BigDecimal farmSizeAcres;
    private String cropType;
    private SoilType soilType;
    private BigDecimal requestedQuantityKg;

    private Long inventoryId;
    private Long facilityId;
    private String facilityName;
    private String facilityVillage;
    private Long batchId;
    private String batchCode;
    private String certificateCode;
    private Integer qualityScore;

    private BigDecimal availableStockKg;
    private BigDecimal recommendedQuantityKg;
    private boolean isPartialAllocation;
    private BigDecimal unfulfilledQuantityKg;

    private Integer suitabilityScore;
    private BigDecimal distanceKm;
    private boolean distanceAvailable;
    private Map<String, Integer> scoreBreakdown;
    private String explanation;

    public AllocationRecommendationResponse() {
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

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public BigDecimal getFarmSizeAcres() {
        return farmSizeAcres;
    }

    public void setFarmSizeAcres(BigDecimal farmSizeAcres) {
        this.farmSizeAcres = farmSizeAcres;
    }

    public String getCropType() {
        return cropType;
    }

    public void setCropType(String cropType) {
        this.cropType = cropType;
    }

    public SoilType getSoilType() {
        return soilType;
    }

    public void setSoilType(SoilType soilType) {
        this.soilType = soilType;
    }

    public BigDecimal getRequestedQuantityKg() {
        return requestedQuantityKg;
    }

    public void setRequestedQuantityKg(BigDecimal requestedQuantityKg) {
        this.requestedQuantityKg = requestedQuantityKg;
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

    public String getFacilityVillage() {
        return facilityVillage;
    }

    public void setFacilityVillage(String facilityVillage) {
        this.facilityVillage = facilityVillage;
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

    public BigDecimal getAvailableStockKg() {
        return availableStockKg;
    }

    public void setAvailableStockKg(BigDecimal availableStockKg) {
        this.availableStockKg = availableStockKg;
    }

    public BigDecimal getRecommendedQuantityKg() {
        return recommendedQuantityKg;
    }

    public void setRecommendedQuantityKg(BigDecimal recommendedQuantityKg) {
        this.recommendedQuantityKg = recommendedQuantityKg;
    }

    public boolean isPartialAllocation() {
        return isPartialAllocation;
    }

    public void setPartialAllocation(boolean partialAllocation) {
        isPartialAllocation = partialAllocation;
    }

    public BigDecimal getUnfulfilledQuantityKg() {
        return unfulfilledQuantityKg;
    }

    public void setUnfulfilledQuantityKg(BigDecimal unfulfilledQuantityKg) {
        this.unfulfilledQuantityKg = unfulfilledQuantityKg;
    }

    public Integer getSuitabilityScore() {
        return suitabilityScore;
    }

    public void setSuitabilityScore(Integer suitabilityScore) {
        this.suitabilityScore = suitabilityScore;
    }

    public BigDecimal getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(BigDecimal distanceKm) {
        this.distanceKm = distanceKm;
    }

    public boolean isDistanceAvailable() {
        return distanceAvailable;
    }

    public void setDistanceAvailable(boolean distanceAvailable) {
        this.distanceAvailable = distanceAvailable;
    }

    public Map<String, Integer> getScoreBreakdown() {
        return scoreBreakdown;
    }

    public void setScoreBreakdown(Map<String, Integer> scoreBreakdown) {
        this.scoreBreakdown = scoreBreakdown;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }
}
