package com.village.compost.dto.request;

import jakarta.validation.constraints.Size;

public class UpdatePanchayatProfileRequest {

    @Size(max = 100, message = "Assigned village must not exceed 100 characters")
    private String assignedVillage;

    @Size(max = 150, message = "Office name must not exceed 150 characters")
    private String officeName;

    @Size(max = 100, message = "Designation must not exceed 100 characters")
    private String designation;

    public UpdatePanchayatProfileRequest() {
    }

    public String getAssignedVillage() {
        return assignedVillage;
    }

    public void setAssignedVillage(String assignedVillage) {
        this.assignedVillage = assignedVillage;
    }

    public String getOfficeName() {
        return officeName;
    }

    public void setOfficeName(String officeName) {
        this.officeName = officeName;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }
}
