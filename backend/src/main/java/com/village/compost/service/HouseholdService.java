package com.village.compost.service;

import com.village.compost.dto.request.CreatePickupRequest;
import com.village.compost.dto.response.HouseholdDashboardResponse;
import com.village.compost.dto.response.WastePickupResponse;
import com.village.compost.enums.PickupStatus;

import java.util.List;

public interface HouseholdService {
    WastePickupResponse createPickupRequest(String householdEmail, CreatePickupRequest request);
    List<WastePickupResponse> getHouseholdPickups(String householdEmail, PickupStatus status);
    WastePickupResponse getPickupById(String householdEmail, Long pickupId);
    WastePickupResponse cancelPickupRequest(String householdEmail, Long pickupId);
    HouseholdDashboardResponse getDashboardStats(String householdEmail);
}
