package com.village.compost.enums;

public enum RewardTransactionType {
    EARNED("Points Earned"),
    REDEEMED("Points Redeemed"),
    REVERSAL("Points Reversal"),
    ADJUSTMENT("Balance Adjustment");

    private final String displayName;

    RewardTransactionType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
