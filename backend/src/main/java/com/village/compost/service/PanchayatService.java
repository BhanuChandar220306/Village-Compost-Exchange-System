package com.village.compost.service;

import com.village.compost.dto.request.CreatePanchayatUserRequest;
import com.village.compost.dto.request.UpdatePanchayatProfileRequest;
import com.village.compost.dto.response.PanchayatDashboardResponse;
import com.village.compost.dto.response.PanchayatProfileResponse;
import com.village.compost.dto.response.VillageCompostAnalyticsResponse;
import com.village.compost.dto.response.VillageWasteAnalyticsResponse;

import java.util.List;

public interface PanchayatService {

    // Admin Panchayat Management
    PanchayatProfileResponse createPanchayatUser(CreatePanchayatUserRequest request);
    List<PanchayatProfileResponse> getAllPanchayatProfiles();
    PanchayatProfileResponse updatePanchayatProfile(Long profileId, UpdatePanchayatProfileRequest request);

    // Panchayat Governance Scoped Endpoints
    PanchayatProfileResponse getPanchayatProfileByUserId(Long userId);
    PanchayatDashboardResponse getPanchayatDashboard(Long userId, String targetVillage);
    VillageWasteAnalyticsResponse getWasteAnalytics(Long userId, String targetVillage);
    VillageCompostAnalyticsResponse getCompostAnalytics(Long userId, String targetVillage);
    byte[] generateWasteSummaryCsv(Long userId, String targetVillage);
}
