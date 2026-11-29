package com.village.compost.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class CreateFacilityRequest {

    @NotBlank(message = "Facility name is required")
    @Size(max = 150, message = "Facility name must not exceed 150 characters")
    private String facilityName;

    @NotBlank(message = "Facility code is required")
    @Size(max = 50, message = "Facility code must not exceed 50 characters")
    private String facilityCode;

    @NotBlank(message = "Village is required")
    @Size(max = 100, message = "Village must not exceed 100 characters")
    private String village;

    @NotBlank(message = "Address is required")
    @Size(max = 255, message = "Address must not exceed 255 characters")
    private String address;

    @NotNull(message = "Capacity is required")
    @DecimalMin(value = "1.0", message = "Capacity must be at least 1.0 kg")
    private BigDecimal capacityKg;

    private Boolean active = true;

    public CreateFacilityRequest() {
    }

    public CreateFacilityRequest(String facilityName, String facilityCode, String village, String address, BigDecimal capacityKg, Boolean active) {
        this.facilityName = facilityName;
        this.facilityCode = facilityCode;
        this.village = village;
        this.address = address;
        this.capacityKg = capacityKg;
        this.active = active;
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

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public BigDecimal getCapacityKg() {
        return capacityKg;
    }

    public void setCapacityKg(BigDecimal capacityKg) {
        this.capacityKg = capacityKg;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}
