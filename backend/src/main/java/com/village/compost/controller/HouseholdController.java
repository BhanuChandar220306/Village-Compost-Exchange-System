package com.village.compost.controller;

import com.village.compost.dto.request.CreatePickupRequest;
import com.village.compost.dto.response.ApiResponse;
import com.village.compost.dto.response.HouseholdDashboardResponse;
import com.village.compost.dto.response.WastePickupResponse;
import com.village.compost.enums.PickupStatus;
import com.village.compost.service.HouseholdService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/household")
@PreAuthorize("hasRole('HOUSEHOLD') or hasRole('ADMIN')")
public class HouseholdController {

    private final HouseholdService householdService;

    public HouseholdController(HouseholdService householdService) {
        this.householdService = householdService;
    }

    @PostMapping("/pickups")
    public ResponseEntity<ApiResponse<WastePickupResponse>> createPickupRequest(
            Authentication authentication,
            @Valid @RequestBody CreatePickupRequest request
    ) {
        WastePickupResponse response = householdService.createPickupRequest(authentication.getName(), request);
        return new ResponseEntity<>(ApiResponse.ok("Waste pickup request submitted successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/pickups")
    public ResponseEntity<ApiResponse<List<WastePickupResponse>>> getHouseholdPickups(
            Authentication authentication,
            @RequestParam(required = false) PickupStatus status
    ) {
        List<WastePickupResponse> list = householdService.getHouseholdPickups(authentication.getName(), status);
        return ResponseEntity.ok(ApiResponse.ok("Household pickup requests fetched successfully", list));
    }

    @GetMapping("/pickups/{id}")
    public ResponseEntity<ApiResponse<WastePickupResponse>> getPickupById(
            Authentication authentication,
            @PathVariable Long id
    ) {
        WastePickupResponse response = householdService.getPickupById(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.ok("Pickup request details fetched", response));
    }

    @PutMapping("/pickups/{id}/cancel")
    public ResponseEntity<ApiResponse<WastePickupResponse>> cancelPickupRequest(
            Authentication authentication,
            @PathVariable Long id
    ) {
        WastePickupResponse response = householdService.cancelPickupRequest(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.ok("Pickup request has been cancelled", response));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<HouseholdDashboardResponse>> getDashboard(Authentication authentication) {
        HouseholdDashboardResponse stats = householdService.getDashboardStats(authentication.getName());
        return ResponseEntity.ok(ApiResponse.ok("Household dashboard metrics loaded", stats));
    }
}
