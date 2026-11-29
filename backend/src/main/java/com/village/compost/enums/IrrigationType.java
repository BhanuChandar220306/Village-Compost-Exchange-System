package com.village.compost.enums;

public enum IrrigationType {
    CANAL("Canal Irrigation"),
    BOREWELL("Tube Well / Borewell"),
    DRIP("Drip Irrigation"),
    SPRINKLER("Sprinkler Irrigation"),
    RAINFED("Rainfed / Monsoon"),
    OTHER("Other Irrigation Method");

    private final String displayName;

    IrrigationType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
