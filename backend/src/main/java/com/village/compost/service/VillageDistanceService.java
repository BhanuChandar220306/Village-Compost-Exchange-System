package com.village.compost.service;

import com.village.compost.dto.request.CreateVillageDistanceRequest;
import com.village.compost.dto.request.UpdateVillageDistanceRequest;
import com.village.compost.dto.response.VillageDistanceResponse;

import java.util.List;

public interface VillageDistanceService {
    VillageDistanceResponse createDistance(CreateVillageDistanceRequest request);
    VillageDistanceResponse updateDistance(Long id, UpdateVillageDistanceRequest request);
    List<VillageDistanceResponse> getAllDistances();
}
