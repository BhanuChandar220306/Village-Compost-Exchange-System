package com.village.compost.enums;

public enum InspectionResult {
    PENDING("Pending Inspection", "Scheduled for authorized quality inspection"),
    APPROVED("Approved & Certified", "Meets all physical and thermal standards for certified organic compost"),
    REJECTED("Rejected", "Fails purity, moisture, odor, or maturity criteria");

    private final String displayName;
    private final String description;

    InspectionResult(String displayName, String description) {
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
