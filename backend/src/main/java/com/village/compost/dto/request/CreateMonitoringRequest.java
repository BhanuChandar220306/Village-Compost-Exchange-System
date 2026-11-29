package com.village.compost.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CreateMonitoringRequest {

    @NotNull(message = "Temperature is required")
    @DecimalMin(value = "-20.0", message = "Temperature must be realistic")
    @DecimalMax(value = "100.0", message = "Temperature must be <= 100°C")
    private BigDecimal temperatureCelsius;

    @NotNull(message = "Moisture percentage is required")
    @DecimalMin(value = "0.0", message = "Moisture must be >= 0%")
    @DecimalMax(value = "100.0", message = "Moisture must be <= 100%")
    private BigDecimal moisturePercentage;

    private LocalDateTime recordedAt;

    private String remarks;

    private String monitoringMethod;

    public CreateMonitoringRequest() {
    }

    public CreateMonitoringRequest(BigDecimal temperatureCelsius, BigDecimal moisturePercentage, LocalDateTime recordedAt, String remarks, String monitoringMethod) {
        this.temperatureCelsius = temperatureCelsius;
        this.moisturePercentage = moisturePercentage;
        this.recordedAt = recordedAt;
        this.remarks = remarks;
        this.monitoringMethod = monitoringMethod;
    }

    public BigDecimal getTemperatureCelsius() {
        return temperatureCelsius;
    }

    public void setTemperatureCelsius(BigDecimal temperatureCelsius) {
        this.temperatureCelsius = temperatureCelsius;
    }

    public BigDecimal getMoisturePercentage() {
        return moisturePercentage;
    }

    public void setMoisturePercentage(BigDecimal moisturePercentage) {
        this.moisturePercentage = moisturePercentage;
    }

    public LocalDateTime getRecordedAt() {
        return recordedAt;
    }

    public void setRecordedAt(LocalDateTime recordedAt) {
        this.recordedAt = recordedAt;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public String getMonitoringMethod() {
        return monitoringMethod;
    }

    public void setMonitoringMethod(String monitoringMethod) {
        this.monitoringMethod = monitoringMethod;
    }
}
