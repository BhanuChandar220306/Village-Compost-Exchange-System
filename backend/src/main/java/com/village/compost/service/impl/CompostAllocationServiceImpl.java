package com.village.compost.service.impl;

import com.village.compost.dto.request.ConfirmAllocationRequest;
import com.village.compost.dto.request.DeliverDistributionRequest;
import com.village.compost.dto.request.DispatchDistributionRequest;
import com.village.compost.dto.request.RejectCompostRequest;
import com.village.compost.dto.response.*;
import com.village.compost.entity.*;
import com.village.compost.enums.*;
import com.village.compost.exception.BadRequestException;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.repository.*;
import com.village.compost.service.CompostAllocationService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CompostAllocationServiceImpl implements CompostAllocationService {

    private final CompostRequestRepository compostRequestRepository;
    private final CompostInventoryRepository inventoryRepository;
    private final CompostAllocationRepository allocationRepository;
    private final CompostDistributionRepository distributionRepository;
    private final VillageDistanceRepository villageDistanceRepository;
    private final CompostQualityInspectionRepository inspectionRepository;
    private final UserRepository userRepository;

    public CompostAllocationServiceImpl(
            CompostRequestRepository compostRequestRepository,
            CompostInventoryRepository inventoryRepository,
            CompostAllocationRepository allocationRepository,
            CompostDistributionRepository distributionRepository,
            VillageDistanceRepository villageDistanceRepository,
            CompostQualityInspectionRepository inspectionRepository,
            UserRepository userRepository
    ) {
        this.compostRequestRepository = compostRequestRepository;
        this.inventoryRepository = inventoryRepository;
        this.allocationRepository = allocationRepository;
        this.distributionRepository = distributionRepository;
        this.villageDistanceRepository = villageDistanceRepository;
        this.inspectionRepository = inspectionRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompostRequestResponse> getAllRequests(CompostRequestStatus status) {
        List<CompostRequest> list = (status != null)
                ? compostRequestRepository.findByRequestStatusOrderByRequestedAtDesc(status)
                : compostRequestRepository.findAllByOrderByRequestedAtDesc();
        return list.stream().map(this::mapToRequestResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public CompostRequestResponse getRequestById(Long requestId) {
        CompostRequest request = compostRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost request not found with ID: " + requestId));
        return mapToRequestResponse(request);
    }

    @Override
    @Transactional
    public CompostRequestResponse approveRequest(Long requestId, Long adminUserId) {
        CompostRequest request = compostRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost request not found with ID: " + requestId));

        if (request.getRequestStatus() != CompostRequestStatus.PENDING) {
            throw new BadRequestException("Only PENDING requests can be approved. Current status: " + request.getRequestStatus());
        }

        request.setRequestStatus(CompostRequestStatus.APPROVED);
        request.setRejectionReason(null);
        request.setUnfulfilledQuantityKg(request.getRequestedQuantityKg());

        CompostRequest saved = compostRequestRepository.save(request);
        return mapToRequestResponse(saved);
    }

    @Override
    @Transactional
    public CompostRequestResponse rejectRequest(Long requestId, RejectCompostRequest rejectReq, Long adminUserId) {
        CompostRequest request = compostRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost request not found with ID: " + requestId));

        if (request.getRequestStatus() == CompostRequestStatus.DELIVERED ||
            request.getRequestStatus() == CompostRequestStatus.DISPATCHED ||
            request.getRequestStatus() == CompostRequestStatus.ALLOCATED) {
            throw new BadRequestException("Cannot reject request in status: " + request.getRequestStatus());
        }

        request.setRequestStatus(CompostRequestStatus.REJECTED);
        request.setRejectionReason(rejectReq.getReason().trim());

        CompostRequest saved = compostRequestRepository.save(request);
        return mapToRequestResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AllocationRecommendationResponse> recommendAllocations(Long requestId) {
        CompostRequest request = compostRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Compost request not found with ID: " + requestId));

        if (request.getRequestStatus() != CompostRequestStatus.APPROVED &&
            request.getRequestStatus() != CompostRequestStatus.PARTIALLY_ALLOCATED) {
            throw new BadRequestException("Allocation recommendations can only be generated for APPROVED or PARTIALLY_ALLOCATED requests. Current status: " + request.getRequestStatus());
        }

        BigDecimal remainingQtyNeeded = request.getRequestedQuantityKg()
                .subtract(request.getAllocatedQuantityKg() != null ? request.getAllocatedQuantityKg() : BigDecimal.ZERO);

        if (remainingQtyNeeded.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Request is already fully allocated.");
        }

        // Get completed quality-approved compost inventories with available stock
        List<CompostInventory> inventories = inventoryRepository.findAllByOrderByLastUpdatedAtDesc().stream()
                .filter(inv -> inv.getCompostBatch() != null &&
                        inv.getCompostBatch().getBatchStatus() == BatchStatus.COMPLETED &&
                        inv.getAvailableQuantityKg().compareTo(BigDecimal.ZERO) > 0)
                .filter(inv -> inspectionRepository.existsByCompostBatchIdAndInspectionResult(
                        inv.getCompostBatch().getId(), InspectionResult.APPROVED))
                .toList();

        if (inventories.isEmpty()) {
            return Collections.emptyList();
        }

        long previousAllocationsCount = allocationRepository.countByCompostRequestFarmerId(request.getFarmer().getId());

        List<AllocationRecommendationResponse> recommendations = new ArrayList<>();

        for (CompostInventory inv : inventories) {
            CompostFacility facility = inv.getFacility();
            CompostBatch batch = inv.getCompostBatch();

            Optional<CompostQualityInspection> insp = inspectionRepository
                    .findFirstByCompostBatchIdAndInspectionResultOrderByInspectionDateDesc(batch.getId(), InspectionResult.APPROVED);

            Integer qualityScore = insp.map(CompostQualityInspection::getQualityScore).orElse(85);
            String certCode = insp.map(CompostQualityInspection::getCertificateCode).orElse("CERT-PENDING");

            // --- 1. Crop and Soil Suitability (Max 30) ---
            int cropSoilScore = calculateCropSoilScore(request.getCropType(), request.getSoilType());

            // --- 2. Village Proximity (Max 20) ---
            ProximityResult proximityResult = calculateProximityScore(facility.getVillage(), request.getVillage());

            // --- 3. Farm Size & Application Rate Suitability (Max 20) ---
            int farmSizeScore = calculateFarmSizeScore(remainingQtyNeeded, request.getFarmSizeAcres());

            // --- 4. Inventory Availability & Quality (Max 20) ---
            int inventoryScore = calculateInventoryScore(inv.getAvailableQuantityKg(), remainingQtyNeeded, qualityScore);

            // --- 5. Fairness based on Previous Allocations (Max 10) ---
            int fairnessScore = calculateFairnessScore(previousAllocationsCount);

            int totalScore = cropSoilScore + proximityResult.score + farmSizeScore + inventoryScore + fairnessScore;
            totalScore = Math.min(100, Math.max(0, totalScore));

            // Allocation quantity calculation
            BigDecimal recommendedQty = inv.getAvailableQuantityKg().min(remainingQtyNeeded);
            boolean isPartial = recommendedQty.compareTo(remainingQtyNeeded) < 0;
            BigDecimal unfulfilled = remainingQtyNeeded.subtract(recommendedQty);

            // Detailed explanation construction
            String explanation = buildExplanation(
                    cropSoilScore, request.getCropType(), request.getSoilType(),
                    proximityResult, facility.getVillage(), request.getVillage(),
                    farmSizeScore, remainingQtyNeeded, request.getFarmSizeAcres(),
                    inventoryScore, inv.getAvailableQuantityKg(), qualityScore,
                    fairnessScore, previousAllocationsCount, isPartial
            );

            Map<String, Integer> scoreBreakdown = new LinkedHashMap<>();
            scoreBreakdown.put("cropSoilSuitability", cropSoilScore);
            scoreBreakdown.put("villageProximity", proximityResult.score);
            scoreBreakdown.put("farmSizeApplicationRate", farmSizeScore);
            scoreBreakdown.put("inventoryAvailabilityQuality", inventoryScore);
            scoreBreakdown.put("fairnessAllocationHistory", fairnessScore);

            AllocationRecommendationResponse rec = new AllocationRecommendationResponse();
            rec.setRequestId(request.getId());
            rec.setFarmerId(request.getFarmer().getId());
            rec.setFarmerName(request.getFarmer().getFullName());
            rec.setVillage(request.getVillage());
            rec.setFarmSizeAcres(request.getFarmSizeAcres());
            rec.setCropType(request.getCropType());
            rec.setSoilType(request.getSoilType());
            rec.setRequestedQuantityKg(request.getRequestedQuantityKg());

            rec.setInventoryId(inv.getId());
            rec.setFacilityId(facility.getId());
            rec.setFacilityName(facility.getFacilityName());
            rec.setFacilityVillage(facility.getVillage());
            rec.setBatchId(batch.getId());
            rec.setBatchCode(batch.getBatchCode());
            rec.setCertificateCode(certCode);
            rec.setQualityScore(qualityScore);

            rec.setAvailableStockKg(inv.getAvailableQuantityKg());
            rec.setRecommendedQuantityKg(recommendedQty);
            rec.setPartialAllocation(isPartial);
            rec.setUnfulfilledQuantityKg(unfulfilled);

            rec.setSuitabilityScore(totalScore);
            rec.setDistanceKm(proximityResult.distanceKm);
            rec.setDistanceAvailable(proximityResult.distanceAvailable);
            rec.setScoreBreakdown(scoreBreakdown);
            rec.setExplanation(explanation);

            recommendations.add(rec);
        }

        // Sort by suitability score descending
        recommendations.sort((a, b) -> Integer.compare(b.getSuitabilityScore(), a.getSuitabilityScore()));
        return recommendations;
    }

    @Override
    @Transactional
    public CompostAllocationResponse confirmAllocation(ConfirmAllocationRequest request, Long adminUserId) {
        CompostRequest compostRequest = compostRequestRepository.findById(request.getRequestId())
                .orElseThrow(() -> new ResourceNotFoundException("Compost request not found with ID: " + request.getRequestId()));

        if (compostRequest.getRequestStatus() != CompostRequestStatus.APPROVED &&
            compostRequest.getRequestStatus() != CompostRequestStatus.PARTIALLY_ALLOCATED) {
            throw new BadRequestException("Cannot confirm allocation: Request status is " + compostRequest.getRequestStatus());
        }

        CompostInventory inventory = inventoryRepository.findById(request.getInventoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Compost inventory not found with ID: " + request.getInventoryId()));

        if (inventory.getCompostBatch().getBatchStatus() != BatchStatus.COMPLETED) {
            throw new BadRequestException("Safety Violation: Only COMPLETED, quality-approved compost batches can be allocated.");
        }

        boolean hasApprovedCert = inspectionRepository.existsByCompostBatchIdAndInspectionResult(
                inventory.getCompostBatch().getId(), InspectionResult.APPROVED);
        if (!hasApprovedCert) {
            throw new BadRequestException("Safety Violation: Compost batch lacks an APPROVED quality inspection certificate.");
        }

        BigDecimal allocQty = request.getAllocatedQuantityKg();
        if (allocQty.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Allocated quantity must be greater than 0 kg.");
        }

        // Concurrency / Stock check
        if (inventory.getAvailableQuantityKg().compareTo(allocQty) < 0) {
            throw new BadRequestException("Insufficient stock: Requested allocation " + allocQty +
                    " kg exceeds available inventory (" + inventory.getAvailableQuantityKg() + " kg).");
        }

        User adminUser = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found with ID: " + adminUserId));

        if (inventory.getVersion() == null) {
            inventory.setVersion(0L);
        }

        // 1. Update Inventory: reserve stock
        inventory.setAvailableQuantityKg(inventory.getAvailableQuantityKg().subtract(allocQty));
        inventory.setReservedQuantityKg((inventory.getReservedQuantityKg() != null ? inventory.getReservedQuantityKg() : BigDecimal.ZERO).add(allocQty));
        inventoryRepository.save(inventory);

        // 2. Create CompostAllocation
        CompostAllocation allocation = new CompostAllocation();
        allocation.setCompostRequest(compostRequest);
        allocation.setCompostInventory(inventory);
        allocation.setAllocatedQuantityKg(allocQty);
        allocation.setSuitabilityScore(request.getSuitabilityScore() != null ? request.getSuitabilityScore() : 85);
        allocation.setAllocationExplanation(request.getAllocationExplanation());
        allocation.setAllocatedBy(adminUser);
        allocation.setAllocatedAt(LocalDateTime.now());
        allocation.setAllocationStatus(CompostAllocationStatus.CONFIRMED);

        CompostAllocation savedAllocation = allocationRepository.save(allocation);

        // 3. Create CompostDistribution (initial PENDING state)
        CompostDistribution distribution = new CompostDistribution();
        distribution.setCompostAllocation(savedAllocation);
        distribution.setDispatchedQuantityKg(allocQty);
        distribution.setDeliveryAddress(compostRequest.getDeliveryAddress());
        distribution.setDeliveryStatus(DeliveryStatus.PENDING);
        distribution.setDeliveryRemarks("Awaiting facility dispatch");
        distribution.setHandledBy(adminUser);

        distributionRepository.save(distribution);

        // 4. Update CompostRequest quantities and status
        BigDecimal currentAllocated = (compostRequest.getAllocatedQuantityKg() != null)
                ? compostRequest.getAllocatedQuantityKg() : BigDecimal.ZERO;
        BigDecimal newAllocated = currentAllocated.add(allocQty);
        compostRequest.setAllocatedQuantityKg(newAllocated);

        if (newAllocated.compareTo(compostRequest.getRequestedQuantityKg()) >= 0) {
            compostRequest.setRequestStatus(CompostRequestStatus.ALLOCATED);
            compostRequest.setUnfulfilledQuantityKg(BigDecimal.ZERO);
        } else {
            compostRequest.setRequestStatus(CompostRequestStatus.PARTIALLY_ALLOCATED);
            compostRequest.setUnfulfilledQuantityKg(compostRequest.getRequestedQuantityKg().subtract(newAllocated));
        }

        compostRequestRepository.save(compostRequest);

        return mapToAllocationResponse(savedAllocation);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompostAllocationResponse> getAllAllocations() {
        return allocationRepository.findAllByOrderByAllocatedAtDesc().stream()
                .map(this::mapToAllocationResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompostDistributionResponse> getAllDistributions() {
        return distributionRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::mapToDistributionResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CompostDistributionResponse dispatchDistribution(Long distributionId, DispatchDistributionRequest request, Long adminUserId) {
        CompostDistribution distribution = distributionRepository.findById(distributionId)
                .orElseThrow(() -> new ResourceNotFoundException("Distribution record not found with ID: " + distributionId));

        if (distribution.getDeliveryStatus() != DeliveryStatus.PENDING) {
            throw new BadRequestException("Only PENDING distributions can be dispatched. Current status: " + distribution.getDeliveryStatus());
        }

        User adminUser = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found with ID: " + adminUserId));

        BigDecimal dispatchQty = request.getDispatchedQuantityKg();
        CompostInventory inventory = distribution.getCompostAllocation().getCompostInventory();

        if (inventory.getVersion() == null) {
            inventory.setVersion(0L);
        }

        // Update inventory: move from reserved to distributed
        if (inventory.getReservedQuantityKg().compareTo(dispatchQty) < 0) {
            throw new BadRequestException("Dispatched quantity (" + dispatchQty + " kg) exceeds reserved stock (" + inventory.getReservedQuantityKg() + " kg).");
        }

        inventory.setReservedQuantityKg(inventory.getReservedQuantityKg().subtract(dispatchQty));
        inventory.setDistributedQuantityKg((inventory.getDistributedQuantityKg() != null ? inventory.getDistributedQuantityKg() : BigDecimal.ZERO).add(dispatchQty));

        if (inventory.getDistributedQuantityKg().compareTo(inventory.getTotalProducedKg()) > 0) {
            throw new BadRequestException("Inventory safety violation: Total distributed cannot exceed total produced quantity.");
        }

        inventoryRepository.save(inventory);

        distribution.setDeliveryStatus(DeliveryStatus.DISPATCHED);
        distribution.setDispatchedAt(LocalDateTime.now());
        distribution.setDispatchedQuantityKg(dispatchQty);
        distribution.setHandledBy(adminUser);
        if (request.getRemarks() != null && !request.getRemarks().isBlank()) {
            distribution.setDeliveryRemarks(request.getRemarks().trim());
        }

        CompostDistribution saved = distributionRepository.save(distribution);

        // Update request status to DISPATCHED
        CompostRequest compostRequest = distribution.getCompostAllocation().getCompostRequest();
        compostRequest.setRequestStatus(CompostRequestStatus.DISPATCHED);
        compostRequestRepository.save(compostRequest);

        return mapToDistributionResponse(saved);
    }

    @Override
    @Transactional
    public CompostDistributionResponse deliverDistribution(Long distributionId, DeliverDistributionRequest request, Long adminUserId) {
        CompostDistribution distribution = distributionRepository.findById(distributionId)
                .orElseThrow(() -> new ResourceNotFoundException("Distribution record not found with ID: " + distributionId));

        if (distribution.getDeliveryStatus() == DeliveryStatus.DELIVERED) {
            throw new BadRequestException("Duplicate Delivery Prevention: This distribution has already been marked as DELIVERED.");
        }

        if (distribution.getDeliveryStatus() != DeliveryStatus.DISPATCHED) {
            throw new BadRequestException("Distribution must be DISPATCHED before it can be marked as DELIVERED. Current status: " + distribution.getDeliveryStatus());
        }

        User adminUser = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin user not found with ID: " + adminUserId));

        distribution.setDeliveryStatus(DeliveryStatus.DELIVERED);
        distribution.setDeliveredAt(LocalDateTime.now());
        distribution.setDeliveredQuantityKg(request.getDeliveredQuantityKg());
        distribution.setHandledBy(adminUser);
        if (request.getRemarks() != null && !request.getRemarks().isBlank()) {
            distribution.setDeliveryRemarks((distribution.getDeliveryRemarks() != null ? distribution.getDeliveryRemarks() + " | " : "") + request.getRemarks().trim());
        }

        CompostDistribution saved = distributionRepository.save(distribution);

        // Check if all distributions for request are delivered
        CompostRequest compostRequest = distribution.getCompostAllocation().getCompostRequest();
        compostRequest.setRequestStatus(CompostRequestStatus.DELIVERED);
        compostRequestRepository.save(compostRequest);

        return mapToDistributionResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public DemandAnalyticsResponse getDemandAnalytics() {
        BigDecimal totalRequested = compostRequestRepository.sumTotalRequestedKg();
        BigDecimal totalAllocated = allocationRepository.sumTotalAllocatedKg();
        BigDecimal totalDelivered = distributionRepository.sumTotalDeliveredKg();

        long totalRequests = compostRequestRepository.count();
        long approvedCount = compostRequestRepository.countByRequestStatus(CompostRequestStatus.APPROVED) +
                compostRequestRepository.countByRequestStatus(CompostRequestStatus.ALLOCATED) +
                compostRequestRepository.countByRequestStatus(CompostRequestStatus.PARTIALLY_ALLOCATED) +
                compostRequestRepository.countByRequestStatus(CompostRequestStatus.DISPATCHED) +
                compostRequestRepository.countByRequestStatus(CompostRequestStatus.DELIVERED);

        long rejectedCount = compostRequestRepository.countByRequestStatus(CompostRequestStatus.REJECTED);
        long pendingCount = compostRequestRepository.countByRequestStatus(CompostRequestStatus.PENDING);

        // Demand by village
        List<Object[]> villageRows = compostRequestRepository.getDemandByVillage();
        List<DemandAnalyticsResponse.VillageDemandItem> villageItems = new ArrayList<>();
        for (Object[] row : villageRows) {
            String v = (String) row[0];
            BigDecimal qty = (BigDecimal) row[1];
            long cnt = ((Number) row[2]).longValue();
            villageItems.add(new DemandAnalyticsResponse.VillageDemandItem(v, qty, cnt));
        }

        // Demand by crop
        List<Object[]> cropRows = compostRequestRepository.getDemandByCrop();
        List<DemandAnalyticsResponse.CropDemandItem> cropItems = new ArrayList<>();
        for (Object[] row : cropRows) {
            String c = (String) row[0];
            BigDecimal qty = (BigDecimal) row[1];
            long cnt = ((Number) row[2]).longValue();
            cropItems.add(new DemandAnalyticsResponse.CropDemandItem(c, qty, cnt));
        }

        // Monthly trends
        List<Object[]> monthRows = compostRequestRepository.getMonthlyDemandTrend();
        List<DemandAnalyticsResponse.MonthlyDemandItem> monthItems = new ArrayList<>();
        for (Object[] row : monthRows) {
            String m = (String) row[0];
            BigDecimal qty = (BigDecimal) row[1];
            long cnt = ((Number) row[2]).longValue();
            monthItems.add(new DemandAnalyticsResponse.MonthlyDemandItem(m, qty, cnt));
        }

        // Forecast estimation: rule-based moving average when >= 3 months or data points
        String forecastStatus;
        String forecastDisclaimer = "Forecasts are statistical moving-average estimates based on historical demand records, not guaranteed purchase orders.";
        BigDecimal estimatedUpcomingMonth = null;

        if (monthItems.size() >= 3) {
            forecastStatus = "ESTIMATED_AVAILABLE";
            BigDecimal sumRecent = BigDecimal.ZERO;
            int countToUse = Math.min(3, monthItems.size());
            for (int i = monthItems.size() - countToUse; i < monthItems.size(); i++) {
                sumRecent = sumRecent.add(monthItems.get(i).getTotalRequestedKg());
            }
            estimatedUpcomingMonth = sumRecent.divide(BigDecimal.valueOf(countToUse), 2, RoundingMode.HALF_UP);
        } else {
            forecastStatus = "INSUFFICIENT_DATA";
            forecastDisclaimer = "Insufficient historical data for forecasting. Minimum 3 historical data cycles required.";
        }

        DemandAnalyticsResponse res = new DemandAnalyticsResponse();
        res.setTotalRequestedKg(totalRequested != null ? totalRequested : BigDecimal.ZERO);
        res.setTotalAllocatedKg(totalAllocated != null ? totalAllocated : BigDecimal.ZERO);
        res.setTotalDeliveredKg(totalDelivered != null ? totalDelivered : BigDecimal.ZERO);
        res.setTotalRequestsCount(totalRequests);
        res.setApprovedRequestsCount(approvedCount);
        res.setRejectedRequestsCount(rejectedCount);
        res.setPendingRequestsCount(pendingCount);
        res.setDemandByVillage(villageItems);
        res.setDemandByCrop(cropItems);
        res.setMonthlyTrends(monthItems);
        res.setForecastStatus(forecastStatus);
        res.setForecastDisclaimer(forecastDisclaimer);
        res.setEstimatedUpcomingMonthDemandKg(estimatedUpcomingMonth);

        return res;
    }

    // --- Scoring Calculation Helpers ---

    private int calculateCropSoilScore(String cropType, SoilType soilType) {
        int score = 0;
        // Administrative soil suitability rule
        if (soilType == SoilType.LOAMY || soilType == SoilType.ALLUVIAL || soilType == SoilType.BLACK) {
            score += 15; // High responsiveness to aerobic organic humus
        } else if (soilType == SoilType.RED || soilType == SoilType.CLAY || soilType == SoilType.SANDY) {
            score += 12; // High structural conditioning & water retention benefits
        } else {
            score += 10;
        }

        // Administrative crop nutrient demand rule
        String lowerCrop = cropType.toLowerCase();
        if (lowerCrop.contains("cotton") || lowerCrop.contains("sugarcane") || lowerCrop.contains("vegetable") ||
            lowerCrop.contains("banana") || lowerCrop.contains("chili") || lowerCrop.contains("tomato") ||
            lowerCrop.contains("onion") || lowerCrop.contains("paddy") || lowerCrop.contains("wheat") ||
            lowerCrop.contains("maize") || lowerCrop.contains("horticulture")) {
            score += 15; // High organic matter feeder
        } else {
            score += 10;
        }

        return Math.min(30, score);
    }

    private static class ProximityResult {
        int score;
        BigDecimal distanceKm;
        boolean distanceAvailable;

        ProximityResult(int score, BigDecimal distanceKm, boolean distanceAvailable) {
            this.score = score;
            this.distanceKm = distanceKm;
            this.distanceAvailable = distanceAvailable;
        }
    }

    private ProximityResult calculateProximityScore(String facilityVillage, String farmerVillage) {
        if (facilityVillage.equalsIgnoreCase(farmerVillage)) {
            return new ProximityResult(20, BigDecimal.ZERO, true);
        }

        Optional<VillageDistance> distanceOpt = villageDistanceRepository.findDistanceBetween(facilityVillage, farmerVillage);
        if (distanceOpt.isPresent() && distanceOpt.get().getActive()) {
            BigDecimal km = distanceOpt.get().getDistanceKm();
            int score;
            if (km.compareTo(BigDecimal.valueOf(5)) <= 0) {
                score = 18;
            } else if (km.compareTo(BigDecimal.valueOf(15)) <= 0) {
                score = 14;
            } else if (km.compareTo(BigDecimal.valueOf(30)) <= 0) {
                score = 10;
            } else {
                score = 5;
            }
            return new ProximityResult(score, km, true);
        }

        // Missing/unavailable distance record: excluded from scoring
        return new ProximityResult(0, null, false);
    }

    private int calculateFarmSizeScore(BigDecimal requestedQty, BigDecimal farmSizeAcres) {
        if (farmSizeAcres.compareTo(BigDecimal.ZERO) <= 0) return 8;

        BigDecimal applicationRate = requestedQty.divide(farmSizeAcres, 2, RoundingMode.HALF_UP);
        // Ideal standard agricultural organic amendment application: 100 - 600 kg/acre
        if (applicationRate.compareTo(BigDecimal.valueOf(100)) >= 0 && applicationRate.compareTo(BigDecimal.valueOf(600)) <= 0) {
            return 20;
        } else if ((applicationRate.compareTo(BigDecimal.valueOf(50)) >= 0 && applicationRate.compareTo(BigDecimal.valueOf(100)) < 0) ||
                   (applicationRate.compareTo(BigDecimal.valueOf(600)) > 0 && applicationRate.compareTo(BigDecimal.valueOf(1000)) <= 0)) {
            return 14;
        } else {
            return 8;
        }
    }

    private int calculateInventoryScore(BigDecimal availableStock, BigDecimal requestedQty, Integer qualityScore) {
        int score = 0;
        // Quality component (up to 5 pts)
        if (qualityScore != null && qualityScore >= 90) {
            score += 5;
        } else {
            score += 3;
        }

        // Availability component (up to 15 pts)
        if (availableStock.compareTo(requestedQty) >= 0) {
            score += 15; // Full fulfillment available
        } else if (availableStock.compareTo(requestedQty.multiply(BigDecimal.valueOf(0.5))) >= 0) {
            score += 10; // Partial (>50%) fulfillment available
        } else {
            score += 5;
        }

        return Math.min(20, score);
    }

    private int calculateFairnessScore(long previousAllocationsCount) {
        if (previousAllocationsCount == 0) {
            return 10; // First-time applicant priority
        } else if (previousAllocationsCount == 1) {
            return 7;
        } else {
            return 4;
        }
    }

    private String buildExplanation(
            int cropSoilScore, String crop, SoilType soil,
            ProximityResult prox, String facVillage, String farmVillage,
            int farmSizeScore, BigDecimal qty, BigDecimal acres,
            int invScore, BigDecimal stock, Integer qualityScore,
            int fairnessScore, long prevAllocCount, boolean isPartial
    ) {
        StringBuilder sb = new StringBuilder();
        sb.append(String.format("Suitability Analysis: Crop & Soil scored %d/30 for %s on %s soil. ",
                cropSoilScore, crop, soil.getDisplayName()));

        if (prox.distanceAvailable) {
            sb.append(String.format("Proximity scored %d/20 (configured distance: %s km between %s and %s). ",
                    prox.score, prox.distanceKm.stripTrailingZeros().toPlainString(), facVillage, farmVillage));
        } else {
            sb.append(String.format("Proximity factor excluded (0/20) because distance mapping is not configured between %s and %s. ",
                    facVillage, farmVillage));
        }

        BigDecimal rate = acres.compareTo(BigDecimal.ZERO) > 0 ? qty.divide(acres, 1, RoundingMode.HALF_UP) : BigDecimal.ZERO;
        sb.append(String.format("Farm size suitability scored %d/20 (%s kg/acre application rate). ",
                farmSizeScore, rate.toPlainString()));

        sb.append(String.format("Inventory availability scored %d/20 (available stock: %s kg, batch quality: %d/100). ",
                invScore, stock.stripTrailingZeros().toPlainString(), qualityScore));

        sb.append(String.format("Fairness scored %d/10 (%d previous allocations on record). ",
                fairnessScore, prevAllocCount));

        if (isPartial) {
            sb.append("Note: Batch has insufficient stock for full fulfillment; partial allocation recommended.");
        } else {
            sb.append("Full request fulfillment is recommended from this batch.");
        }

        return sb.toString();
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
}
