package com.village.compost.dto.response;

import com.village.compost.enums.WasteCategory;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CompostBatchInputResponse {
    private Long id;
    private Long wasteIntakeId;
    private Long wasteCollectionId;
    private WasteCategory wasteCategory;
    private String householdVillage;
    private BigDecimal quantityKg;
    private LocalDateTime addedAt;
    private String addedByName;

    public CompostBatchInputResponse() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getWasteIntakeId() {
        return wasteIntakeId;
    }

    public void setWasteIntakeId(Long wasteIntakeId) {
        this.wasteIntakeId = wasteIntakeId;
    }

    public Long getWasteCollectionId() {
        return wasteCollectionId;
    }

    public void setWasteCollectionId(Long wasteCollectionId) {
        this.wasteCollectionId = wasteCollectionId;
    }

    public WasteCategory getWasteCategory() {
        return wasteCategory;
    }

    public void setWasteCategory(WasteCategory wasteCategory) {
        this.wasteCategory = wasteCategory;
    }

    public String getHouseholdVillage() {
        return householdVillage;
    }

    public void setHouseholdVillage(String householdVillage) {
        this.householdVillage = householdVillage;
    }

    public BigDecimal getQuantityKg() {
        return quantityKg;
    }

    public void setQuantityKg(BigDecimal quantityKg) {
        this.quantityKg = quantityKg;
    }

    public LocalDateTime getAddedAt() {
        return addedAt;
    }

    public void setAddedAt(LocalDateTime addedAt) {
        this.addedAt = addedAt;
    }

    public String getAddedByName() {
        return addedByName;
    }

    public void setAddedByName(String addedByName) {
        this.addedByName = addedByName;
    }
}
