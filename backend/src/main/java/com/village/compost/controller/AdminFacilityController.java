package com.village.compost.controller;

import com.village.compost.dto.request.CreateFacilityRequest;
import com.village.compost.dto.request.UpdateFacilityRequest;
import com.village.compost.dto.response.ApiResponse;
import com.village.compost.dto.response.CompostFacilityResponse;
import com.village.compost.service.FacilityService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/facilities")
@PreAuthorize("hasRole('ADMIN')")
public class AdminFacilityController {

    private final FacilityService facilityService;

    public AdminFacilityController(FacilityService facilityService) {
        this.facilityService = facilityService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CompostFacilityResponse>> createFacility(
            @Valid @RequestBody CreateFacilityRequest request
    ) {
        CompostFacilityResponse response = facilityService.createFacility(request);
        return new ResponseEntity<>(
                ApiResponse.ok("Compost facility created successfully", response),
                HttpStatus.CREATED
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CompostFacilityResponse>> updateFacility(
            @PathVariable Long id,
            @Valid @RequestBody UpdateFacilityRequest request
    ) {
        CompostFacilityResponse response = facilityService.updateFacility(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Compost facility updated successfully", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CompostFacilityResponse>> getFacilityById(@PathVariable Long id) {
        CompostFacilityResponse response = facilityService.getFacilityById(id);
        return ResponseEntity.ok(ApiResponse.ok("Facility retrieved successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<CompostFacilityResponse>>> getAllFacilities(
            @RequestParam(required = false) Boolean activeOnly
    ) {
        List<CompostFacilityResponse> list = facilityService.getAllFacilities(activeOnly);
        return ResponseEntity.ok(ApiResponse.ok("Facilities retrieved successfully", list));
    }

    @PatchMapping("/{id}/deactivate")
    public ResponseEntity<ApiResponse<Void>> deactivateFacility(@PathVariable Long id) {
        facilityService.deactivateFacility(id);
        return ResponseEntity.ok(ApiResponse.ok("Facility deactivated successfully", null));
    }

    @PatchMapping("/{id}/activate")
    public ResponseEntity<ApiResponse<Void>> activateFacility(@PathVariable Long id) {
        facilityService.activateFacility(id);
        return ResponseEntity.ok(ApiResponse.ok("Facility activated successfully", null));
    }
}
