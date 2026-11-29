package com.village.compost.dto.response;

import com.village.compost.enums.CompostRequestStatus;
import com.village.compost.enums.SoilType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class CompostRequestResponse {
    private Long id;
    private Long farmerId;
    private String farmerName;
    private String farmerEmail;
    private String farmerPhone;
    private BigDecimal requestedQuantityKg;
    private String cropType;
    private SoilType soilType;
    private String soilTypeDisplay;
    private BigDecimal farmSizeAcres;
    private String village;
    private String deliveryAddress;
    private LocalDate preferredDeliveryDate;
    private String additionalNotes;
    private CompostRequestStatus requestStatus;
    private String requestStatusDisplay;
    private String rejectionReason;
    private BigDecimal allocatedQuantityKg;
    private BigDecimal unfulfilledQuantityKg;
    private LocalDateTime requestedAt;
    private LocalDateTime updatedAt;

    public CompostRequestResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getSoilTypeDisplay() {
        return soilTypeDisplay;
    }

    public void setSoilTypeDisplay(String soilTypeDisplay) {
        this.soilTypeDisplay = soilTypeDisplay;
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

    public CompostRequestStatus getRequestStatus() {
        return requestStatus;
    }

    public void setRequestStatus(CompostRequestStatus requestStatus) {
        this.requestStatus = requestStatus;
    }

    public String getRequestStatusDisplay() {
        return requestStatusDisplay;
    }

    public void setRequestStatusDisplay(String requestStatusDisplay) {
        this.requestStatusDisplay = requestStatusDisplay;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public void setRejectionReason(String rejectionReason) {
        this.rejectionReason = rejectionReason;
    }

    public BigDecimal getAllocatedQuantityKg() {
        return allocatedQuantityKg;
    }

    public void setAllocatedQuantityKg(BigDecimal allocatedQuantityKg) {
        this.allocatedQuantityKg = allocatedQuantityKg;
    }

    public BigDecimal getUnfulfilledQuantityKg() {
        return unfulfilledQuantityKg;
    }

    public void setUnfulfilledQuantityKg(BigDecimal unfulfilledQuantityKg) {
        this.unfulfilledQuantityKg = unfulfilledQuantityKg;
    }

    public LocalDateTime getRequestedAt() {
        return requestedAt;
    }

    public void setRequestedAt(LocalDateTime requestedAt) {
        this.requestedAt = requestedAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
