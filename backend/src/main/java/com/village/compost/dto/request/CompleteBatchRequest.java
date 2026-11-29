package com.village.compost.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class CompleteBatchRequest {

    @NotNull(message = "Actual compost output is required")
    @DecimalMin(value = "0.01", message = "Actual compost output must be greater than 0")
    private BigDecimal actualCompostOutputKg;

    private String notes;

    public CompleteBatchRequest() {
    }

    public CompleteBatchRequest(BigDecimal actualCompostOutputKg, String notes) {
        this.actualCompostOutputKg = actualCompostOutputKg;
        this.notes = notes;
    }

    public BigDecimal getActualCompostOutputKg() {
        return actualCompostOutputKg;
    }

    public void setActualCompostOutputKg(BigDecimal actualCompostOutputKg) {
        this.actualCompostOutputKg = actualCompostOutputKg;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
