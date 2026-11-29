package com.village.compost.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CompostInventoryResponse {
    private Long id;
    private Long facilityId;
    private String facilityName;
    private String facilityCode;
    private Long batchId;
    private String batchCode;
    private String certificateCode;
    private Integer qualityScore;
    private BigDecimal totalProducedKg;
    private BigDecimal availableQuantityKg;
    private BigDecimal reservedQuantityKg;
    private BigDecimal distributedQuantityKg;
    private LocalDateTime lastUpdatedAt;
    private LocalDateTime createdAt;

    public CompostInventoryResponse() {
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

    public BigDecimal getTotalProducedKg() {
        return totalProducedKg;
    }

    public void setTotalProducedKg(BigDecimal totalProducedKg) {
        this.totalProducedKg = totalProducedKg;
    }

    public BigDecimal getAvailableQuantityKg() {
        return availableQuantityKg;
    }

    public void setAvailableQuantityKg(BigDecimal availableQuantityKg) {
        this.availableQuantityKg = availableQuantityKg;
    }

    public BigDecimal getReservedQuantityKg() {
        return reservedQuantityKg;
    }

    public void setReservedQuantityKg(BigDecimal reservedQuantityKg) {
        this.reservedQuantityKg = reservedQuantityKg;
    }

    public BigDecimal getDistributedQuantityKg() {
        return distributedQuantityKg;
    }

    public void setDistributedQuantityKg(BigDecimal distributedQuantityKg) {
        this.distributedQuantityKg = distributedQuantityKg;
    }

    public LocalDateTime getLastUpdatedAt() {
        return lastUpdatedAt;
    }

    public void setLastUpdatedAt(LocalDateTime lastUpdatedAt) {
        this.lastUpdatedAt = lastUpdatedAt;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
