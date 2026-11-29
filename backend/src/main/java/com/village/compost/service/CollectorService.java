package com.village.compost.service;

import com.village.compost.dto.request.CompleteCollectionRequest;
import com.village.compost.dto.response.CollectorDashboardResponse;
import com.village.compost.dto.response.WasteCollectionResponse;
import com.village.compost.dto.response.WastePickupResponse;
import com.village.compost.enums.PickupStatus;
import com.village.compost.enums.WasteCategory;

import java.util.List;

public interface CollectorService {
    List<WastePickupResponse> getAvailablePickups(String village, WasteCategory category);
    List<WastePickupResponse> getAssignedPickups(String collectorEmail, PickupStatus status);
    WastePickupResponse acceptPickup(String collectorEmail, Long pickupId);
    WastePickupResponse startPickup(String collectorEmail, Long pickupId);
    WastePickupResponse completePickup(String collectorEmail, Long pickupId, CompleteCollectionRequest request);
    List<WasteCollectionResponse> getCollectionHistory(String collectorEmail, String search);
    CollectorDashboardResponse getDashboardStats(String collectorEmail);
    List<String> getAvailableVillages();
}
