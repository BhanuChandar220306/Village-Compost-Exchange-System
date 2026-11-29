package com.village.compost.entity;

import com.village.compost.enums.IrrigationType;
import com.village.compost.enums.SoilType;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "farmer_profiles", indexes = {
    @Index(name = "idx_farmer_user", columnList = "user_id", unique = true),
    @Index(name = "idx_farmer_village", columnList = "village"),
    @Index(name = "idx_farmer_soil", columnList = "soil_type")
})
public class FarmerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "farm_name", nullable = false, length = 150)
    private String farmName;

    @Column(name = "village", nullable = false, length = 100)
    private String village;

    @Column(name = "farm_address", nullable = false, length = 255)
    private String farmAddress;

    @Column(name = "farm_size_acres", nullable = false, precision = 8, scale = 2)
    private BigDecimal farmSizeAcres;

    @Enumerated(EnumType.STRING)
    @Column(name = "soil_type", nullable = false, length = 30)
    private SoilType soilType;

    @Column(name = "primary_crop", nullable = false, length = 100)
    private String primaryCrop;

    @Column(name = "secondary_crop", length = 100)
    private String secondaryCrop;

    @Enumerated(EnumType.STRING)
    @Column(name = "irrigation_type", length = 30)
    private IrrigationType irrigationType = IrrigationType.BOREWELL;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public FarmerProfile() {
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.irrigationType == null) {
            this.irrigationType = IrrigationType.BOREWELL;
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

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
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
