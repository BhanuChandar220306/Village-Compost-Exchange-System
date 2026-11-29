package com.village.compost.service;

import com.village.compost.dto.request.CreateFacilityRequest;
import com.village.compost.dto.request.CreateIntakeRequest;
import com.village.compost.dto.request.UpdateFacilityRequest;
import com.village.compost.dto.response.CompostFacilityResponse;
import com.village.compost.dto.response.FacilityWasteIntakeResponse;
import com.village.compost.dto.response.WasteCollectionResponse;

import java.util.List;

public interface FacilityService {
    CompostFacilityResponse createFacility(CreateFacilityRequest request);
    CompostFacilityResponse updateFacility(Long id, UpdateFacilityRequest request);
    CompostFacilityResponse getFacilityById(Long id);
    List<CompostFacilityResponse> getAllFacilities(Boolean activeOnly);
    void deactivateFacility(Long id);
    void activateFacility(Long id);

    FacilityWasteIntakeResponse createIntake(CreateIntakeRequest request, Long userId);
    List<FacilityWasteIntakeResponse> getIntakes(Long facilityId, Boolean unconsumedOnly);
    List<WasteCollectionResponse> getAvailableCollectionsForIntake();
}
