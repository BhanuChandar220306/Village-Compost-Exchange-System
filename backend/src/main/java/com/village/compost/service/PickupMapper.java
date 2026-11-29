package com.village.compost.service;

import com.village.compost.dto.response.WasteCollectionResponse;
import com.village.compost.dto.response.WastePickupResponse;
import com.village.compost.entity.WasteCollection;
import com.village.compost.entity.WastePickupRequest;
import org.springframework.stereotype.Component;

@Component
public class PickupMapper {

    public WastePickupResponse toPickupResponse(WastePickupRequest request) {
        if (request == null) return null;

        WastePickupResponse res = new WastePickupResponse();
        res.setId(request.getId());

        if (request.getHousehold() != null) {
            res.setHouseholdId(request.getHousehold().getId());
            res.setHouseholdName(request.getHousehold().getFullName());
            res.setHouseholdPhone(request.getHousehold().getPhone());
            res.setHouseholdEmail(request.getHousehold().getEmail());
        }

        if (request.getCollector() != null) {
            res.setCollectorId(request.getCollector().getId());
            res.setCollectorName(request.getCollector().getFullName());
            res.setCollectorPhone(request.getCollector().getPhone());
            res.setCollectorEmail(request.getCollector().getEmail());
        }

        res.setWasteCategory(request.getWasteCategory());
        if (request.getWasteCategory() != null) {
            res.setWasteCategoryDisplay(request.getWasteCategory().getDisplayName());
            res.setWasteCategoryDescription(request.getWasteCategory().getDescription());
        }

        res.setEstimatedQuantity(request.getEstimatedQuantity());
        res.setDescription(request.getDescription());
        res.setPickupAddress(request.getPickupAddress());
        res.setVillage(request.getVillage());
        res.setPreferredPickupDate(request.getPreferredPickupDate());
        res.setPreferredPickupTime(request.getPreferredPickupTime());
        res.setAdditionalNotes(request.getAdditionalNotes());

        res.setStatus(request.getStatus());
        if (request.getStatus() != null) {
            res.setStatusDisplay(request.getStatus().getDisplayName());
            res.setStatusDescription(request.getStatus().getDescription());
        }

        res.setCreatedAt(request.getCreatedAt());
        res.setUpdatedAt(request.getUpdatedAt());

        if (request.getCollection() != null) {
            res.setCollection(toCollectionResponse(request.getCollection()));
        }

        return res;
    }

    public WasteCollectionResponse toCollectionResponse(WasteCollection collection) {
        if (collection == null) return null;

        WasteCollectionResponse res = new WasteCollectionResponse();
        res.setId(collection.getId());
        if (collection.getPickupRequest() != null) {
            res.setPickupRequestId(collection.getPickupRequest().getId());
            res.setVillage(collection.getPickupRequest().getVillage());
            res.setEstimatedQuantity(collection.getPickupRequest().getEstimatedQuantity());
            if (collection.getPickupRequest().getWasteCategory() != null) {
                res.setWasteCategoryDisplay(collection.getPickupRequest().getWasteCategory().getDisplayName());
            }
            if (collection.getPickupRequest().getHousehold() != null) {
                res.setHouseholdName(collection.getPickupRequest().getHousehold().getFullName());
            }
        }

        if (collection.getCollector() != null) {
            res.setCollectorId(collection.getCollector().getId());
            res.setCollectorName(collection.getCollector().getFullName());
            res.setCollectorPhone(collection.getCollector().getPhone());
        }

        res.setActualQuantity(collection.getActualQuantity());
        res.setCollectionRemarks(collection.getCollectionRemarks());
        res.setCollectedAt(collection.getCollectedAt());
        res.setCreatedAt(collection.getCreatedAt());

        return res;
    }
}
