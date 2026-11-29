package com.village.compost.service.impl;

import com.village.compost.dto.request.CreateFacilityRequest;
import com.village.compost.dto.request.CreateIntakeRequest;
import com.village.compost.dto.request.UpdateFacilityRequest;
import com.village.compost.dto.response.CompostFacilityResponse;
import com.village.compost.dto.response.FacilityWasteIntakeResponse;
import com.village.compost.dto.response.WasteCollectionResponse;
import com.village.compost.entity.CompostFacility;
import com.village.compost.entity.FacilityWasteIntake;
import com.village.compost.entity.User;
import com.village.compost.entity.WasteCollection;
import com.village.compost.exception.BadRequestException;
import com.village.compost.exception.DuplicateResourceException;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.repository.CompostFacilityRepository;
import com.village.compost.repository.FacilityWasteIntakeRepository;
import com.village.compost.repository.UserRepository;
import com.village.compost.repository.WasteCollectionRepository;
import com.village.compost.service.FacilityService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class FacilityServiceImpl implements FacilityService {

    private final CompostFacilityRepository facilityRepository;
    private final FacilityWasteIntakeRepository intakeRepository;
    private final WasteCollectionRepository collectionRepository;
    private final UserRepository userRepository;

    public FacilityServiceImpl(
            CompostFacilityRepository facilityRepository,
            FacilityWasteIntakeRepository intakeRepository,
            WasteCollectionRepository collectionRepository,
            UserRepository userRepository
    ) {
        this.facilityRepository = facilityRepository;
        this.intakeRepository = intakeRepository;
        this.collectionRepository = collectionRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public CompostFacilityResponse createFacility(CreateFacilityRequest request) {
        String code = request.getFacilityCode().trim().toUpperCase();
        if (facilityRepository.existsByFacilityCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Facility code already exists: " + code);
        }

        CompostFacility facility = new CompostFacility();
        facility.setFacilityName(request.getFacilityName().trim());
        facility.setFacilityCode(code);
        facility.setVillage(request.getVillage().trim());
        facility.setAddress(request.getAddress().trim());
        facility.setCapacityKg(request.getCapacityKg());
        facility.setActive(request.getActive() != null ? request.getActive() : true);

        CompostFacility saved = facilityRepository.save(facility);
        return mapToFacilityResponse(saved);
    }

    @Override
    @Transactional
    public CompostFacilityResponse updateFacility(Long id, UpdateFacilityRequest request) {
        CompostFacility facility = facilityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Facility not found with ID: " + id));

        facility.setFacilityName(request.getFacilityName().trim());
        facility.setVillage(request.getVillage().trim());
        facility.setAddress(request.getAddress().trim());
        facility.setCapacityKg(request.getCapacityKg());
        if (request.getActive() != null) {
            facility.setActive(request.getActive());
        }

        CompostFacility updated = facilityRepository.save(facility);
        return mapToFacilityResponse(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public CompostFacilityResponse getFacilityById(Long id) {
        CompostFacility facility = facilityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Facility not found with ID: " + id));
        return mapToFacilityResponse(facility);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompostFacilityResponse> getAllFacilities(Boolean activeOnly) {
        List<CompostFacility> list = (activeOnly != null && activeOnly)
                ? facilityRepository.findByActiveTrueOrderByFacilityNameAsc()
                : facilityRepository.findAllByOrderByFacilityNameAsc();
        return list.stream().map(this::mapToFacilityResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deactivateFacility(Long id) {
        CompostFacility facility = facilityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Facility not found with ID: " + id));
        facility.setActive(false);
        facilityRepository.save(facility);
    }

    @Override
    @Transactional
    public void activateFacility(Long id) {
        CompostFacility facility = facilityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Facility not found with ID: " + id));
        facility.setActive(true);
        facilityRepository.save(facility);
    }

    @Override
    @Transactional
    public FacilityWasteIntakeResponse createIntake(CreateIntakeRequest request, Long userId) {
        CompostFacility facility = facilityRepository.findById(request.getFacilityId())
                .orElseThrow(() -> new ResourceNotFoundException("Facility not found with ID: " + request.getFacilityId()));

        if (!facility.isActive()) {
            throw new BadRequestException("Cannot accept intake for an inactive facility: " + facility.getFacilityName());
        }

        WasteCollection collection = collectionRepository.findById(request.getWasteCollectionId())
                .orElseThrow(() -> new ResourceNotFoundException("Waste collection not found with ID: " + request.getWasteCollectionId()));

        if (intakeRepository.existsByWasteCollectionId(collection.getId())) {
            throw new DuplicateResourceException("This collection record has already been intaken at a facility.");
        }

        User supervisor = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Supervisor not found with ID: " + userId));

        FacilityWasteIntake intake = new FacilityWasteIntake();
        intake.setFacility(facility);
        intake.setWasteCollection(collection);
        intake.setReceivedQuantityKg(request.getReceivedQuantityKg() != null ? request.getReceivedQuantityKg() : collection.getActualQuantity());
        intake.setReceivedAt(request.getReceivedAt() != null ? request.getReceivedAt() : LocalDateTime.now());
        intake.setReceivedBy(supervisor);
        intake.setRemarks(request.getRemarks());
        intake.setConsumed(false);

        FacilityWasteIntake saved = intakeRepository.save(intake);
        return mapToIntakeResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<FacilityWasteIntakeResponse> getIntakes(Long facilityId, Boolean unconsumedOnly) {
        List<FacilityWasteIntake> intakes;
        if (facilityId != null) {
            if (unconsumedOnly != null && unconsumedOnly) {
                intakes = intakeRepository.findByFacilityIdAndConsumedFalseOrderByReceivedAtAsc(facilityId);
            } else {
                intakes = intakeRepository.findByFacilityIdOrderByReceivedAtDesc(facilityId);
            }
        } else {
            intakes = intakeRepository.findAllByOrderByReceivedAtDesc();
        }

        return intakes.stream().map(this::mapToIntakeResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<WasteCollectionResponse> getAvailableCollectionsForIntake() {
        List<WasteCollection> collections = collectionRepository.findCollectionsAvailableForIntake();
        return collections.stream().map(this::mapToCollectionResponse).collect(Collectors.toList());
    }

    private CompostFacilityResponse mapToFacilityResponse(CompostFacility facility) {
        CompostFacilityResponse res = new CompostFacilityResponse();
        res.setId(facility.getId());
        res.setFacilityName(facility.getFacilityName());
        res.setFacilityCode(facility.getFacilityCode());
        res.setVillage(facility.getVillage());
        res.setAddress(facility.getAddress());
        res.setCapacityKg(facility.getCapacityKg());
        res.setActive(facility.isActive());
        res.setCreatedAt(facility.getCreatedAt());
        res.setUpdatedAt(facility.getUpdatedAt());
        return res;
    }

    private FacilityWasteIntakeResponse mapToIntakeResponse(FacilityWasteIntake intake) {
        WasteCollection col = intake.getWasteCollection();
        FacilityWasteIntakeResponse res = new FacilityWasteIntakeResponse();
        res.setId(intake.getId());
        res.setFacilityId(intake.getFacility().getId());
        res.setFacilityName(intake.getFacility().getFacilityName());
        res.setFacilityCode(intake.getFacility().getFacilityCode());
        res.setWasteCollectionId(col.getId());
        res.setPickupRequestId(col.getPickupRequest().getId());
        res.setHouseholdName(col.getPickupRequest().getHousehold() != null ? col.getPickupRequest().getHousehold().getFullName() : "Unknown Household");
        res.setHouseholdVillage(col.getPickupRequest().getVillage());
        res.setCollectorName(col.getCollector() != null ? col.getCollector().getFullName() : "Unknown Collector");
        res.setWasteCategory(col.getPickupRequest().getWasteCategory());
        res.setCollectedQuantityKg(col.getActualQuantity());
        res.setReceivedQuantityKg(intake.getReceivedQuantityKg());
        res.setReceivedAt(intake.getReceivedAt());
        res.setReceivedByName(intake.getReceivedBy() != null ? intake.getReceivedBy().getFullName() : null);
        res.setRemarks(intake.getRemarks());
        res.setConsumed(intake.getConsumed());
        res.setCreatedAt(intake.getCreatedAt());
        return res;
    }

    private WasteCollectionResponse mapToCollectionResponse(WasteCollection c) {
        WasteCollectionResponse r = new WasteCollectionResponse();
        r.setId(c.getId());
        r.setPickupRequestId(c.getPickupRequest().getId());
        r.setCollectorId(c.getCollector() != null ? c.getCollector().getId() : null);
        r.setCollectorName(c.getCollector() != null ? c.getCollector().getFullName() : null);
        r.setCollectorPhone(c.getCollector() != null ? c.getCollector().getPhoneNumber() : null);
        r.setActualQuantity(c.getActualQuantity());
        r.setCollectionRemarks(c.getCollectionRemarks());
        r.setCollectedAt(c.getCollectedAt());
        r.setCreatedAt(c.getCreatedAt());
        if (c.getPickupRequest() != null) {
            r.setHouseholdName(c.getPickupRequest().getHousehold() != null ? c.getPickupRequest().getHousehold().getFullName() : null);
            r.setVillage(c.getPickupRequest().getVillage());
            r.setWasteCategoryDisplay(c.getPickupRequest().getWasteCategory() != null ? c.getPickupRequest().getWasteCategory().getDisplayName() : null);
            r.setEstimatedQuantity(c.getPickupRequest().getEstimatedQuantity());
        }
        return r;
    }
}
