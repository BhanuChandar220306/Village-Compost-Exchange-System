package com.village.compost.enums;

public enum BatchStatus {
    ACTIVE("Active", "Batch is actively progressing through composting phases"),
    ON_HOLD("On Hold", "Processing temporarily suspended for moisture adjustment or aeration"),
    QUALITY_APPROVED("Quality Approved", "Passed rigorous quality standards and certified for field application"),
    QUALITY_REJECTED("Quality Rejected", "Failed quality parameters; quarantined or returned for re-composting"),
    COMPLETED("Completed", "Batch finalized, actual yield measured, and inventory stocked");

    private final String displayName;
    private final String description;

    BatchStatus(String displayName, String description) {
        this.displayName = displayName;
        this.description = description;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getDescription() {
        return description;
    }
}
