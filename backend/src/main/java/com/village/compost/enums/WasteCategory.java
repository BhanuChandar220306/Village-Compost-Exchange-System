package com.village.compost.enums;

public enum WasteCategory {
    VEGETABLE_WASTE("Vegetable Waste", "Vegetable peels, scraps, and raw garden trimmings"),
    FRUIT_WASTE("Fruit Waste", "Fruit peels, cores, pulp, and rotten seasonal fruit"),
    LEFTOVER_FOOD("Leftover Food", "Cooked food remnants, rice, bread, and kitchen scraps"),
    DRY_LEAVES("Dry Leaves", "Fallen leaves, dried plant material, and brown carbon matter"),
    COW_DUNG("Cow Dung", "Fresh or semi-dried livestock manure for nitrogen enrichment"),
    CROP_RESIDUES("Crop Residues", "Harvested crop stalks, husks, straw, and agricultural biomass"),
    OTHER_BIODEGRADABLE("Other Biodegradable", "Eggshells, coffee grounds, crushed seed shells, and shredded cardboard");

    private final String displayName;
    private final String description;

    WasteCategory(String displayName, String description) {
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
