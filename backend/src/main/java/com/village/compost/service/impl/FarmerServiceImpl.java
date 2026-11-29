package com.village.compost.service.impl;

import com.village.compost.dto.request.CreateCompostRequest;
import com.village.compost.dto.request.CreateFarmerProfileRequest;
import com.village.compost.dto.request.UpdateFarmerProfileRequest;
import com.village.compost.dto.response.*;
import com.village.compost.entity.*;
import com.village.compost.enums.BatchStatus;
import com.village.compost.enums.CompostRequestStatus;
import com.village.compost.enums.InspectionResult;
import com.village.compost.exception.BadRequestException;
import com.village.compost.exception.DuplicateResourceException;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.exception.UnauthorizedException;
import com.village.compost.repository.*;
import com.village.compost.service.FarmerService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class FarmerServiceImpl implements FarmerService {

    private final FarmerProfileRepository farmerProfileRepository;
    private final CompostRequestRepository compostRequestRepository;
    private final CompostAllocationRepository allocationRepository;
    private final CompostDistributionRepository distributionRepository;
    private final CompostInventoryRepository inventoryRepository;
    private final CompostQualityInspectionRepository inspectionRepository;
    private final UserRepository userRepository;

    public FarmerServiceImpl(
            FarmerProfileRepository farmerProfileRepository,
            CompostRequestRepository compostRequestRepository,
            CompostAllocationRepository allocationRepository,
            CompostDistributionRepository distributionRepository,
            CompostInventoryRepository inventoryRepository,
            CompostQualityInspectionRepository inspectionRepository,
            UserRepository userRepository
    ) {
        this.farmerProfileRepository = farmerProfileRepository;
        this.compostRequestRepository = compostRequestRepository;
        this.allocationRepository = allocationRepository;
        this.distributionRepository = distributionRepository;
        this.inventoryRepository = inventoryRepository;
        this.inspectionRepository = inspectionRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public FarmerProfileResponse createProfile(Long userId, CreateFarmerProfileRequest request) {
        if (farmerProfileRepository.existsByUserId(userId)) {
            throw new DuplicateResourceException("Farmer profile already exists for this user.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        FarmerProfile profile = new FarmerProfile();
        profile.setUser(user);
        profile.setFarmName(request.getFarmName().trim());
        profile.setVillage(request.getVillage().trim());
        profile.setFarmAddress(request.getFarmAddress().trim());
        profile.setFarmSizeAcres(request.getFarmSizeAcres());
        profile.setSoilType(request.getSoilType());
        profile.setPrimaryCrop(request.getPrimaryCrop().trim());
        profile.setSecondaryCrop(request.getSecondaryCrop() != null ? request.getSecondaryCrop().trim() : null);
        profile.setIrrigationType(request.getIrrigationType());

        FarmerProfile saved = farmerProfileRepository.save(profile);
        return mapToProfileResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public FarmerProfileResponse getProfile(Long userId) {
        FarmerProfile profile = farmerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Farmer profile not found for user ID: " + userId));
        return mapToProfileResponse(profile);
    }

    @Override
    @Transactional
    public FarmerProfileResponse updateProfile(Long userId, UpdateFarmerProfileRequest request) {
        FarmerProfile profile = farmerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Farmer profile not found for user ID: " + userId));

        profile.setFarmName(request.getFarmName().trim());
        profile.setVillage(request.getVillage().trim());
        profile.setFarmAddress(request.getFarmAddress().trim());
        profile.setFarmSizeAcres(request.getFarmSizeAcres());
        profile.setSoilType(request.getSoilType());
        profile.setPrimaryCrop(request.getPrimaryCrop().trim());
        profile.setSecondaryCrop(request.getSecondaryCrop() != null ? request.getSecondaryCrop().trim() : null);
        if (request.getIrrigationType() != null) {
            profile.setIrrigationType(request.getIrrigationType());
        }

        FarmerProfile updated = farmerProfileRepository.save(profile);
        return mapToProfileResponse(updated);
    }

    @Override
    @Transactional
    public CompostRequestResponse createRequest(Long userId, CreateCompostRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        if (request.getRequestedQuantityKg().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Requested quantity must be greater than 0 kg.");
        }
        if (request.getFarmSizeAcres().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Farm size must be greater than 0 acres.");
        }
        if (request.getPreferredDeliveryDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Preferred delivery date cannot be in the past.");
        }

        CompostRequest compostRequest = new CompostRequest();
        compostRequest.setFarmer(user);
        compostRequest.setRequestedQuantityKg(request.getRequestedQuantityKg());
        compostRequest.setCropType(request.getCropType().trim());
        compostRequest.setSoilType(request.getSoilType());
        compostRequest.setFarmSizeAcres(request.getFarmSizeAcres());
        compostRequest.setVillage(request.getVillage().trim());
        compostRequest.setDeliveryAddress(request.getDeliveryAddress().trim());
        compostRequest.setPreferredDeliveryDate(request.getPreferredDeliveryDate());
        compostRequest.setAdditionalNotes(request.getAdditionalNotes());
        compostRequest.setRequestStatus(CompostRequestStatus.PENDING);
        compostRequest.setAllocatedQuantityKg(BigDecimal.ZERO);
        compostRequest.setUnfulfilledQuantityKg(BigDecimal.ZERO);

        CompostRequest saved = compostRequestRepository.save(compostRequest);
        return mapToRequestResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompostRequestResponse> getFarmerRequests(Long userId) {
        return compostRequestRepository.findByFarmerIdOrderByRequestedAtDesc(userId).stream()
                .map(this::mapToRequestResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public CompostRequestResponse getRequestById(Long userId, Long requestId) {
        CompostRequest request = compostRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost request not found with ID: " + requestId));

        if (!request.getFarmer().getId().equals(userId)) {
            throw new UnauthorizedException("Unauthorized: You can only view your own compost requests.");
        }

        return mapToRequestResponse(request);
    }

    @Override
    @Transactional
    public CompostRequestResponse cancelRequest(Long userId, Long requestId) {
        CompostRequest request = compostRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost request not found with ID: " + requestId));

        if (!request.getFarmer().getId().equals(userId)) {
            throw new UnauthorizedException("Unauthorized: You can only cancel your own compost requests.");
        }

        if (request.getRequestStatus() != CompostRequestStatus.PENDING) {
            throw new BadRequestException("Cannot cancel request: Only PENDING requests can be cancelled. Current status is " + request.getRequestStatus());
        }

        request.setRequestStatus(CompostRequestStatus.CANCELLED);
        CompostRequest updated = compostRequestRepository.save(request);
        return mapToRequestResponse(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompostAllocationResponse> getFarmerAllocations(Long userId) {
        return allocationRepository.findByCompostRequestFarmerIdOrderByAllocatedAtDesc(userId).stream()
                .map(this::mapToAllocationResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompostDistributionResponse> getFarmerDistributions(Long userId) {
        return distributionRepository.findByCompostAllocationCompostRequestFarmerIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToDistributionResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public FarmerDashboardResponse getFarmerDashboard(Long userId) {
        Optional<FarmerProfile> profileOpt = farmerProfileRepository.findByUserId(userId);
        long totalRequests = compostRequestRepository.countByFarmerId(userId);

        List<CompostRequest> userRequests = compostRequestRepository.findByFarmerIdOrderByRequestedAtDesc(userId);
        long pendingRequests = userRequests.stream().filter(r -> r.getRequestStatus() == CompostRequestStatus.PENDING).count();
        long approvedRequests = userRequests.stream().filter(r -> r.getRequestStatus() == CompostRequestStatus.APPROVED ||
                r.getRequestStatus() == CompostRequestStatus.ALLOCATED ||
                r.getRequestStatus() == CompostRequestStatus.PARTIALLY_ALLOCATED ||
                r.getRequestStatus() == CompostRequestStatus.DELIVERED ||
                r.getRequestStatus() == CompostRequestStatus.DISPATCHED).count();

        BigDecimal totalRequested = userRequests.stream()
                .map(CompostRequest::getRequestedQuantityKg)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalAllocated = allocationRepository.sumAllocatedKgByFarmerId(userId);
        BigDecimal totalDelivered = distributionRepository.sumDeliveredKgByFarmerId(userId);
        BigDecimal availableInventory = inventoryRepository.sumTotalAvailableQuantityKg();

        FarmerDashboardResponse res = new FarmerDashboardResponse();
        res.setHasProfile(profileOpt.isPresent());
        res.setProfile(profileOpt.map(this::mapToProfileResponse).orElse(null));
        res.setTotalRequests(totalRequests);
        res.setPendingRequests(pendingRequests);
        res.setApprovedRequests(approvedRequests);
        res.setTotalRequestedKg(totalRequested);
        res.setTotalAllocatedKg(totalAllocated != null ? totalAllocated : BigDecimal.ZERO);
        res.setTotalDeliveredKg(totalDelivered != null ? totalDelivered : BigDecimal.ZERO);
        res.setAvailableCompostStockKg(availableInventory != null ? availableInventory : BigDecimal.ZERO);

        return res;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompostInventoryResponse> getAvailableInventory() {
        // Return only inventories from completed quality-approved batches
        List<CompostInventory> list = inventoryRepository.findAllByOrderByLastUpdatedAtDesc();
        return list.stream()
                .filter(inv -> inv.getCompostBatch() != null &&
                        inv.getCompostBatch().getBatchStatus() == BatchStatus.COMPLETED &&
                        inv.getAvailableQuantityKg().compareTo(BigDecimal.ZERO) > 0)
                .map(this::mapToInventoryResponse)
                .collect(Collectors.toList());
    }

    private FarmerProfileResponse mapToProfileResponse(FarmerProfile p) {
        FarmerProfileResponse r = new FarmerProfileResponse();
        r.setId(p.getId());
        r.setUserId(p.getUser().getId());
        r.setFarmerName(p.getUser().getFullName());
        r.setFarmerEmail(p.getUser().getEmail());
        r.setFarmerPhone(p.getUser().getPhone());
        r.setFarmName(p.getFarmName());
        r.setVillage(p.getVillage());
        r.setFarmAddress(p.getFarmAddress());
        r.setFarmSizeAcres(p.getFarmSizeAcres());
        r.setSoilType(p.getSoilType());
        r.setSoilTypeDisplay(p.getSoilType() != null ? p.getSoilType().getDisplayName() : null);
        r.setPrimaryCrop(p.getPrimaryCrop());
        r.setSecondaryCrop(p.getSecondaryCrop());
        r.setIrrigationType(p.getIrrigationType());
        r.setIrrigationTypeDisplay(p.getIrrigationType() != null ? p.getIrrigationType().getDisplayName() : null);
        r.setCreatedAt(p.getCreatedAt());
        r.setUpdatedAt(p.getUpdatedAt());
        return r;
    }

    private CompostRequestResponse mapToRequestResponse(CompostRequest req) {
        CompostRequestResponse r = new CompostRequestResponse();
        r.setId(req.getId());
        r.setFarmerId(req.getFarmer().getId());
        r.setFarmerName(req.getFarmer().getFullName());
        r.setFarmerEmail(req.getFarmer().getEmail());
        r.setFarmerPhone(req.getFarmer().getPhone());
        r.setRequestedQuantityKg(req.getRequestedQuantityKg());
        r.setCropType(req.getCropType());
        r.setSoilType(req.getSoilType());
        r.setSoilTypeDisplay(req.getSoilType() != null ? req.getSoilType().getDisplayName() : null);
        r.setFarmSizeAcres(req.getFarmSizeAcres());
        r.setVillage(req.getVillage());
        r.setDeliveryAddress(req.getDeliveryAddress());
        r.setPreferredDeliveryDate(req.getPreferredDeliveryDate());
        r.setAdditionalNotes(req.getAdditionalNotes());
        r.setRequestStatus(req.getRequestStatus());
        r.setRequestStatusDisplay(req.getRequestStatus() != null ? req.getRequestStatus().getDisplayName() : null);
        r.setRejectionReason(req.getRejectionReason());
        r.setAllocatedQuantityKg(req.getAllocatedQuantityKg());
        r.setUnfulfilledQuantityKg(req.getUnfulfilledQuantityKg());
        r.setRequestedAt(req.getRequestedAt());
        r.setUpdatedAt(req.getUpdatedAt());
        return r;
    }

    private CompostAllocationResponse mapToAllocationResponse(CompostAllocation a) {
        CompostAllocationResponse r = new CompostAllocationResponse();
        r.setId(a.getId());
        r.setRequestId(a.getCompostRequest().getId());
        r.setFarmerId(a.getCompostRequest().getFarmer().getId());
        r.setFarmerName(a.getCompostRequest().getFarmer().getFullName());
        r.setFarmerVillage(a.getCompostRequest().getVillage());
        r.setCropType(a.getCompostRequest().getCropType());
        r.setInventoryId(a.getCompostInventory().getId());
        r.setFacilityId(a.getCompostInventory().getFacility().getId());
        r.setFacilityName(a.getCompostInventory().getFacility().getFacilityName());
        r.setBatchId(a.getCompostInventory().getCompostBatch().getId());
        r.setBatchCode(a.getCompostInventory().getCompostBatch().getBatchCode());

        Optional<CompostQualityInspection> insp = inspectionRepository
                .findFirstByCompostBatchIdAndInspectionResultOrderByInspectionDateDesc(
                        a.getCompostInventory().getCompostBatch().getId(), InspectionResult.APPROVED);
        r.setCertificateCode(insp.map(CompostQualityInspection::getCertificateCode).orElse(null));
        r.setQualityScore(insp.map(CompostQualityInspection::getQualityScore).orElse(null));

        r.setAllocatedQuantityKg(a.getAllocatedQuantityKg());
        r.setSuitabilityScore(a.getSuitabilityScore());
        r.setAllocationExplanation(a.getAllocationExplanation());
        r.setAllocatedByName(a.getAllocatedBy() != null ? a.getAllocatedBy().getFullName() : null);
        r.setAllocatedAt(a.getAllocatedAt());
        r.setAllocationStatus(a.getAllocationStatus());
        r.setAllocationStatusDisplay(a.getAllocationStatus() != null ? a.getAllocationStatus().getDisplayName() : null);
        r.setCreatedAt(a.getCreatedAt());
        return r;
    }

    private CompostDistributionResponse mapToDistributionResponse(CompostDistribution d) {
        CompostDistributionResponse r = new CompostDistributionResponse();
        r.setId(d.getId());
        r.setAllocationId(d.getCompostAllocation().getId());
        r.setRequestId(d.getCompostAllocation().getCompostRequest().getId());
        r.setFarmerId(d.getCompostAllocation().getCompostRequest().getFarmer().getId());
        r.setFarmerName(d.getCompostAllocation().getCompostRequest().getFarmer().getFullName());
        r.setFacilityName(d.getCompostAllocation().getCompostInventory().getFacility().getFacilityName());
        r.setBatchCode(d.getCompostAllocation().getCompostInventory().getCompostBatch().getBatchCode());
        r.setDispatchedQuantityKg(d.getDispatchedQuantityKg());
        r.setDeliveredQuantityKg(d.getDeliveredQuantityKg());
        r.setDispatchedAt(d.getDispatchedAt());
        r.setDeliveredAt(d.getDeliveredAt());
        r.setDeliveryAddress(d.getDeliveryAddress());
        r.setDeliveryStatus(d.getDeliveryStatus());
        r.setDeliveryStatusDisplay(d.getDeliveryStatus() != null ? d.getDeliveryStatus().getDisplayName() : null);
        r.setDeliveryRemarks(d.getDeliveryRemarks());
        r.setHandledByName(d.getHandledBy() != null ? d.getHandledBy().getFullName() : null);
        r.setCreatedAt(d.getCreatedAt());
        return r;
    }

    private CompostInventoryResponse mapToInventoryResponse(CompostInventory inv) {
        Optional<CompostQualityInspection> approvedInspection = inspectionRepository
                .findFirstByCompostBatchIdAndInspectionResultOrderByInspectionDateDesc(
                        inv.getCompostBatch().getId(), InspectionResult.APPROVED);

        CompostInventoryResponse res = new CompostInventoryResponse();
        res.setId(inv.getId());
        res.setFacilityId(inv.getFacility().getId());
        res.setFacilityName(inv.getFacility().getFacilityName());
        res.setFacilityCode(inv.getFacility().getFacilityCode());
        res.setBatchId(inv.getCompostBatch().getId());
        res.setBatchCode(inv.getCompostBatch().getBatchCode());
        res.setCertificateCode(approvedInspection.map(CompostQualityInspection::getCertificateCode).orElse(null));
        res.setQualityScore(approvedInspection.map(CompostQualityInspection::getQualityScore).orElse(null));
        res.setTotalProducedKg(inv.getTotalProducedKg());
        res.setAvailableQuantityKg(inv.getAvailableQuantityKg());
        res.setReservedQuantityKg(inv.getReservedQuantityKg());
        res.setDistributedQuantityKg(inv.getDistributedQuantityKg());
        res.setLastUpdatedAt(inv.getLastUpdatedAt());
        res.setCreatedAt(inv.getCreatedAt());
        return res;
    }
}
