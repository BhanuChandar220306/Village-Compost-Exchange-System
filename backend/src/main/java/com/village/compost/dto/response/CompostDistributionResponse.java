package com.village.compost.dto.response;

import com.village.compost.enums.DeliveryStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CompostDistributionResponse {
    private Long id;
    private Long allocationId;
    private Long requestId;
    private Long farmerId;
    private String farmerName;
    private String facilityName;
    private String batchCode;
    private BigDecimal dispatchedQuantityKg;
    private BigDecimal deliveredQuantityKg;
    private LocalDateTime dispatchedAt;
    private LocalDateTime deliveredAt;
    private String deliveryAddress;
    private DeliveryStatus deliveryStatus;
    private String deliveryStatusDisplay;
    private String deliveryRemarks;
    private String handledByName;
    private LocalDateTime createdAt;

    public CompostDistributionResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getAllocationId() {
        return allocationId;
    }

    public void setAllocationId(Long allocationId) {
        this.allocationId = allocationId;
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

    public String getFacilityName() {
        return facilityName;
    }

    public void setFacilityName(String facilityName) {
        this.facilityName = facilityName;
    }

    public String getBatchCode() {
        return batchCode;
    }

    public void setBatchCode(String batchCode) {
        this.batchCode = batchCode;
    }

    public BigDecimal getDispatchedQuantityKg() {
        return dispatchedQuantityKg;
    }

    public void setDispatchedQuantityKg(BigDecimal dispatchedQuantityKg) {
        this.dispatchedQuantityKg = dispatchedQuantityKg;
    }

    public BigDecimal getDeliveredQuantityKg() {
        return deliveredQuantityKg;
    }

    public void setDeliveredQuantityKg(BigDecimal deliveredQuantityKg) {
        this.deliveredQuantityKg = deliveredQuantityKg;
    }

    public LocalDateTime getDispatchedAt() {
        return dispatchedAt;
    }

    public void setDispatchedAt(LocalDateTime dispatchedAt) {
        this.dispatchedAt = dispatchedAt;
    }

    public LocalDateTime getDeliveredAt() {
        return deliveredAt;
    }

    public void setDeliveredAt(LocalDateTime deliveredAt) {
        this.deliveredAt = deliveredAt;
    }

    public String getDeliveryAddress() {
        return deliveryAddress;
    }

    public void setDeliveryAddress(String deliveryAddress) {
        this.deliveryAddress = deliveryAddress;
    }

    public DeliveryStatus getDeliveryStatus() {
        return deliveryStatus;
    }

    public void setDeliveryStatus(DeliveryStatus deliveryStatus) {
        this.deliveryStatus = deliveryStatus;
    }

    public String getDeliveryStatusDisplay() {
        return deliveryStatusDisplay;
    }

    public void setDeliveryStatusDisplay(String deliveryStatusDisplay) {
        this.deliveryStatusDisplay = deliveryStatusDisplay;
    }

    public String getDeliveryRemarks() {
        return deliveryRemarks;
    }

    public void setDeliveryRemarks(String deliveryRemarks) {
        this.deliveryRemarks = deliveryRemarks;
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
}
