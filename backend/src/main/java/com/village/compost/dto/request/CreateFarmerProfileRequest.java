package com.village.compost.dto.request;

import com.village.compost.enums.IrrigationType;
import com.village.compost.enums.SoilType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class CreateFarmerProfileRequest {

    @NotBlank(message = "Farm name is required")
    @Size(max = 150, message = "Farm name cannot exceed 150 characters")
    private String farmName;

    @NotBlank(message = "Village is required")
    @Size(max = 100, message = "Village cannot exceed 100 characters")
    private String village;

    @NotBlank(message = "Farm address is required")
    @Size(max = 255, message = "Farm address cannot exceed 255 characters")
    private String farmAddress;

    @NotNull(message = "Farm size in acres is required")
    @DecimalMin(value = "0.01", message = "Farm size must be greater than 0")
    private BigDecimal farmSizeAcres;

    @NotNull(message = "Soil type is required")
    private SoilType soilType;

    @NotBlank(message = "Primary crop is required")
    @Size(max = 100, message = "Primary crop cannot exceed 100 characters")
    private String primaryCrop;

    @Size(max = 100, message = "Secondary crop cannot exceed 100 characters")
    private String secondaryCrop;

    private IrrigationType irrigationType = IrrigationType.BOREWELL;

    public CreateFarmerProfileRequest() {
    }

    public CreateFarmerProfileRequest(String farmName, String village, String farmAddress, BigDecimal farmSizeAcres, SoilType soilType, String primaryCrop, String secondaryCrop, IrrigationType irrigationType) {
        this.farmName = farmName;
        this.village = village;
        this.farmAddress = farmAddress;
        this.farmSizeAcres = farmSizeAcres;
        this.soilType = soilType;
        this.primaryCrop = primaryCrop;
        this.secondaryCrop = secondaryCrop;
        this.irrigationType = irrigationType;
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
}
