package com.village.compost.dto.response;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class VillageWasteAnalyticsResponse {

    private String village;
    private long totalPickupRequests;
    private long totalCollections;
    private BigDecimal totalWasteKg = BigDecimal.ZERO;
    private long distinctHouseholdsDonating;
    private List<PanchayatDashboardResponse.CategoryBreakdownItem> categoryBreakdown = new ArrayList<>();
    private List<PanchayatDashboardResponse.MonthlyTrendItem> monthlyTrends = new ArrayList<>();

    public VillageWasteAnalyticsResponse() {
    }

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public long getTotalPickupRequests() {
        return totalPickupRequests;
    }

    public void setTotalPickupRequests(long totalPickupRequests) {
        this.totalPickupRequests = totalPickupRequests;
    }

    public long getTotalCollections() {
        return totalCollections;
    }

    public void setTotalCollections(long totalCollections) {
        this.totalCollections = totalCollections;
    }

    public BigDecimal getTotalWasteKg() {
        return totalWasteKg;
    }

    public void setTotalWasteKg(BigDecimal totalWasteKg) {
        this.totalWasteKg = totalWasteKg;
    }

    public long getDistinctHouseholdsDonating() {
        return distinctHouseholdsDonating;
    }

    public void setDistinctHouseholdsDonating(long distinctHouseholdsDonating) {
        this.distinctHouseholdsDonating = distinctHouseholdsDonating;
    }

    public List<PanchayatDashboardResponse.CategoryBreakdownItem> getCategoryBreakdown() {
        return categoryBreakdown;
    }

    public void setCategoryBreakdown(List<PanchayatDashboardResponse.CategoryBreakdownItem> categoryBreakdown) {
        this.categoryBreakdown = categoryBreakdown;
    }

    public List<PanchayatDashboardResponse.MonthlyTrendItem> getMonthlyTrends() {
        return monthlyTrends;
    }

    public void setMonthlyTrends(List<PanchayatDashboardResponse.MonthlyTrendItem> monthlyTrends) {
        this.monthlyTrends = monthlyTrends;
    }
}
