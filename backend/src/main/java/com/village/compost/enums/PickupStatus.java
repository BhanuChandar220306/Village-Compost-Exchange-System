package com.village.compost.enums;

public enum PickupStatus {
    PENDING("Pending Pickup", "Waiting for an active waste collector to accept"),
    ASSIGNED("Assigned", "Accepted by collector and queued for collection route"),
    IN_PROGRESS("In Progress", "Collector is on route or actively weighing at household"),
    COLLECTED("Collected", "Waste picked up, verified, and delivered to composting unit"),
    CANCELLED("Cancelled", "Cancelled by household prior to collection"),
    REJECTED("Rejected", "Rejected due to contamination, inaccessible location, or mismatch");

    private final String displayName;
    private final String description;

    PickupStatus(String displayName, String description) {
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
