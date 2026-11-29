package com.village.compost.enums;

public enum CompostRequestStatus {
    PENDING("Pending Admin Review"),
    APPROVED("Approved for Allocation"),
    REJECTED("Rejected"),
    ALLOCATED("Fully Allocated"),
    PARTIALLY_ALLOCATED("Partially Allocated"),
    RESERVED("Stock Reserved"),
    DISPATCHED("In Transit / Dispatched"),
    DELIVERED("Delivered to Farm"),
    CANCELLED("Cancelled by Farmer");

    private final String displayName;

    CompostRequestStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
