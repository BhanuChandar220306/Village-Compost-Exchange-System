package com.village.compost.controller;

import com.village.compost.dto.request.*;
import com.village.compost.dto.response.*;
import com.village.compost.enums.BatchStage;
import com.village.compost.enums.BatchStatus;
import com.village.compost.exception.ResourceNotFoundException;
import com.village.compost.repository.UserRepository;
import com.village.compost.security.UserPrincipal;
import com.village.compost.service.CompostBatchService;
import com.village.compost.service.FacilityService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/facility")
@PreAuthorize("hasRole('ADMIN')")
public class FacilityOperationsController {

    private final FacilityService facilityService;
    private final CompostBatchService batchService;
    private final UserRepository userRepository;

    public FacilityOperationsController(
            FacilityService facilityService,
            CompostBatchService batchService,
            UserRepository userRepository
    ) {
        this.facilityService = facilityService;
        this.batchService = batchService;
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

    // 1. Dashboard Stats
    @GetMapping("/dashboard/stats")
    public ResponseEntity<ApiResponse<FacilityDashboardStatsResponse>> getDashboardStats() {
        FacilityDashboardStatsResponse stats = batchService.getDashboardStats();
        return ResponseEntity.ok(ApiResponse.ok("Facility dashboard stats fetched successfully", stats));
    }

    // 2. Waste Intake Management
    @PostMapping("/intakes")
    public ResponseEntity<ApiResponse<FacilityWasteIntakeResponse>> recordIntake(
            Authentication authentication,
            @Valid @RequestBody CreateIntakeRequest request
    ) {
        FacilityWasteIntakeResponse response = facilityService.createIntake(request, getUserId(authentication));
        return new ResponseEntity<>(ApiResponse.ok("Waste intake recorded successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/intakes")
    public ResponseEntity<ApiResponse<List<FacilityWasteIntakeResponse>>> getIntakes(
            @RequestParam(required = false) Long facilityId,
            @RequestParam(required = false) Boolean unconsumedOnly
    ) {
        List<FacilityWasteIntakeResponse> intakes = facilityService.getIntakes(facilityId, unconsumedOnly);
        return ResponseEntity.ok(ApiResponse.ok("Facility waste intakes retrieved successfully", intakes));
    }

    @GetMapping("/available-collections")
    public ResponseEntity<ApiResponse<List<WasteCollectionResponse>>> getAvailableCollections() {
        List<WasteCollectionResponse> collections = facilityService.getAvailableCollectionsForIntake();
        return ResponseEntity.ok(ApiResponse.ok("Available collections retrieved successfully", collections));
    }

    // 3. Compost Batch Management
    @PostMapping("/batches")
    public ResponseEntity<ApiResponse<CompostBatchResponse>> createBatch(
            Authentication authentication,
            @Valid @RequestBody CreateBatchRequest request
    ) {
        CompostBatchResponse response = batchService.createBatch(request, getUserId(authentication));
        return new ResponseEntity<>(ApiResponse.ok("Compost batch created successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/batches")
    public ResponseEntity<ApiResponse<List<CompostBatchResponse>>> getAllBatches(
            @RequestParam(required = false) Long facilityId,
            @RequestParam(required = false) BatchStage stage,
            @RequestParam(required = false) BatchStatus status
    ) {
        List<CompostBatchResponse> list = batchService.getAllBatches(facilityId, stage, status);
        return ResponseEntity.ok(ApiResponse.ok("Compost batches retrieved successfully", list));
    }

    @GetMapping("/batches/{id}")
    public ResponseEntity<ApiResponse<CompostBatchDetailResponse>> getBatchDetail(@PathVariable Long id) {
        CompostBatchDetailResponse detail = batchService.getBatchDetail(id);
        return ResponseEntity.ok(ApiResponse.ok("Compost batch details retrieved successfully", detail));
    }

    @PostMapping("/batches/{id}/inputs")
    public ResponseEntity<ApiResponse<CompostBatchDetailResponse>> addInputsToBatch(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody AddBatchInputsRequest request
    ) {
        CompostBatchDetailResponse detail = batchService.addInputsToBatch(id, request, getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Inputs added to batch successfully", detail));
    }

    @PatchMapping("/batches/{id}/stage")
    public ResponseEntity<ApiResponse<CompostBatchResponse>> updateBatchStage(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody UpdateBatchStageRequest request
    ) {
        CompostBatchResponse response = batchService.updateBatchStage(id, request, getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Batch stage updated successfully", response));
    }

    @PatchMapping("/batches/{id}/hold")
    public ResponseEntity<ApiResponse<CompostBatchResponse>> holdBatch(
            Authentication authentication,
            @PathVariable Long id,
            @RequestParam(required = false) String reason
    ) {
        CompostBatchResponse response = batchService.holdBatch(id, reason, getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Batch placed ON_HOLD successfully", response));
    }

    @PatchMapping("/batches/{id}/resume")
    public ResponseEntity<ApiResponse<CompostBatchResponse>> resumeBatch(
            Authentication authentication,
            @PathVariable Long id
    ) {
        CompostBatchResponse response = batchService.resumeBatch(id, getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Batch resumed successfully", response));
    }

    @PostMapping("/batches/{id}/complete")
    public ResponseEntity<ApiResponse<CompostBatchResponse>> completeBatch(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody CompleteBatchRequest request
    ) {
        CompostBatchResponse response = batchService.completeBatch(id, request, getUserId(authentication));
        return ResponseEntity.ok(ApiResponse.ok("Compost batch completed and inventory updated", response));
    }

    // 4. Decomposition Monitoring
    @PostMapping("/batches/{id}/monitoring")
    public ResponseEntity<ApiResponse<CompostMonitoringResponse>> recordMonitoring(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody CreateMonitoringRequest request
    ) {
        CompostMonitoringResponse response = batchService.recordMonitoring(id, request, getUserId(authentication));
        return new ResponseEntity<>(ApiResponse.ok("Monitoring record added successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/batches/{id}/monitoring")
    public ResponseEntity<ApiResponse<List<CompostMonitoringResponse>>> getMonitoringRecords(@PathVariable Long id) {
        List<CompostMonitoringResponse> records = batchService.getMonitoringRecords(id);
        return ResponseEntity.ok(ApiResponse.ok("Monitoring records retrieved successfully", records));
    }

    // 5. Quality Inspection & Certification
    @PostMapping("/batches/{id}/inspections")
    public ResponseEntity<ApiResponse<CompostInspectionResponse>> recordInspection(
            Authentication authentication,
            @PathVariable Long id,
            @Valid @RequestBody CreateInspectionRequest request
    ) {
        CompostInspectionResponse response = batchService.recordInspection(id, request, getUserId(authentication));
        return new ResponseEntity<>(ApiResponse.ok("Quality inspection recorded successfully", response), HttpStatus.CREATED);
    }

    @GetMapping("/batches/{id}/inspections")
    public ResponseEntity<ApiResponse<List<CompostInspectionResponse>>> getInspections(@PathVariable Long id) {
        List<CompostInspectionResponse> inspections = batchService.getInspections(id);
        return ResponseEntity.ok(ApiResponse.ok("Inspection records retrieved successfully", inspections));
    }

    @GetMapping("/certificates")
    public ResponseEntity<ApiResponse<List<CompostInspectionResponse>>> getAllCertificates() {
        List<CompostInspectionResponse> certificates = batchService.getAllCertificates();
        return ResponseEntity.ok(ApiResponse.ok("Quality certificates retrieved successfully", certificates));
    }

    @GetMapping("/certificates/{certificateCode}")
    public ResponseEntity<ApiResponse<CompostInspectionResponse>> getCertificateByCode(@PathVariable String certificateCode) {
        CompostInspectionResponse cert = batchService.getCertificateByCode(certificateCode);
        return ResponseEntity.ok(ApiResponse.ok("Certificate retrieved successfully", cert));
    }

    // 6. Finished Compost Inventory
    @GetMapping("/inventory")
    public ResponseEntity<ApiResponse<List<CompostInventoryResponse>>> getInventory(
            @RequestParam(required = false) Long facilityId
    ) {
        List<CompostInventoryResponse> inventory = batchService.getInventory(facilityId);
        return ResponseEntity.ok(ApiResponse.ok("Compost inventory retrieved successfully", inventory));
    }
}
