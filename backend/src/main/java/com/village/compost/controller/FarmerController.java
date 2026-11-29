package com.village.compost.controller;

import com.village.compost.dto.request.CreateCompostRequest;
import com.village.compost.dto.request.CreateFarmerProfileRequest;
import com.village.compost.dto.request.UpdateFarmerProfileRequest;
import com.village.compost.dto.response.*;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.repository.UserRepository;
import com.village.compost.security.UserPrincipal;
import com.village.compost.service.FarmerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/farmer")
@PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
public class FarmerController {

    private final FarmerService farmerService;
    private final UserRepository userRepository;

    public FarmerController(FarmerService farmerService, UserRepository userRepository) {
        this.farmerService = farmerService;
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

    @PostMapping("/profile")
    public ResponseEntity<ApiResponse<FarmerProfileResponse>> createProfile(
            Authentication authentication,
            @Valid @RequestBody CreateFarmerProfileRequest request
    ) {
        FarmerProfileResponse response = farmerService.createProfile(getUserId(authentication), request);
        return new ResponseEntity<>(ApiResponse.ok("Farmer profile created successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<FarmerProfileResponse>> getProfile(Authentication authentication) {
        FarmerProfileResponse response = farmerService.getProfile(getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Farmer profile retrieved successfully", response));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<FarmerProfileResponse>> updateProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateFarmerProfileRequest request
    ) {
        FarmerProfileResponse response = farmerService.updateProfile(getUserId(authentication), request);
        return ResponseEntity.ok(ApiResponse.ok("Farmer profile updated successfully", response));
    }

    @GetMapping("/inventory")
    public ResponseEntity<ApiResponse<List<CompostInventoryResponse>>> getAvailableInventory() {
        List<CompostInventoryResponse> list = farmerService.getAvailableInventory();
        return ResponseEntity.ok(ApiResponse.ok("Available certified compost inventory retrieved", list));
    }

    @PostMapping("/requests")
    public ResponseEntity<ApiResponse<CompostRequestResponse>> createRequest(
            Authentication authentication,
            @Valid @RequestBody CreateCompostRequest request
    ) {
        CompostRequestResponse response = farmerService.createRequest(getUserId(authentication), request);
        return new ResponseEntity<>(ApiResponse.ok("Compost request submitted successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/requests")
    public ResponseEntity<ApiResponse<List<CompostRequestResponse>>> getFarmerRequests(Authentication authentication) {
        List<CompostRequestResponse> list = farmerService.getFarmerRequests(getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Farmer compost requests retrieved successfully", list));
    }

    @GetMapping("/requests/{id}")
    public ResponseEntity<ApiResponse<CompostRequestResponse>> getRequestById(
            Authentication authentication,
            @PathVariable Long id
    ) {
        CompostRequestResponse response = farmerService.getRequestById(getUserId(authentication), id);
        return ResponseEntity.ok(ApiResponse.ok("Compost request retrieved successfully", response));
    }

    @PatchMapping("/requests/{id}/cancel")
    public ResponseEntity<ApiResponse<CompostRequestResponse>> cancelRequest(
            Authentication authentication,
            @PathVariable Long id
    ) {
        CompostRequestResponse response = farmerService.cancelRequest(getUserId(authentication), id);
        return ResponseEntity.ok(ApiResponse.ok("Compost request cancelled successfully", response));
    }

    @GetMapping("/allocations")
    public ResponseEntity<ApiResponse<List<CompostAllocationResponse>>> getFarmerAllocations(Authentication authentication) {
        List<CompostAllocationResponse> list = farmerService.getFarmerAllocations(getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Farmer allocations retrieved successfully", list));
    }

    @GetMapping("/distributions")
    public ResponseEntity<ApiResponse<List<CompostDistributionResponse>>> getFarmerDistributions(Authentication authentication) {
        List<CompostDistributionResponse> list = farmerService.getFarmerDistributions(getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Farmer distributions retrieved successfully", list));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<FarmerDashboardResponse>> getFarmerDashboard(Authentication authentication) {
        FarmerDashboardResponse response = farmerService.getFarmerDashboard(getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Farmer dashboard metrics retrieved successfully", response));
    }
}
