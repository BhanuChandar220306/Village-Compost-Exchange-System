package com.village.compost.enums;

public enum SoilType {
    RED("Red Soil"),
    BLACK("Black Soil (Regur)"),
    ALLUVIAL("Alluvial Soil"),
    SANDY("Sandy Soil"),
    LOAMY("Loamy Soil"),
    CLAY("Clay Soil"),
    OTHER("Other Soil Type");

    private final String displayName;

    SoilType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
