package com.village.compost.dto.response;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class VillageCompostAnalyticsResponse {

    private String village;
    private BigDecimal totalWasteContributedKg = BigDecimal.ZERO;
    private BigDecimal estimatedCompostProducedKg = BigDecimal.ZERO;
    private BigDecimal availableCertifiedStockKg = BigDecimal.ZERO;
    private BigDecimal distributedCompostKg = BigDecimal.ZERO;
    private long participatingFarmersCount;
    private List<CompostDistributionResponse> distributions = new ArrayList<>();

    public VillageCompostAnalyticsResponse() {
    }

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public BigDecimal getTotalWasteContributedKg() {
        return totalWasteContributedKg;
    }

    public void setTotalWasteContributedKg(BigDecimal totalWasteContributedKg) {
        this.totalWasteContributedKg = totalWasteContributedKg;
    }

    public BigDecimal getEstimatedCompostProducedKg() {
        return estimatedCompostProducedKg;
    }

    public void setEstimatedCompostProducedKg(BigDecimal estimatedCompostProducedKg) {
        this.estimatedCompostProducedKg = estimatedCompostProducedKg;
    }

    public BigDecimal getAvailableCertifiedStockKg() {
        return availableCertifiedStockKg;
    }

    public void setAvailableCertifiedStockKg(BigDecimal availableCertifiedStockKg) {
        this.availableCertifiedStockKg = availableCertifiedStockKg;
    }

    public BigDecimal getDistributedCompostKg() {
        return distributedCompostKg;
    }

    public void setDistributedCompostKg(BigDecimal distributedCompostKg) {
        this.distributedCompostKg = distributedCompostKg;
    }

    public long getParticipatingFarmersCount() {
        return participatingFarmersCount;
    }

    public void setParticipatingFarmersCount(long participatingFarmersCount) {
        this.participatingFarmersCount = participatingFarmersCount;
    }

    public List<CompostDistributionResponse> getDistributions() {
        return distributions;
    }

    public void setDistributions(List<CompostDistributionResponse> distributions) {
        this.distributions = distributions;
    }
}
