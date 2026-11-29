package com.village.compost.enums;

public enum BatchStage {
    WASTE_RECEIVED("Waste Received", "Raw sorted biowaste received and accumulated for batch processing"),
    MIXING("Mixing & Inoculation", "Carbon/nitrogen ratio balanced with dry leaves, cow dung, and biological inoculant"),
    DECOMPOSITION("Thermophilic Decomposition", "Active thermophilic composting phase with monitored heat generation"),
    MATURATION("Maturation & Curing", "Mesophilic curing phase stabilizing humic compounds and beneficial microflora"),
    QUALITY_CHECK("Quality Inspection", "Sensory, moisture, temperature, and lab-grade maturity assessment"),
    COMPLETED("Completed & Certified", "Finished organic compost ready for inventory distribution");

    private final String displayName;
    private final String description;

    BatchStage(String displayName, String description) {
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
