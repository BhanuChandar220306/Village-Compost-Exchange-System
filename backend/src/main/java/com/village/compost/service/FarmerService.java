package com.village.compost.service;

import com.village.compost.dto.request.CreateCompostRequest;
import com.village.compost.dto.request.CreateFarmerProfileRequest;
import com.village.compost.dto.request.UpdateFarmerProfileRequest;
import com.village.compost.dto.response.*;

import java.util.List;

public interface FarmerService {
    FarmerProfileResponse createProfile(Long userId, CreateFarmerProfileRequest request);
    FarmerProfileResponse getProfile(Long userId);
    FarmerProfileResponse updateProfile(Long userId, UpdateFarmerProfileRequest request);

    CompostRequestResponse createRequest(Long userId, CreateCompostRequest request);
    List<CompostRequestResponse> getFarmerRequests(Long userId);
    CompostRequestResponse getRequestById(Long userId, Long requestId);
    CompostRequestResponse cancelRequest(Long userId, Long requestId);

    List<CompostAllocationResponse> getFarmerAllocations(Long userId);
    List<CompostDistributionResponse> getFarmerDistributions(Long userId);
    FarmerDashboardResponse getFarmerDashboard(Long userId);
    List<CompostInventoryResponse> getAvailableInventory();
}
