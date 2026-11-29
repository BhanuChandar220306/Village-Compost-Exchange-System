package com.village.compost.dto.request;

import com.village.compost.enums.WasteCategory;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class CreatePickupRequest {

    @NotNull(message = "Waste category is required")
    private WasteCategory wasteCategory;

    @NotNull(message = "Estimated quantity is required")
    @DecimalMin(value = "0.10", message = "Estimated quantity must be at least 0.10 kg")
    @DecimalMax(value = "5000.00", message = "Estimated quantity cannot exceed 5000 kg per batch")
    @Digits(integer = 8, fraction = 2, message = "Estimated quantity format must be valid decimal (up to 2 decimals)")
    private BigDecimal estimatedQuantity;

    @Size(max = 500, message = "Description cannot exceed 500 characters")
    private String description;

    @NotBlank(message = "Pickup address is required")
    @Size(max = 255, message = "Pickup address cannot exceed 255 characters")
    private String pickupAddress;

    @NotBlank(message = "Village name is required")
    @Size(max = 100, message = "Village name cannot exceed 100 characters")
    private String village;

    @NotNull(message = "Preferred pickup date is required")
    @FutureOrPresent(message = "Preferred pickup date must be today or in the future")
    private LocalDate preferredPickupDate;

    @NotBlank(message = "Preferred pickup time is required")
    @Size(max = 50, message = "Preferred pickup time cannot exceed 50 characters")
    private String preferredPickupTime;

    @Size(max = 1000, message = "Additional notes cannot exceed 1000 characters")
    private String additionalNotes;

    public CreatePickupRequest() {
    }

    public WasteCategory getWasteCategory() {
        return wasteCategory;
    }

    public void setWasteCategory(WasteCategory wasteCategory) {
        this.wasteCategory = wasteCategory;
    }

    public BigDecimal getEstimatedQuantity() {
        return estimatedQuantity;
    }

    public void setEstimatedQuantity(BigDecimal estimatedQuantity) {
        this.estimatedQuantity = estimatedQuantity;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getPickupAddress() {
        return pickupAddress;
    }

    public void setPickupAddress(String pickupAddress) {
        this.pickupAddress = pickupAddress;
    }

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public LocalDate getPreferredPickupDate() {
        return preferredPickupDate;
    }

    public void setPreferredPickupDate(LocalDate preferredPickupDate) {
        this.preferredPickupDate = preferredPickupDate;
    }

    public String getPreferredPickupTime() {
        return preferredPickupTime;
    }

    public void setPreferredPickupTime(String preferredPickupTime) {
        this.preferredPickupTime = preferredPickupTime;
    }

    public String getAdditionalNotes() {
        return additionalNotes;
    }

    public void setAdditionalNotes(String additionalNotes) {
        this.additionalNotes = additionalNotes;
    }
}
