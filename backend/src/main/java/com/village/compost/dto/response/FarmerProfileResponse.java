package com.village.compost.dto.response;

import com.village.compost.enums.IrrigationType;
import com.village.compost.enums.SoilType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class FarmerProfileResponse {
    private Long id;
    private Long userId;
    private String farmerName;
    private String farmerEmail;
    private String farmerPhone;
    private String farmName;
    private String village;
    private String farmAddress;
    private BigDecimal farmSizeAcres;
    private SoilType soilType;
    private String soilTypeDisplay;
    private String primaryCrop;
    private String secondaryCrop;
    private IrrigationType irrigationType;
    private String irrigationTypeDisplay;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public FarmerProfileResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getFarmerName() {
        return farmerName;
    }

    public void setFarmerName(String farmerName) {
        this.farmerName = farmerName;
    }

    public String getFarmerEmail() {
        return farmerEmail;
    }

    public void setFarmerEmail(String farmerEmail) {
        this.farmerEmail = farmerEmail;
    }

    public String getFarmerPhone() {
        return farmerPhone;
    }

    public void setFarmerPhone(String farmerPhone) {
        this.farmerPhone = farmerPhone;
    }

    public String getFarmName() {
        return farmName;
    }

    public void setFarmName(String farmName) {
        this.farmName = farmName;
    }

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public String getFarmAddress() {
        return farmAddress;
    }

    public void setFarmAddress(String farmAddress) {
        this.farmAddress = farmAddress;
    }

    public BigDecimal getFarmSizeAcres() {
        return farmSizeAcres;
    }

    public void setFarmSizeAcres(BigDecimal farmSizeAcres) {
        this.farmSizeAcres = farmSizeAcres;
    }

    public SoilType getSoilType() {
        return soilType;
    }

    public void setSoilType(SoilType soilType) {
        this.soilType = soilType;
    }

    public String getSoilTypeDisplay() {
        return soilTypeDisplay;
    }

    public void setSoilTypeDisplay(String soilTypeDisplay) {
        this.soilTypeDisplay = soilTypeDisplay;
    }

    public String getPrimaryCrop() {
        return primaryCrop;
    }

    public void setPrimaryCrop(String primaryCrop) {
        this.primaryCrop = primaryCrop;
    }

    public String getSecondaryCrop() {
        return secondaryCrop;
    }

    public void setSecondaryCrop(String secondaryCrop) {
        this.secondaryCrop = secondaryCrop;
    }

    public IrrigationType getIrrigationType() {
        return irrigationType;
    }

    public void setIrrigationType(IrrigationType irrigationType) {
        this.irrigationType = irrigationType;
    }

    public String getIrrigationTypeDisplay() {
        return irrigationTypeDisplay;
    }

    public void setIrrigationTypeDisplay(String irrigationTypeDisplay) {
        this.irrigationTypeDisplay = irrigationTypeDisplay;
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
