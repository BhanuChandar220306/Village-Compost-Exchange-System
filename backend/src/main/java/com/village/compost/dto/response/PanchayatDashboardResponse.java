package com.village.compost.dto.response;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class PanchayatDashboardResponse {

    private String assignedVillage;
    private String officeName;
    private String designation;
    private long totalRegisteredHouseholds;
    private long totalActiveHouseholds;
    private BigDecimal totalWasteCollectedKg = BigDecimal.ZERO;
    private long totalPointsAwarded;
    private long totalPointsRedeemed;
    private BigDecimal totalTraceableCompostKg = BigDecimal.ZERO;
    private BigDecimal certifiedCompostStockKg = BigDecimal.ZERO;
    private BigDecimal totalCompostDistributedKg = BigDecimal.ZERO;
    private long participatingFarmersCount;

    private List<CategoryBreakdownItem> wasteCategoryBreakdown = new ArrayList<>();
    private List<MonthlyTrendItem> monthlyTrends = new ArrayList<>();
    private List<WasteCollectionResponse> recentCollections = new ArrayList<>();
    private List<RewardRedemptionResponse> recentRedemptions = new ArrayList<>();

    public PanchayatDashboardResponse() {
    }

    public static class CategoryBreakdownItem {
        private String category;
        private String categoryDisplayName;
        private BigDecimal totalWeightKg = BigDecimal.ZERO;
        private long collectionCount;
        private double percentage;

        public CategoryBreakdownItem() {
        }

        public CategoryBreakdownItem(String category, String categoryDisplayName, BigDecimal totalWeightKg, long collectionCount, double percentage) {
            this.category = category;
            this.categoryDisplayName = categoryDisplayName;
            this.totalWeightKg = totalWeightKg != null ? totalWeightKg : BigDecimal.ZERO;
            this.collectionCount = collectionCount;
            this.percentage = percentage;
        }

        public String getCategory() {
            return category;
        }

        public void setCategory(String category) {
            this.category = category;
        }

        public String getCategoryDisplayName() {
            return categoryDisplayName;
        }

        public void setCategoryDisplayName(String categoryDisplayName) {
            this.categoryDisplayName = categoryDisplayName;
        }

        public BigDecimal getTotalWeightKg() {
            return totalWeightKg;
        }

        public void setTotalWeightKg(BigDecimal totalWeightKg) {
            this.totalWeightKg = totalWeightKg;
        }

        public long getCollectionCount() {
            return collectionCount;
        }

        public void setCollectionCount(long collectionCount) {
            this.collectionCount = collectionCount;
        }

        public double getPercentage() {
            return percentage;
        }

        public void setPercentage(double percentage) {
            this.percentage = percentage;
        }
    }

    public static class MonthlyTrendItem {
        private String month;
        private BigDecimal wasteCollectedKg = BigDecimal.ZERO;
        private long collectionCount;

        public MonthlyTrendItem() {
        }

        public MonthlyTrendItem(String month, BigDecimal wasteCollectedKg, long collectionCount) {
            this.month = month;
            this.wasteCollectedKg = wasteCollectedKg != null ? wasteCollectedKg : BigDecimal.ZERO;
            this.collectionCount = collectionCount;
        }

        public String getMonth() {
            return month;
        }

        public void setMonth(String month) {
            this.month = month;
        }

        public BigDecimal getWasteCollectedKg() {
            return wasteCollectedKg;
        }

        public void setWasteCollectedKg(BigDecimal wasteCollectedKg) {
            this.wasteCollectedKg = wasteCollectedKg;
        }

        public long getCollectionCount() {
            return collectionCount;
        }

        public void setCollectionCount(long collectionCount) {
            this.collectionCount = collectionCount;
        }
    }

    public String getAssignedVillage() {
        return assignedVillage;
    }

    public void setAssignedVillage(String assignedVillage) {
        this.assignedVillage = assignedVillage;
    }

    public String getOfficeName() {
        return officeName;
    }

    public void setOfficeName(String officeName) {
        this.officeName = officeName;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public long getTotalRegisteredHouseholds() {
        return totalRegisteredHouseholds;
    }

    public void setTotalRegisteredHouseholds(long totalRegisteredHouseholds) {
        this.totalRegisteredHouseholds = totalRegisteredHouseholds;
    }

    public long getTotalActiveHouseholds() {
        return totalActiveHouseholds;
    }

    public void setTotalActiveHouseholds(long totalActiveHouseholds) {
        this.totalActiveHouseholds = totalActiveHouseholds;
    }

    public BigDecimal getTotalWasteCollectedKg() {
        return totalWasteCollectedKg;
    }

    public void setTotalWasteCollectedKg(BigDecimal totalWasteCollectedKg) {
        this.totalWasteCollectedKg = totalWasteCollectedKg;
    }

    public long getTotalPointsAwarded() {
        return totalPointsAwarded;
    }

    public void setTotalPointsAwarded(long totalPointsAwarded) {
        this.totalPointsAwarded = totalPointsAwarded;
    }

    public long getTotalPointsRedeemed() {
        return totalPointsRedeemed;
    }

    public void setTotalPointsRedeemed(long totalPointsRedeemed) {
        this.totalPointsRedeemed = totalPointsRedeemed;
    }

    public BigDecimal getTotalTraceableCompostKg() {
        return totalTraceableCompostKg;
    }

    public void setTotalTraceableCompostKg(BigDecimal totalTraceableCompostKg) {
        this.totalTraceableCompostKg = totalTraceableCompostKg;
    }

    public BigDecimal getCertifiedCompostStockKg() {
        return certifiedCompostStockKg;
    }

    public void setCertifiedCompostStockKg(BigDecimal certifiedCompostStockKg) {
        this.certifiedCompostStockKg = certifiedCompostStockKg;
    }

    public BigDecimal getTotalCompostDistributedKg() {
        return totalCompostDistributedKg;
    }

    public void setTotalCompostDistributedKg(BigDecimal totalCompostDistributedKg) {
        this.totalCompostDistributedKg = totalCompostDistributedKg;
    }

    public long getParticipatingFarmersCount() {
        return participatingFarmersCount;
    }

    public void setParticipatingFarmersCount(long participatingFarmersCount) {
        this.participatingFarmersCount = participatingFarmersCount;
    }

    public List<CategoryBreakdownItem> getWasteCategoryBreakdown() {
        return wasteCategoryBreakdown;
    }

    public void setWasteCategoryBreakdown(List<CategoryBreakdownItem> wasteCategoryBreakdown) {
        this.wasteCategoryBreakdown = wasteCategoryBreakdown;
    }

    public List<MonthlyTrendItem> getMonthlyTrends() {
        return monthlyTrends;
    }

    public void setMonthlyTrends(List<MonthlyTrendItem> monthlyTrends) {
        this.monthlyTrends = monthlyTrends;
    }

    public List<WasteCollectionResponse> getRecentCollections() {
        return recentCollections;
    }

    public void setRecentCollections(List<WasteCollectionResponse> recentCollections) {
        this.recentCollections = recentCollections;
    }

    public List<RewardRedemptionResponse> getRecentRedemptions() {
        return recentRedemptions;
    }

    public void setRecentRedemptions(List<RewardRedemptionResponse> recentRedemptions) {
        this.recentRedemptions = recentRedemptions;
    }
}
