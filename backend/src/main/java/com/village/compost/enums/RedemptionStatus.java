package com.village.compost.enums;

public enum RedemptionStatus {
    PENDING("Pending Approval"),
    APPROVED("Approved"),
    REJECTED("Rejected"),
    FULFILLED("Fulfilled"),
    CANCELLED("Cancelled");

    private final String displayName;

    RedemptionStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
