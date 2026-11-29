package com.village.compost.controller;

import com.village.compost.dto.request.CompleteCollectionRequest;
import com.village.compost.dto.response.ApiResponse;
import com.village.compost.dto.response.CollectorDashboardResponse;
import com.village.compost.dto.response.WasteCollectionResponse;
import com.village.compost.dto.response.WastePickupResponse;
import com.village.compost.enums.PickupStatus;
import com.village.compost.enums.WasteCategory;
import com.village.compost.service.CollectorService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/collector")
@PreAuthorize("hasRole('COLLECTOR') or hasRole('ADMIN')")
public class CollectorController {

    private final CollectorService collectorService;

    public CollectorController(CollectorService collectorService) {
        this.collectorService = collectorService;
    }

    @GetMapping("/pickups/available")
    public ResponseEntity<ApiResponse<List<WastePickupResponse>>> getAvailablePickups(
            @RequestParam(required = false) String village,
            @RequestParam(required = false) WasteCategory category
    ) {
        List<WastePickupResponse> list = collectorService.getAvailablePickups(village, category);
        return ResponseEntity.ok(ApiResponse.ok("Available pickup requests fetched", list));
    }

    @GetMapping("/pickups/assigned")
    public ResponseEntity<ApiResponse<List<WastePickupResponse>>> getAssignedPickups(
            Authentication authentication,
            @RequestParam(required = false) PickupStatus status
    ) {
        List<WastePickupResponse> list = collectorService.getAssignedPickups(authentication.getName(), status);
        return ResponseEntity.ok(ApiResponse.ok("Assigned pickup requests fetched", list));
    }

    @PostMapping("/pickups/{id}/accept")
    public ResponseEntity<ApiResponse<WastePickupResponse>> acceptPickup(
            Authentication authentication,
            @PathVariable Long id
    ) {
        WastePickupResponse response = collectorService.acceptPickup(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.ok("Pickup request accepted successfully", response));
    }

    @PutMapping("/pickups/{id}/start")
    public ResponseEntity<ApiResponse<WastePickupResponse>> startPickup(
            Authentication authentication,
            @PathVariable Long id
    ) {
        WastePickupResponse response = collectorService.startPickup(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.ok("Collection marked in progress", response));
    }

    @PutMapping("/pickups/{id}/complete")
    public ResponseEntity<ApiResponse<WastePickupResponse>> completePickup(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody CompleteCollectionRequest request
    ) {
        WastePickupResponse response = collectorService.completePickup(authentication.getName(), id, request);
        return ResponseEntity.ok(ApiResponse.ok("Collection completed and recorded successfully", response));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<WasteCollectionResponse>>> getCollectionHistory(
            Authentication authentication,
            @RequestParam(required = false) String search
    ) {
        List<WasteCollectionResponse> history = collectorService.getCollectionHistory(authentication.getName(), search);
        return ResponseEntity.ok(ApiResponse.ok("Collection history fetched", history));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<CollectorDashboardResponse>> getDashboard(Authentication authentication) {
        CollectorDashboardResponse stats = collectorService.getDashboardStats(authentication.getName());
        return ResponseEntity.ok(ApiResponse.ok("Collector dashboard metrics loaded", stats));
    }

    @GetMapping("/villages")
    public ResponseEntity<ApiResponse<List<String>>> getVillages() {
        List<String> villages = collectorService.getAvailableVillages();
        return ResponseEntity.ok(ApiResponse.ok("Villages fetched", villages));
    }
}
