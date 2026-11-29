package com.village.compost.enums;

public enum CompostAllocationStatus {
    PENDING("Allocation Proposed"),
    CONFIRMED("Allocation Confirmed & Reserved"),
    FULFILLED("Fulfilled & Dispatched"),
    CANCELLED("Allocation Cancelled");

    private final String displayName;

    CompostAllocationStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
