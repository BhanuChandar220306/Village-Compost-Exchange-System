package com.village.compost.controller;

import com.village.compost.dto.request.*;
import com.village.compost.dto.response.*;
import com.village.compost.enums.CompostRequestStatus;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.repository.UserRepository;
import com.village.compost.security.UserPrincipal;
import com.village.compost.service.CompostAllocationService;
import com.village.compost.service.VillageDistanceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAllocationController {

    private final CompostAllocationService allocationService;
    private final VillageDistanceService villageDistanceService;
    private final UserRepository userRepository;

    public AdminAllocationController(
            CompostAllocationService allocationService,
            VillageDistanceService villageDistanceService,
            UserRepository userRepository
    ) {
        this.allocationService = allocationService;
        this.villageDistanceService = villageDistanceService;
        this.userRepository = userRepository;
    }

    private Long getUserId(Authentication authentication) {
        if (authentication.getPrincipal() instanceof UserPrincipal principal) {
            return principal.getId();
        }
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + authentication.getName()))
                .getId();
    }

    // 1. Farmer Compost Requests Review
    @GetMapping("/compost-requests")
    public ResponseEntity<ApiResponse<List<CompostRequestResponse>>> getAllRequests(
            @RequestParam(required = false) CompostRequestStatus status
    ) {
        List<CompostRequestResponse> list = allocationService.getAllRequests(status);
        return ResponseEntity.ok(ApiResponse.ok("Compost requests retrieved successfully", list));
    }

    @GetMapping("/compost-requests/{id}")
    public ResponseEntity<ApiResponse<CompostRequestResponse>> getRequestById(@PathVariable Long id) {
        CompostRequestResponse response = allocationService.getRequestById(id);
        return ResponseEntity.ok(ApiResponse.ok("Compost request retrieved successfully", response));
    }

    @PatchMapping("/compost-requests/{id}/approve")
    public ResponseEntity<ApiResponse<CompostRequestResponse>> approveRequest(
            Authentication authentication,
            @PathVariable Long id
    ) {
        CompostRequestResponse response = allocationService.approveRequest(id, getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Compost request approved for intelligent allocation", response));
    }

    @PatchMapping("/compost-requests/{id}/reject")
    public ResponseEntity<ApiResponse<CompostRequestResponse>> rejectRequest(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody RejectCompostRequest request
    ) {
        CompostRequestResponse response = allocationService.rejectRequest(id, request, getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Compost request rejected", response));
    }

    // 2. Intelligent Allocation Engine Recommendations
    @PostMapping("/allocations/recommend")
    public ResponseEntity<ApiResponse<List<AllocationRecommendationResponse>>> recommendAllocationsPost(
            @RequestParam Long requestId
    ) {
        List<AllocationRecommendationResponse> list = allocationService.recommendAllocations(requestId);
        return ResponseEntity.ok(ApiResponse.ok("Allocation recommendations generated successfully", list));
    }

    @GetMapping("/allocations/recommend/{requestId}")
    public ResponseEntity<ApiResponse<List<AllocationRecommendationResponse>>> recommendAllocationsGet(
            @PathVariable Long requestId
    ) {
        List<AllocationRecommendationResponse> list = allocationService.recommendAllocations(requestId);
        return ResponseEntity.ok(ApiResponse.ok("Allocation recommendations generated successfully", list));
    }

    @PostMapping("/allocations/confirm")
    public ResponseEntity<ApiResponse<CompostAllocationResponse>> confirmAllocation(
            Authentication authentication,
            @Valid @RequestBody ConfirmAllocationRequest request
    ) {
        CompostAllocationResponse response = allocationService.confirmAllocation(request, getUserId(authentication));
        return new ResponseEntity<>(ApiResponse.ok("Compost allocation confirmed and stock reserved", response), HttpStatus.CREATED);
    }

    @GetMapping("/allocations")
    public ResponseEntity<ApiResponse<List<CompostAllocationResponse>>> getAllAllocations() {
        List<CompostAllocationResponse> list = allocationService.getAllAllocations();
        return ResponseEntity.ok(ApiResponse.ok("All compost allocations retrieved successfully", list));
    }

    // 3. Distribution & Delivery
    @GetMapping("/distributions")
    public ResponseEntity<ApiResponse<List<CompostDistributionResponse>>> getAllDistributions() {
        List<CompostDistributionResponse> list = allocationService.getAllDistributions();
        return ResponseEntity.ok(ApiResponse.ok("Compost distributions retrieved successfully", list));
    }

    @PostMapping("/distributions/{id}/dispatch")
    public ResponseEntity<ApiResponse<CompostDistributionResponse>> dispatchDistribution(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody DispatchDistributionRequest request
    ) {
        CompostDistributionResponse response = allocationService.dispatchDistribution(id, request, getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Compost allocation dispatched for farm delivery", response));
    }

    @PostMapping("/distributions/{id}/deliver")
    public ResponseEntity<ApiResponse<CompostDistributionResponse>> deliverDistribution(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody DeliverDistributionRequest request
    ) {
        CompostDistributionResponse response = allocationService.deliverDistribution(id, request, getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Compost delivery confirmed and recorded", response));
    }

    // 4. Demand Analytics & Forecasting
    @GetMapping("/demand-analytics")
    public ResponseEntity<ApiResponse<DemandAnalyticsResponse>> getDemandAnalytics() {
        DemandAnalyticsResponse response = allocationService.getDemandAnalytics();
        return ResponseEntity.ok(ApiResponse.ok("Demand analytics and forecast retrieved successfully", response));
    }

    // 5. Village Distance Management
    @PostMapping("/village-distances")
    public ResponseEntity<ApiResponse<VillageDistanceResponse>> createDistance(
            @Valid @RequestBody CreateVillageDistanceRequest request
    ) {
        VillageDistanceResponse response = villageDistanceService.createDistance(request);
        return new ResponseEntity<>(ApiResponse.ok("Village distance mapping created successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/village-distances")
    public ResponseEntity<ApiResponse<List<VillageDistanceResponse>>> getAllDistances() {
        List<VillageDistanceResponse> list = villageDistanceService.getAllDistances();
        return ResponseEntity.ok(ApiResponse.ok("Village distances retrieved successfully", list));
    }

    @PutMapping("/village-distances/{id}")
    public ResponseEntity<ApiResponse<VillageDistanceResponse>> updateDistance(
            @PathVariable Long id,
            @Valid @RequestBody UpdateVillageDistanceRequest request
    ) {
        VillageDistanceResponse response = villageDistanceService.updateDistance(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Village distance mapping updated successfully", response));
    }
}
