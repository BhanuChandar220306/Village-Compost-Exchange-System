package com.village.compost.enums;

public enum DeliveryStatus {
    PENDING("Awaiting Dispatch"),
    DISPATCHED("Dispatched from Facility"),
    DELIVERED("Delivered to Farm"),
    CANCELLED("Delivery Cancelled");

    private final String displayName;

    DeliveryStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
