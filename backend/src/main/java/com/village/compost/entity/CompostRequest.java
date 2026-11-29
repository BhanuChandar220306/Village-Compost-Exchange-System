package com.village.compost.entity;

import com.village.compost.enums.CompostRequestStatus;
import com.village.compost.enums.SoilType;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "compost_requests", indexes = {
    @Index(name = "idx_request_farmer", columnList = "farmer_id"),
    @Index(name = "idx_request_status", columnList = "request_status"),
    @Index(name = "idx_request_village", columnList = "village"),
    @Index(name = "idx_request_crop", columnList = "crop_type")
})
public class CompostRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "farmer_id", nullable = false)
    private User farmer;

    @Column(name = "requested_quantity_kg", nullable = false, precision = 12, scale = 2)
    private BigDecimal requestedQuantityKg;

    @Column(name = "crop_type", nullable = false, length = 100)
    private String cropType;

    @Enumerated(EnumType.STRING)
    @Column(name = "soil_type", nullable = false, length = 30)
    private SoilType soilType;

    @Column(name = "farm_size_acres", nullable = false, precision = 8, scale = 2)
    private BigDecimal farmSizeAcres;

    @Column(name = "village", nullable = false, length = 100)
    private String village;

    @Column(name = "delivery_address", nullable = false, length = 255)
    private String deliveryAddress;

    @Column(name = "preferred_delivery_date", nullable = false)
    private LocalDate preferredDeliveryDate;

    @Column(name = "additional_notes", length = 1000)
    private String additionalNotes;

    @Enumerated(EnumType.STRING)
    @Column(name = "request_status", nullable = false, length = 30)
    private CompostRequestStatus requestStatus = CompostRequestStatus.PENDING;

    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;

    @Column(name = "allocated_quantity_kg", precision = 12, scale = 2)
    private BigDecimal allocatedQuantityKg = BigDecimal.ZERO;

    @Column(name = "unfulfilled_quantity_kg", precision = 12, scale = 2)
    private BigDecimal unfulfilledQuantityKg = BigDecimal.ZERO;

    @OneToMany(mappedBy = "compostRequest", cascade = CascadeType.ALL)
    private List<CompostAllocation> allocations = new ArrayList<>();

    @Column(name = "requested_at", nullable = false, updatable = false)
    private LocalDateTime requestedAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public CompostRequest() {
    }

    @PrePersist
    protected void onCreate() {
        this.requestedAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.requestStatus == null) {
            this.requestStatus = CompostRequestStatus.PENDING;
        }
        if (this.allocatedQuantityKg == null) {
            this.allocatedQuantityKg = BigDecimal.ZERO;
        }
        if (this.unfulfilledQuantityKg == null) {
            this.unfulfilledQuantityKg = BigDecimal.ZERO;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getFarmer() {
        return farmer;
    }

    public void setFarmer(User farmer) {
        this.farmer = farmer;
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

    public CompostRequestStatus getRequestStatus() {
        return requestStatus;
    }

    public void setRequestStatus(CompostRequestStatus requestStatus) {
        this.requestStatus = requestStatus;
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

    public List<CompostAllocation> getAllocations() {
        return allocations;
    }

    public void setAllocations(List<CompostAllocation> allocations) {
        this.allocations = allocations;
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
