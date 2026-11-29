package com.village.compost.dto.request;

import com.village.compost.enums.SoilType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public class CreateCompostRequest {

    @NotNull(message = "Requested quantity in kg is required")
    @DecimalMin(value = "1.0", message = "Requested quantity must be at least 1.0 kg")
    private BigDecimal requestedQuantityKg;

    @NotBlank(message = "Crop type is required")
    @Size(max = 100, message = "Crop type cannot exceed 100 characters")
    private String cropType;

    @NotNull(message = "Soil type is required")
    private SoilType soilType;

    @NotNull(message = "Farm size in acres is required")
    @DecimalMin(value = "0.01", message = "Farm size must be greater than 0")
    private BigDecimal farmSizeAcres;

    @NotBlank(message = "Village is required")
    @Size(max = 100, message = "Village cannot exceed 100 characters")
    private String village;

    @NotBlank(message = "Delivery address is required")
    @Size(max = 255, message = "Delivery address cannot exceed 255 characters")
    private String deliveryAddress;

    @NotNull(message = "Preferred delivery date is required")
    @FutureOrPresent(message = "Preferred delivery date cannot be in the past")
    private LocalDate preferredDeliveryDate;

    private String additionalNotes;

    public CreateCompostRequest() {
    }

    public CreateCompostRequest(BigDecimal requestedQuantityKg, String cropType, SoilType soilType, BigDecimal farmSizeAcres, String village, String deliveryAddress, LocalDate preferredDeliveryDate, String additionalNotes) {
        this.requestedQuantityKg = requestedQuantityKg;
        this.cropType = cropType;
        this.soilType = soilType;
        this.farmSizeAcres = farmSizeAcres;
        this.village = village;
        this.deliveryAddress = deliveryAddress;
        this.preferredDeliveryDate = preferredDeliveryDate;
        this.additionalNotes = additionalNotes;
    }

    public BigDecimal getRequestedQuantityKg() {
        return requestedQuantityKg;
    }

    public void setRequestedQuantityKg(BigDecimal requestedQuantityKg) {
        this.requestedQuantityKg = requestedQuantityKg;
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

    public BigDecimal getFarmSizeAcres() {
        return farmSizeAcres;
    }

    public void setFarmSizeAcres(BigDecimal farmSizeAcres) {
        this.farmSizeAcres = farmSizeAcres;
    }

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public String getDeliveryAddress() {
        return deliveryAddress;
    }

    public void setDeliveryAddress(String deliveryAddress) {
        this.deliveryAddress = deliveryAddress;
    }

    public LocalDate getPreferredDeliveryDate() {
        return preferredDeliveryDate;
    }

    public void setPreferredDeliveryDate(LocalDate preferredDeliveryDate) {
        this.preferredDeliveryDate = preferredDeliveryDate;
    }

    public String getAdditionalNotes() {
        return additionalNotes;
    }

    public void setAdditionalNotes(String additionalNotes) {
        this.additionalNotes = additionalNotes;
    }
}
