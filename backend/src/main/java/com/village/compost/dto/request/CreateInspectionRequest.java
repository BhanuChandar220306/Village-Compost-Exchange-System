package com.village.compost.dto.request;

import com.village.compost.enums.InspectionResult;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class CreateInspectionRequest {

    @NotBlank(message = "Appearance description is required")
    private String appearance;

    @NotBlank(message = "Smell description is required")
    private String smell;

    @NotBlank(message = "Texture description is required")
    private String texture;

    @NotNull(message = "Moisture percentage is required")
    @DecimalMin(value = "0.0", message = "Moisture must be >= 0%")
    @DecimalMax(value = "100.0", message = "Moisture must be <= 100%")
    private BigDecimal moisturePercentage;

    @NotNull(message = "Temperature is required")
    @DecimalMin(value = "0.0", message = "Temperature must be >= 0°C")
    @DecimalMax(value = "100.0", message = "Temperature must be <= 100°C")
    private BigDecimal temperatureCelsius;

    @NotNull(message = "Quality score is required")
    @Min(value = 0, message = "Quality score must be >= 0")
    @Max(value = 100, message = "Quality score must be <= 100")
    private Integer qualityScore;

    @NotNull(message = "Inspection result is required")
    private InspectionResult inspectionResult;

    private String remarks;

    public CreateInspectionRequest() {
    }

    public CreateInspectionRequest(String appearance, String smell, String texture, BigDecimal moisturePercentage, BigDecimal temperatureCelsius, Integer qualityScore, InspectionResult inspectionResult, String remarks) {
        this.appearance = appearance;
        this.smell = smell;
        this.texture = texture;
        this.moisturePercentage = moisturePercentage;
        this.temperatureCelsius = temperatureCelsius;
        this.qualityScore = qualityScore;
        this.inspectionResult = inspectionResult;
        this.remarks = remarks;
    }

    public String getAppearance() {
        return appearance;
    }

    public void setAppearance(String appearance) {
        this.appearance = appearance;
    }

    public String getSmell() {
        return smell;
    }

    public void setSmell(String smell) {
        this.smell = smell;
    }

    public String getTexture() {
        return texture;
    }

    public void setTexture(String texture) {
        this.texture = texture;
    }

    public BigDecimal getMoisturePercentage() {
        return moisturePercentage;
    }

    public void setMoisturePercentage(BigDecimal moisturePercentage) {
        this.moisturePercentage = moisturePercentage;
    }

    public BigDecimal getTemperatureCelsius() {
        return temperatureCelsius;
    }

    public void setTemperatureCelsius(BigDecimal temperatureCelsius) {
        this.temperatureCelsius = temperatureCelsius;
    }

    public Integer getQualityScore() {
        return qualityScore;
    }

    public void setQualityScore(Integer qualityScore) {
        this.qualityScore = qualityScore;
    }

    public InspectionResult getInspectionResult() {
        return inspectionResult;
    }

    public void setInspectionResult(InspectionResult inspectionResult) {
        this.inspectionResult = inspectionResult;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
